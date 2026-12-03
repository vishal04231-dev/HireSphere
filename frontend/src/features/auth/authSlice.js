import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authAPI } from '../../services/api';
import { disconnectSocket } from '../../services/socketClient';

const extractError = (err) => err.response?.data?.message || err.message || 'Request failed';

export const registerUser = createAsyncThunk('auth/register', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await authAPI.register(payload);
    localStorage.setItem('hiresphere_token', data.data.token);
    return data.data;
  } catch (err) {
    return rejectWithValue(extractError(err));
  }
});

export const loginUser = createAsyncThunk('auth/login', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await authAPI.login(payload);
    localStorage.setItem('hiresphere_token', data.data.token);
    return data.data;
  } catch (err) {
    return rejectWithValue(extractError(err));
  }
});

export const fetchMe = createAsyncThunk('auth/fetchMe', async (_, { rejectWithValue }) => {
  try {
    const { data } = await authAPI.me();
    return data.data;
  } catch (err) {
    return rejectWithValue(extractError(err));
  }
});

const initialToken = localStorage.getItem('hiresphere_token');

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    profile: null,
    company: null,
    token: initialToken,
    loading: false,
    initialized: !initialToken,
    error: null,
  },
  reducers: {
    logout: (state) => {
      state.user = null;
      state.profile = null;
      state.company = null;
      state.token = null;
      state.error = null;
      state.initialized = true;
      localStorage.removeItem('hiresphere_token');
      disconnectSocket();
    },
    setProfile: (state, action) => {
      state.profile = action.payload;
    },
    setCompany: (state, action) => {
      state.company = action.payload;
    },
    clearAuthError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.initialized = true;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.profile = action.payload.profile || null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.initialized = true;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.profile = action.payload.profile || null;
        state.company = action.payload.company || null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchMe.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.loading = false;
        state.initialized = true;
        state.user = action.payload.user;
        state.profile = action.payload.profile || null;
        state.company = action.payload.company || null;
      })
      .addCase(fetchMe.rejected, (state) => {
        state.loading = false;
        state.initialized = true;
        state.user = null;
        state.token = null;
        localStorage.removeItem('hiresphere_token');
      });
  },
});

export const { logout, setProfile, setCompany, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
