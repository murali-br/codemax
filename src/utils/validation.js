const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates required fields using an explicit loop over field definitions.
 * Demonstrates ES6+ variables, arrays, objects, loops, and conditionals.
 */
function validateRequiredFields(values, requiredFields) {
  const errors = {};

  for (let i = 0; i < requiredFields.length; i += 1) {
    const field = requiredFields[i];
    const rawValue = values[field.name];
    const trimmedValue = typeof rawValue === 'string' ? rawValue.trim() : '';

    if (trimmedValue.length === 0) {
      errors[field.name] = field.message;
    }
  }

  return errors;
}

export function validateLoginForm(values) {
  const requiredFields = [
    { name: 'email', message: 'Email address is required.' },
    { name: 'password', message: 'Password is required.' },
  ];

  const errors = validateRequiredFields(values, requiredFields);

  if (!errors.email && !EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  return errors;
}

export function validateRegisterForm(values) {
  const requiredFields = [
    { name: 'fullName', message: 'Full name is required.' },
    { name: 'email', message: 'Email address is required.' },
    { name: 'password', message: 'Password is required.' },
    { name: 'confirmPassword', message: 'Please confirm your password.' },
  ];

  const errors = validateRequiredFields(values, requiredFields);

  if (!errors.email && !EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (
    !errors.password &&
    !errors.confirmPassword &&
    values.password !== values.confirmPassword
  ) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

export function validateCreateBlogForm(values) {
  const requiredFields = [
    { name: 'title', message: 'Blog title is required.' },
    { name: 'content', message: 'Blog content is required.' },
  ];

  return validateRequiredFields(values, requiredFields);
}

export function estimateReadTime(content) {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 180));
  return `${minutes} min read`;
}

export function createExcerpt(content, maxLength = 150) {
  const normalized = content.trim().replace(/\s+/g, ' ');
  if (normalized.length <= maxLength) {
    return normalized;
  }
  return `${normalized.slice(0, maxLength).trimEnd()}...`;
}

export function summarizeBlogData(posts) {
  let publishedCount = 0;
  const authorSet = new Set();

  for (const post of posts) {
    if (post.status === 'Published') {
      publishedCount += 1;
    }
    if (post.author) {
      authorSet.add(post.author);
    }
  }

  return {
    totalPosts: posts.length,
    publishedCount,
    authorsCount: authorSet.size,
  };
}
