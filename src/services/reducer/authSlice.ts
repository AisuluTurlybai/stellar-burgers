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
>('auth/registerUser', async (data, { rejectWithValue }) => {
  try {
    const res = await registerUserApi(data);
    return res;
  } catch (e: any) {
    return rejectWithValue(e?.message || 'Ошибка регистрации');
  }
});

export const loginUser = createAsyncThunk<
  string,
  { login: string; password: string },
  { rejectValue: string }
>('auth/loginUser', async ({ login, password }, { rejectWithValue }) => {
  try {
    const { accessToken, refreshToken } = await loginUserApi({
      email: login,
      password
    });
    if (accessToken) localStorage.setItem('accessToken', accessToken);
    if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
    return accessToken;
  } catch (e: any) {
    return rejectWithValue(e?.message || 'Ошибка входа');
  }
});

export const getUserThunk = createAsyncThunk<
  TAuthResponse['user'],
  { token: string },
  { rejectValue: string }
>('auth/getUser', async ({ token }, { rejectWithValue }) => {
  try {
    const res = await getUserApi();
    return res.user;
  } catch (e: any) {
    return rejectWithValue(
      e?.message || 'Не удалось получить данные пользователя'
    );
  }
});

export const refreshTokenThunk = createAsyncThunk<
  { accessToken: string; refreshToken: string },
  void,
  { rejectValue: string }
>('auth/refreshToken', async (_, { rejectWithValue }) => {
  try {
    const res = await refreshToken();
    if (res?.accessToken) {
      localStorage.setItem('accessToken', res.accessToken);
      localStorage.setItem('refreshToken', res.refreshToken);
      return { accessToken: res.accessToken, refreshToken: res.refreshToken };
    }
    return rejectWithValue('Не удалось обновить токен');
  } catch (e: any) {
    return rejectWithValue(e?.message || 'Ошибка при обновлении токена');
  }
});

export const checkAuthThunk = createAsyncThunk<
  TAuthResponse['user'] | null,
  void,
  { rejectValue: string }
>('auth/checkAuth', async (_, { dispatch, rejectWithValue }) => {
  try {
    const accessToken = localStorage.getItem('accessToken');
    const refreshToken = localStorage.getItem('refreshToken');

    if (!accessToken || !refreshToken) return null;

    try {
      const res = await getUserApi();
      return res.user;
    } catch {
      // токен просрочен → обновляем
      const refreshed = await dispatch(refreshTokenThunk()).unwrap();
      if (refreshed?.accessToken) {
        const res = await getUserApi();
        return res.user;
      }
    }

    return null;
  } catch (e: any) {
    return rejectWithValue('Не удалось восстановить авторизацию');
  }
});

export const logoutUser = createAsyncThunk<void, void, { rejectValue: string }>(
  'auth/logoutUser',
  async (_, { rejectWithValue }) => {
    try {
      await logoutApi();
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      return;
    } catch (e: any) {
      return rejectWithValue(e?.message || 'Ошибка выхода');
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
    // login
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.accessToken = action.payload;
        state.isAuthenticated = true;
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
      .addCase(logoutUser.fulfilled, () => initialState)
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
