import React, { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const ProtectedRoute = ({ children }) => {
  const { user, loading, setLoading, token } = useAuth();

  useEffect(() => {
    const verifyToken = async () => {
      if (token) {
        try {
          // Verify token is still valid
          await axios.get('/api/v1/users/verify', {
            headers: { Authorization: `Bearer ${token}` }
          });
        } catch (error) {
          console.error('Token verification failed:', error);
          // Token is invalid, clear it
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    };

    verifyToken();
  }, [token, setLoading]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;