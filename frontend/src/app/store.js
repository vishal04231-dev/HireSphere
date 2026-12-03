import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import jobReducer from '../features/jobs/jobSlice';
import notificationReducer from '../features/notifications/notificationSlice';
import applicationReducer from '../features/applications/applicationSlice';
import interviewReducer from '../features/interviews/interviewSlice';

const store = configureStore({
  reducer: {
    auth: authReducer,
    jobs: jobReducer,
    notifications: notificationReducer,
    applications: applicationReducer,
    interviews: interviewReducer,
  },
});

export default store;
