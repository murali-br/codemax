import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { INITIAL_BLOG_POSTS } from './data/sampleBlogs';
import CreateBlogPage from './pages/CreateBlogPage';
import DashboardPage from './pages/DashboardPage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import { createExcerpt, estimateReadTime } from './utils/validation';

export default function App() {
  const [posts, setPosts] = useState(INITIAL_BLOG_POSTS);

  const handleAddPost = ({ title, content }) => {
    const todayFormatted = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });

    const newPost = {
      id: `post-${Date.now()}`,
      title,
      excerpt: createExcerpt(content),
      content,
      author: 'Guest Author',
      date: todayFormatted,
      readTime: estimateReadTime(content),
      category: 'Article',
      status: 'Published',
    };

    setPosts((prevPosts) => [newPost, ...prevPosts]);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <Layout title="Home">
              <HomePage posts={posts} />
            </Layout>
          }
        />
        <Route
          path="/login"
          element={
            <Layout title="Login">
              <LoginPage />
            </Layout>
          }
        />
        <Route
          path="/register"
          element={
            <Layout title="Register">
              <RegisterPage />
            </Layout>
          }
        />
        <Route
          path="/dashboard"
          element={
            <Layout title="Dashboard">
              <DashboardPage posts={posts} />
            </Layout>
          }
        />
        <Route
          path="/create-blog"
          element={
            <Layout title="Create Blog">
              <CreateBlogPage onAddPost={handleAddPost} />
            </Layout>
          }
        />
        {/* Redirect any unknown path back to Home so strictly five pages exist */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
