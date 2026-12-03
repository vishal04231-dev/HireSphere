import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { interviewAPI } from '../../services/api';

export const fetchMyInterviews = createAsyncThunk(
  'interviews/fetchMy',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await interviewAPI.getMy();
      return data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch interviews');
    }
  }
);

const interviewSlice = createSlice({
  name: 'interviews',
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyInterviews.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMyInterviews.fulfilled, (state, action) => {
        state.loading = false;
        state.items = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchMyInterviews.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default interviewSlice.reducer;
