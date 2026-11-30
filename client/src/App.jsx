import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { Analytics } from '@vercel/analytics/react';
import { ThemeProvider } from './context/ThemeContext';
import { SettingsProvider } from './context/SettingsContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './components/admin/Toast';
import { StackFilterProvider } from './context/StackFilterContext';

import Layout from './components/common/Layout';
import HomePage from './pages/HomePage';
import ProtectedRoute from './components/admin/ProtectedRoute';

// Lazy-load non-critical routes to keep initial bundle size lean
const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));

export default function App() {
  return (
    <HelmetProvider>
      <ThemeProvider>
        <SettingsProvider>
          <AuthProvider>
            <ToastProvider>
              <StackFilterProvider>
                <Router>
                  <Analytics />
                  <Suspense fallback={null}>
                    <Routes>
                      {/* Public Pages wrapped in Layout */}
                      <Route
                        path="/"
                        element={
                          <Layout>
                            <HomePage />
                          </Layout>
                        }
                      />
                      <Route
                        path="/projects/:slug"
                        element={
                          <Layout>
                            <ProjectDetailPage />
                          </Layout>
                        }
                      />

                      {/* Admin Authentication */}
                      <Route path="/admin/login" element={<AdminLogin />} />

                      {/* Admin Protected Dashboard */}
                      <Route
                        path="/admin/*"
                        element={
                          <ProtectedRoute>
                            <AdminDashboard />
                          </ProtectedRoute>
                        }
                      />

                      {/* 404 Catch All */}
                      <Route
                        path="*"
                        element={
                          <Layout>
                            <NotFoundPage />
                          </Layout>
                        }
                      />
                    </Routes>
                  </Suspense>
                </Router>
              </StackFilterProvider>
            </ToastProvider>
          </AuthProvider>
        </SettingsProvider>
      </ThemeProvider>
    </HelmetProvider>
  );
}
