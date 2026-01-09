/**
 * Auth Slice - Redux Toolkit
 * Handles authentication state with AsyncStorage persistence
 */

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import authService from '@services/auth.service';
import { User } from '@types/api.types';
import { STORAGE_KEYS } from '@constants';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitializing: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  isInitializing: true,
  error: null,
};

// ==================== ASYNC THUNKS ====================

/**
 * Initialize auth from AsyncStorage
 */
export const initializeAuth = createAsyncThunk('auth/initialize', async () => {
  try {
    const [token, userJson] = await AsyncStorage.multiGet([
      STORAGE_KEYS.AUTH_TOKEN,
      STORAGE_KEYS.USER,
    ]);

    const authToken = token[1];
    const userData = userJson[1] ? JSON.parse(userJson[1]) : null;

    if (authToken && userData) {
      return { token: authToken, user: userData };
    }

    return { token: null, user: null };
  } catch (error) {
    console.error('Initialize auth error:', error);
    return { token: null, user: null };
  }
});

/**
 * Send OTP
 */
export const sendOTP = createAsyncThunk(
  'auth/sendOTP',
  async (phone: string, { rejectWithValue }) => {
    try {
      const response = await authService.sendOTP(phone);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to send OTP');
    }
  }
);

/**
 * Verify OTP and login
 */
export const verifyOTP = createAsyncThunk(
  'auth/verifyOTP',
  async (
    { phone, otp }: { phone: string; otp: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await authService.verifyOTP(phone, otp);

      if (response.success && response.token && response.user) {
        // Store in AsyncStorage
        await AsyncStorage.multiSet([
          [STORAGE_KEYS.AUTH_TOKEN, response.token],
          [STORAGE_KEYS.USER, JSON.stringify(response.user)],
        ]);

        return {
          token: response.token,
          user: response.user,
        };
      }

      throw new Error(response.message || 'Verification failed');
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to verify OTP');
    }
  }
);

/**
 * Logout
 */
export const logout = createAsyncThunk('auth/logout', async () => {
  try {
    await AsyncStorage.multiRemove([STORAGE_KEYS.AUTH_TOKEN, STORAGE_KEYS.USER]);
    return null;
  } catch (error) {
    console.error('Logout error:', error);
    throw error;
  }
});

/**
 * Update profile
 */
export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (
    updates: { name?: string; addresses?: any[] },
    { rejectWithValue }
  ) => {
    try {
      const response = await authService.updateProfile(updates);

      if (response.success && response.user) {
        // Update AsyncStorage
        await AsyncStorage.setItem(
          STORAGE_KEYS.USER,
          JSON.stringify(response.user)
        );

        return response.user;
      }

      throw new Error(response.message || 'Update failed');
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update profile');
    }
  }
);

// ==================== SLICE ====================

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Initialize auth
    builder
      .addCase(initializeAuth.pending, (state) => {
        state.isInitializing = true;
      })
      .addCase(initializeAuth.fulfilled, (state, action) => {
        state.isInitializing = false;
        if (action.payload.token && action.payload.user) {
          state.token = action.payload.token;
          state.user = action.payload.user;
          state.isAuthenticated = true;
        }
      })
      .addCase(initializeAuth.rejected, (state) => {
        state.isInitializing = false;
      });

    // Send OTP
    builder
      .addCase(sendOTP.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(sendOTP.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(sendOTP.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Verify OTP
    builder
      .addCase(verifyOTP.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(verifyOTP.fulfilled, (state, action) => {
        state.isLoading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.isAuthenticated = true;
      })
      .addCase(verifyOTP.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Logout
    builder
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.error = null;
      });

    // Update profile
    builder
      .addCase(updateProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, setUser } = authSlice.actions;
export default authSlice.reducer;
