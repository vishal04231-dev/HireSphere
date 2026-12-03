import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { jobAPI, candidateAPI } from '../../services/api';

const extractError = (err) => err.response?.data?.message || err.message || 'Failed to load jobs';

export const fetchJobs = createAsyncThunk('jobs/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const { data } = await jobAPI.list(params);
    return { items: data.data, pagination: data.pagination };
  } catch (err) {
    return rejectWithValue(extractError(err));
  }
});

export const fetchSavedJobs = createAsyncThunk('jobs/fetchSaved', async (_, { rejectWithValue }) => {
  try {
    const { data } = await candidateAPI.getSavedJobs();
    return data.data;
  } catch (err) {
    return rejectWithValue(extractError(err));
  }
});

export const toggleSaveJob = createAsyncThunk('jobs/toggleSave', async (jobId, { rejectWithValue }) => {
  try {
    const { data } = await candidateAPI.toggleSavedJob(jobId);
    return data.data;
  } catch (err) {
    return rejectWithValue(extractError(err));
  }
});

const jobSlice = createSlice({
  name: 'jobs',
  initialState: {
    items: [],
    pagination: { total: 0, page: 1, limit: 10, totalPages: 1 },
    savedJobs: [],
    savedIds: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchJobs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchJobs.fulfilled, (state, action) => {
        state.loading = false;
        state.items = Array.isArray(action.payload?.items) ? action.payload.items : [];
        state.pagination = action.payload?.pagination || state.pagination;
      })
      .addCase(fetchJobs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchSavedJobs.fulfilled, (state, action) => {
        const list = Array.isArray(action.payload) ? action.payload : [];
        state.savedJobs = list;
        state.savedIds = list.map((s) => s?.job?._id).filter(Boolean);
      })
      .addCase(toggleSaveJob.fulfilled, (state, action) => {
        const { saved, jobId } = action.payload;
        if (saved) {
          if (!state.savedIds.includes(jobId)) state.savedIds.push(jobId);
        } else {
          state.savedIds = state.savedIds.filter((id) => id !== jobId);
          state.savedJobs = state.savedJobs.filter((s) => s.job?._id !== jobId);
        }
      });
  },
});

export default jobSlice.reducer;
