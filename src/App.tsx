/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from './lib/firebase';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import WishEditor from './pages/WishEditor';
import RecipientView from './pages/RecipientView';
import VerifyEmail from './pages/VerifyEmail';

// Auth Guard for Private Creator Routes
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-dynamic-screen w-full bg-gradient-to-tr from-rose-100 via-pink-100 to-amber-100 flex items-center justify-center p-6">
        <div className="w-10 h-10 rounded-full border-4 border-pink-200 border-t-pink-500 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!user.emailVerified) {
    return <Navigate to="/verify-email" replace />;
  }

  return <>{children}</>;
}

// Gatekeeper for root path (/)
function AuthGateway() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-dynamic-screen w-full bg-gradient-to-tr from-rose-100 via-pink-100 to-amber-100 flex items-center justify-center p-6">
        <div className="w-10 h-10 rounded-full border-4 border-pink-200 border-t-pink-500 animate-spin" />
      </div>
    );
  }

  if (user) {
    if (!user.emailVerified) {
      return <Navigate to="/verify-email" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  return <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      {/* Public Recipient Surprise Link */}
      <Route path="/w/:slug" element={<RecipientView />} />

      {/* Magic Link Login */}
      <Route path="/login" element={<Login />} />

      {/* Verify Email Status */}
      <Route path="/verify-email" element={<VerifyEmail />} />

      {/* Private Creator Dashboard */}
      <Route 
        path="/dashboard" 
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } 
      />

      {/* Create New Wish Card */}
      <Route 
        path="/create" 
        element={
          <ProtectedRoute>
            <WishEditor />
          </ProtectedRoute>
        } 
      />

      {/* Edit Existing Wish Card */}
      <Route 
        path="/edit/:id" 
        element={
          <ProtectedRoute>
            <WishEditor />
          </ProtectedRoute>
        } 
      />

      {/* Auth Gateway at root */}
      <Route path="/" element={<AuthGateway />} />

      {/* Fallback to Login */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
