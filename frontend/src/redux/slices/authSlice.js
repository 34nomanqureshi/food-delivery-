import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authService } from '../../services/authService';
import { tokenStorage } from '../../utils/storage';
import { normalizeRole } from '../../utils/constants';
import { extractApiError } from '../../utils/formatters';

export const loginUser = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const res = await authService.login(credentials);
    const { access, refresh, user } = res.data;
    const normalizedUser = user ? { ...user, role: normalizeRole(user.role) } : null;
    tokenStorage.setTokens(access, refresh);
    tokenStorage.setUser(normalizedUser);
    return normalizedUser;
  } catch (err) {
    return rejectWithValue(extractApiError(err, 'Invalid login credentials'));
  }
});

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  const refresh = tokenStorage.getRefreshToken();
  try {
    if (refresh) await authService.logout(refresh);
  } catch {
    // Proceed clearing local auth even if server logout fails
  } finally {
    tokenStorage.clearAuth();
  }
  return null;
});

const initialUser = tokenStorage.getUser();
const initialToken = tokenStorage.getAccessToken();

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: initialUser,
    isAuthenticated: Boolean(initialUser && initialToken),
    loading: false,
    error: null,
  },
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
    setUserProfile: (state, action) => {
      state.user = action.payload;
      tokenStorage.setUser(action.payload);
    },
    forceLogout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      tokenStorage.clearAuth();
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
      });
  },
});

export const { clearAuthError, setUserProfile, forceLogout } = authSlice.actions;
export default authSlice.reducer;
