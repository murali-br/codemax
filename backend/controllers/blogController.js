import mongoose from 'mongoose';
import Blog from '../models/Blog.js';

function getTrimmedString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function createExcerpt(content, maxLength = 150) {
  const normalized = content.trim().replace(/\s+/g, ' ');
  if (normalized.length <= maxLength) {
    return normalized;
  }
  return `${normalized.slice(0, maxLength).trimEnd()}...`;
}

function estimateReadTime(content) {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 180));
  return `${minutes} min read`;
}

function formatBlogResponse(blogDoc) {
  const createdAt = blogDoc.createdAt ? new Date(blogDoc.createdAt) : new Date();
  const updatedAt = blogDoc.updatedAt ? new Date(blogDoc.updatedAt) : createdAt;
  const formattedDate = createdAt.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });

  const populatedAuthor =
    blogDoc.author && typeof blogDoc.author === 'object' && 'fullName' in blogDoc.author
      ? blogDoc.author
      : null;

  return {
    id: blogDoc._id.toString(),
    title: blogDoc.title,
    excerpt: createExcerpt(blogDoc.content),
    content: blogDoc.content,
    author: populatedAuthor ? populatedAuthor.fullName : 'Registered Author',
    authorId: populatedAuthor
      ? populatedAuthor._id.toString()
      : blogDoc.author?.toString() || null,
    date: formattedDate,
    readTime: estimateReadTime(blogDoc.content),
    category: 'Article',
    status: 'Published',
    createdAt: createdAt.toISOString(),
    updatedAt: updatedAt.toISOString(),
  };
}

function validateBlogInput(body) {
  const safeBody = body && typeof body === 'object' ? body : {};
  const title = getTrimmedString(safeBody.title);
  const content = getTrimmedString(safeBody.content);
  const errors = {};

  if (!title) {
    errors.title = 'Blog title is required.';
  }
  if (!content) {
    errors.content = 'Blog content is required.';
  }

  return { title, content, errors };
}

async function findOwnedBlog(id, userId, actionVerb) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return { status: 400, message: 'Invalid blog ID format.' };
  }

  const blogDoc = await Blog.findById(id);
  if (!blogDoc) {
    return { status: 404, message: 'Blog post not found.' };
  }

  if (blogDoc.author.toString() !== userId) {
    return {
      status: 403,
      message: `You are not authorized to ${actionVerb} this blog post.`,
    };
  }

  return { blogDoc };
}

export async function createBlogPost(req, res, next) {
  try {
    const { title, content, errors } = validateBlogInput(req.body);

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both blog title and content.',
        errors,
      });
    }

    const createdBlog = await Blog.create({
      title,
      content,
      author: req.user.userId,
    });

    await createdBlog.populate('author', 'fullName email');

    return res.status(201).json({
      success: true,
      message: 'Blog post created successfully.',
      data: {
        blog: formatBlogResponse(createdBlog),
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function getAllBlogs(req, res, next) {
  try {
    const blogDocs = await Blog.find()
      .populate('author', 'fullName email')
      .sort({ createdAt: -1 });

    const blogs = blogDocs.map(formatBlogResponse);

    return res.status(200).json({
      success: true,
      message:
        blogs.length === 0
          ? 'No blog posts found in the database.'
          : 'Blogs retrieved successfully.',
      data: {
        blogs,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function getMyBlogs(req, res, next) {
  try {
    const blogDocs = await Blog.find({ author: req.user.userId })
      .populate('author', 'fullName email')
      .sort({ createdAt: -1 });

    const blogs = blogDocs.map(formatBlogResponse);

    return res.status(200).json({
      success: true,
      message:
        blogs.length === 0
          ? 'You have not published any blog posts yet.'
          : 'User blogs retrieved successfully.',
      data: {
        blogs,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function getBlogById(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid blog ID format.',
      });
    }

    const blogDoc = await Blog.findById(id).populate('author', 'fullName email');

    if (!blogDoc) {
      return res.status(404).json({
        success: false,
        message: 'Blog post not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Blog retrieved successfully.',
      data: {
        blog: formatBlogResponse(blogDoc),
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateBlogPost(req, res, next) {
  try {
    const lookup = await findOwnedBlog(req.params.id, req.user.userId, 'edit');
    if (lookup.status) {
      return res.status(lookup.status).json({
        success: false,
        message: lookup.message,
      });
    }

    const { title, content, errors } = validateBlogInput(req.body);

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both blog title and content.',
        errors,
      });
    }

    const { blogDoc } = lookup;
    blogDoc.title = title;
    blogDoc.content = content;
    await blogDoc.save();
    await blogDoc.populate('author', 'fullName email');

    return res.status(200).json({
      success: true,
      message: 'Blog post updated successfully.',
      data: {
        blog: formatBlogResponse(blogDoc),
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function deleteBlogPost(req, res, next) {
  try {
    const lookup = await findOwnedBlog(req.params.id, req.user.userId, 'delete');
    if (lookup.status) {
      return res.status(lookup.status).json({
        success: false,
        message: lookup.message,
      });
    }

    await lookup.blogDoc.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Blog post deleted successfully.',
      data: {
        id: lookup.blogDoc._id.toString(),
      },
    });
  } catch (error) {
    return next(error);
  }
}
