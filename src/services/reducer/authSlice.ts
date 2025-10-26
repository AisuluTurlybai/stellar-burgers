import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import {
  registerUserApi,
  loginUserApi,
  logoutApi,
  TAuthResponse,
  TRegisterData,
  TLoginData
} from '../../utils/burger-api';

type AuthState = {
  user: TAuthResponse['user'] | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
};

const initialState: AuthState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  loading: false,
  error: null
};

export const registerUser = createAsyncThunk<
  TAuthResponse,
  TRegisterData,
  { rejectValue: string }
>('auth/register', async (data, { rejectWithValue }) => {
  try {
    const res = await registerUserApi(data);
    return res;
  } catch (e: any) {
    return rejectWithValue(e?.message || 'Регистрация не удалась');
  }
});

export const loginUser = createAsyncThunk<
  TAuthResponse,
  TLoginData,
  { rejectValue: string }
>('auth/login', async (data, { rejectWithValue }) => {
  try {
    const res = await loginUserApi(data);
    return res;
  } catch (e: any) {
    return rejectWithValue(e?.message || 'Неверный логин или пароль');
  }
});

export const logoutUser = createAsyncThunk<void, void, { rejectValue: string }>(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await logoutApi();
      return;
    } catch (e: any) {
      return rejectWithValue(e?.message || 'Не удалось выйти');
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
    restoreSession(
      state,
      action: PayloadAction<{
        user: AuthState['user'];
        accessToken: string | null;
        refreshToken: string | null;
      }>
    ) {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      state.isAuthenticated = Boolean(
        action.payload.user && action.payload.accessToken
      );
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    // register
    builder
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken ?? null;
        state.refreshToken = action.payload.refreshToken ?? null;
        state.isAuthenticated = true;
        try {
          if (action.payload.accessToken)
            localStorage.setItem('accessToken', action.payload.accessToken);
          if (action.payload.refreshToken)
            localStorage.setItem('refreshToken', action.payload.refreshToken);
        } catch {}
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Ошибка регистрации';
      });

    // login
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken ?? null;
        state.refreshToken = action.payload.refreshToken ?? null;
        state.isAuthenticated = true;
        try {
          if (action.payload.accessToken)
            localStorage.setItem('accessToken', action.payload.accessToken);
          if (action.payload.refreshToken)
            localStorage.setItem('refreshToken', action.payload.refreshToken);
        } catch {}
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Ошибка входа';
      });

    // logout
    builder
      .addCase(logoutUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        Object.assign(state, initialState);
        try {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
        } catch {}
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Ошибка выхода';
      });
  },
  selectors: {
    selectAuthUser: (sliceState) => sliceState.user,
    selectIsAuthenticated: (sliceState) => sliceState.isAuthenticated,
    selectAuthLoading: (sliceState) => sliceState.loading,
    selectAccessToken: (sliceState) => sliceState.accessToken,
    selectRefreshToken: (sliceState) => sliceState.refreshToken,
    selectAuthError: (state) => state.error
  }
});

export const {
  selectAuthUser,
  selectIsAuthenticated,
  selectAuthLoading,
  selectAccessToken,
  selectRefreshToken,
  selectAuthError
} = authSlice.selectors;

export const { clearAuthError, restoreSession } = authSlice.actions;
export default authSlice.reducer;
