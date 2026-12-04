import { Router } from 'express';
import {
  createBlogPost,
  deleteBlogPost,
  getAllBlogs,
  getBlogById,
  getMyBlogs,
  updateBlogPost,
} from '../controllers/blogController.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const blogRouter = Router();

blogRouter.get('/', getAllBlogs);
blogRouter.get('/my-blogs', verifyToken, getMyBlogs);
blogRouter.get('/:id', getBlogById);
blogRouter.post('/', verifyToken, createBlogPost);
blogRouter.put('/:id', verifyToken, updateBlogPost);
blogRouter.delete('/:id', verifyToken, deleteBlogPost);

export default blogRouter;
