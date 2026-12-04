import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import BlogDetailsPage from './pages/BlogDetailsPage';
import CreateBlogPage from './pages/CreateBlogPage';
import DashboardPage from './pages/DashboardPage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import { fetchAllBlogs, fetchUserProfile, logoutUser } from './utils/api';

export default function App() {
  const [posts, setPosts] = useState([]);
  const [isLoadingPosts, setIsLoadingPosts] = useState(true);
  const [postsError, setPostsError] = useState('');
  const [authUser, setAuthUser] = useState(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  const loadBlogs = useCallback(async () => {
    setIsLoadingPosts(true);
    setPostsError('');

    try {
      const response = await fetchAllBlogs();
      setPosts(response.data?.blogs || []);
    } catch (error) {
      setPostsError(error.message || 'Unable to load blog posts from the database.');
    } finally {
      setIsLoadingPosts(false);
    }
  }, []);

  // Verify active authentication session via HttpOnly cookie on app load
  useEffect(() => {
    let isMounted = true;

    async function checkSession() {
      try {
        const response = await fetchUserProfile();
        if (isMounted) {
          setAuthUser(response.data?.user || null);
        }
      } catch {
        if (isMounted) {
          setAuthUser(null);
        }
      } finally {
        if (isMounted) {
          setIsCheckingAuth(false);
        }
      }
    }

    checkSession();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleLoginSuccess = useCallback((user) => {
    setAuthUser(user || null);
  }, []);

  const handleSessionExpired = useCallback(() => {
    setAuthUser(null);
  }, []);

  const handleLogout = useCallback(async () => {
    try {
      await logoutUser();
    } catch {
      // Clear local session state regardless of network failure
    } finally {
      setAuthUser(null);
    }
  }, []);

  const handleAddPost = useCallback((createdBlog) => {
    setPosts((prevPosts) => [createdBlog, ...prevPosts]);
  }, []);

  const handleUpdatePost = useCallback((updatedBlog) => {
    setPosts((prevPosts) =>
      prevPosts.map((post) => (post.id === updatedBlog.id ? updatedBlog : post))
    );
  }, []);

  const handleDeletePost = useCallback((deletedId) => {
    setPosts((prevPosts) => prevPosts.filter((post) => post.id !== deletedId));
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <Layout title="Home" authUser={authUser} onLogout={handleLogout}>
              <HomePage
                posts={posts}
                isLoading={isLoadingPosts}
                errorMessage={postsError}
                onRetry={loadBlogs}
              />
            </Layout>
          }
        />
        <Route
          path="/blogs/:id"
          element={
            <Layout title="Blog Details" authUser={authUser} onLogout={handleLogout}>
              <BlogDetailsPage />
            </Layout>
          }
        />
        <Route
          path="/login"
          element={
            <Layout title="Login" authUser={authUser} onLogout={handleLogout}>
              <LoginPage onLoginSuccess={handleLoginSuccess} />
            </Layout>
          }
        />
        <Route
          path="/register"
          element={
            <Layout title="Register" authUser={authUser} onLogout={handleLogout}>
              <RegisterPage />
            </Layout>
          }
        />
        <Route
          path="/dashboard"
          element={
            <Layout title="Dashboard" authUser={authUser} onLogout={handleLogout}>
              <ProtectedRoute authUser={authUser} isCheckingAuth={isCheckingAuth}>
                <DashboardPage
                  authUser={authUser}
                  onLogout={handleLogout}
                  onSessionExpired={handleSessionExpired}
                  onSyncDeletePost={handleDeletePost}
                />
              </ProtectedRoute>
            </Layout>
          }
        />
        <Route
          path="/create-blog"
          element={
            <Layout title="Create Blog" authUser={authUser} onLogout={handleLogout}>
              <ProtectedRoute authUser={authUser} isCheckingAuth={isCheckingAuth}>
                <CreateBlogPage
                  authUser={authUser}
                  onAddPost={handleAddPost}
                  onUpdatePost={handleUpdatePost}
                  onSessionExpired={handleSessionExpired}
                />
              </ProtectedRoute>
            </Layout>
          }
        />
        <Route
          path="/edit-blog/:id"
          element={
            <Layout title="Edit Blog" authUser={authUser} onLogout={handleLogout}>
              <ProtectedRoute authUser={authUser} isCheckingAuth={isCheckingAuth}>
                <CreateBlogPage
                  authUser={authUser}
                  onAddPost={handleAddPost}
                  onUpdatePost={handleUpdatePost}
                  onSessionExpired={handleSessionExpired}
                />
              </ProtectedRoute>
            </Layout>
          }
        />
        {/* Redirect unknown paths back to Home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
