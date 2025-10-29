import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import {
  registerUserApi,
  loginUserApi,
  logoutApi,
  TAuthResponse,
  TRegisterData,
  refreshToken,
  getUserApi
} from '../../utils/burger-api';
import { setCookie, deleteCookie } from '../../utils/cookie';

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
>('auth/registerUser', async (data) => {
  const res = await registerUserApi(data);
  return res;
});

export const loginUser = createAsyncThunk<
  TAuthResponse,
  { login: string; password: string },
  { rejectValue: string }
>('auth/loginUser', async ({ login, password }) => {
  const res = await loginUserApi({ email: login, password });
  if (res.accessToken) setCookie('accessToken', res.accessToken);
  if (res.refreshToken) localStorage.setItem('refreshToken', res.refreshToken);
  return res;
});

export const getUserThunk = createAsyncThunk<
  TAuthResponse['user'],
  void,
  { rejectValue: string }
>('auth/getUser', async () => {
  const res = await getUserApi();
  return res.user;
});

export const refreshTokenThunk = createAsyncThunk<
  { accessToken: string; refreshToken: string },
  void,
  { rejectValue: string }
>('auth/refreshToken', async () => {
  const res = await refreshToken();
  if (res.accessToken) {
    localStorage.setItem('accessToken', res.accessToken);
    localStorage.setItem('refreshToken', res.refreshToken);
  }
  return { accessToken: res.accessToken, refreshToken: res.refreshToken };
});

export const checkAuthThunk = createAsyncThunk<
  TAuthResponse['user'] | null,
  void,
  { rejectValue: string }
>('auth/checkAuth', async (_, { dispatch }) => {
  const accessToken = localStorage.getItem('accessToken');
  const refreshTokenVal = localStorage.getItem('refreshToken');

  if (!accessToken || !refreshTokenVal) return null;

  try {
    const res = await getUserApi();
    return res.user;
  } catch {
    const refreshed = await dispatch(refreshTokenThunk()).unwrap();
    if (refreshed?.accessToken) {
      const res = await getUserApi();
      return res.user;
    }
    return null;
  }
});

export const logoutUser = createAsyncThunk<void, void, { rejectValue: string }>(
  'auth/logoutUser',
  async () => {
    await logoutApi();
    deleteCookie('accessToken');
    localStorage.removeItem('refreshToken');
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
    // login
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.accessToken = action.payload.accessToken ?? null;
        state.refreshToken = action.payload.refreshToken ?? null;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Ошибка входа';
      });
    // getUser
    builder
      .addCase(getUserThunk.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
        state.loading = false;
      })
      .addCase(getUserThunk.rejected, (state) => {
        state.isAuthenticated = false;
      });
    // checkAuth (автологин)
    builder
      .addCase(checkAuthThunk.pending, (state) => {
        state.loading = true;
      })
      .addCase(checkAuthThunk.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          state.user = action.payload;
          state.isAuthenticated = true;
        } else {
          state.isAuthenticated = false;
        }
      })
      .addCase(checkAuthThunk.rejected, (state) => {
        state.loading = false;
        state.isAuthenticated = false;
      });
    // logout
    builder
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.accessToken = null;
        state.refreshToken = null;
        state.isAuthenticated = false;
        state.loading = false;
        state.error = null;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.error = action.payload || 'Ошибка выхода';
      });
  },
  selectors: {
    selectAuthUser: (sliceState) => sliceState.user,
    selectIsAuthenticated: (sliceState) => sliceState.isAuthenticated,
    selectAuthLoading: (sliceState) => sliceState.loading,
    selectAccessToken: (sliceState) => sliceState.accessToken,
    selectRefreshToken: (sliceState) => sliceState.refreshToken,
    selectAuthError: (sliceState) => sliceState.error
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
