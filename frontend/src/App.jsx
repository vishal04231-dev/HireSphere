import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import { fetchMe, logout } from './features/auth/authSlice';
import {
  fetchNotifications,
  pushRealtimeNotification,
  clearNotifications,
} from './features/notifications/notificationSlice';
import { connectSocket, disconnectSocket } from './services/socketClient';

import ProtectedRoute from './routes/ProtectedRoute';
import RoleRoute from './routes/RoleRoute';

import JobDiscoveryPage from './pages/public/JobDiscoveryPage';
import JobDetailsPage from './pages/public/JobDetailsPage';
import CompanyPublicPage from './pages/public/CompanyPublicPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';
import ForgotPasswordPage from './pages/public/ForgotPasswordPage';
import ResetPasswordPage from './pages/public/ResetPasswordPage';

import CandidateOverviewPage from './pages/candidate/CandidateOverviewPage';
import CandidateApplicationsPage from './pages/candidate/CandidateApplicationsPage';
import CandidateSavedJobsPage from './pages/candidate/CandidateSavedJobsPage';
import CandidateInterviewsPage from './pages/candidate/CandidateInterviewsPage';
import CandidateProfilePage from './pages/candidate/CandidateProfilePage';

import RecruiterOverviewPage from './pages/recruiter/RecruiterOverviewPage';
import RecruiterCompanyPage from './pages/recruiter/RecruiterCompanyPage';
import RecruiterJobsPage from './pages/recruiter/RecruiterJobsPage';
import RecruiterInterviewsPage from './pages/recruiter/RecruiterInterviewsPage';
import RecruiterScorecardPage from './pages/recruiter/RecruiterScorecardPage';

import AdminOverviewPage from './pages/admin/AdminOverviewPage';
import AdminCompaniesPage from './pages/admin/AdminCompaniesPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminReportsPage from './pages/admin/AdminReportsPage';

export default function App() {
  const dispatch = useDispatch();
  const { token, user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (token && !user) {
      dispatch(fetchMe());
    }
  }, [dispatch, token, user]);

  useEffect(() => {
    const onUnauthorized = () => {
      dispatch(logout());
      dispatch(clearNotifications());
    };
    window.addEventListener('hiresphere:unauthorized', onUnauthorized);
    return () => window.removeEventListener('hiresphere:unauthorized', onUnauthorized);
  }, [dispatch]);

  useEffect(() => {
    if (!token || !user) {
      disconnectSocket();
      return undefined;
    }

    dispatch(fetchNotifications());
    const socket = connectSocket(token);
    if (socket) {
      socket.on('notification:new', (notification) => {
        dispatch(pushRealtimeNotification(notification));
      });
    }

    return () => {
      if (socket) socket.off('notification:new');
    };
  }, [dispatch, token, user]);

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<JobDiscoveryPage />} />
      <Route path="/jobs/:id" element={<JobDetailsPage />} />
      <Route path="/companies/:id" element={<CompanyPublicPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

      {/* Protected Role Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<RoleRoute allowedRoles={['candidate']} />}>
          <Route path="/candidate/overview" element={<CandidateOverviewPage />} />
          <Route path="/candidate/applications" element={<CandidateApplicationsPage />} />
          <Route path="/candidate/saved-jobs" element={<CandidateSavedJobsPage />} />
          <Route path="/candidate/interviews" element={<CandidateInterviewsPage />} />
          <Route path="/candidate/profile" element={<CandidateProfilePage />} />
        </Route>

        <Route element={<RoleRoute allowedRoles={['recruiter']} />}>
          <Route path="/recruiter/overview" element={<RecruiterOverviewPage />} />
          <Route path="/recruiter/company" element={<RecruiterCompanyPage />} />
          <Route path="/recruiter/jobs" element={<RecruiterJobsPage />} />
          <Route path="/recruiter/interviews" element={<RecruiterInterviewsPage />} />
          <Route path="/recruiter/scorecard/:interviewId" element={<RecruiterScorecardPage />} />
        </Route>

        <Route element={<RoleRoute allowedRoles={['admin']} />}>
          <Route path="/admin/overview" element={<AdminOverviewPage />} />
          <Route path="/admin/companies" element={<AdminCompaniesPage />} />
          <Route path="/admin/users" element={<AdminUsersPage />} />
          <Route path="/admin/reports" element={<AdminReportsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
