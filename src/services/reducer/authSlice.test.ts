import reducer, {
  initialState,
  loginUser,
  logoutUser,
  getUserThunk,
  checkAuthThunk,
  clearAuthError,
  restoreSession,
  selectAuthUser,
  selectIsAuthenticated,
  selectAuthLoading,
  selectAccessToken,
  selectRefreshToken,
  selectAuthError,
} from './authSlice';
import type { TAuthResponse } from '../../utils/burger-api';

// мок-пользователь
const mockUser = {
  email: 'ais.turlubai@gmail.com',
  name: 'Aisulu',
};

// мок-ответ авторизации
const mockAuthResponse: TAuthResponse = {
  success: true,
  accessToken: 'Bearer access-token-123',
  refreshToken: 'refresh-token-123',
  user: mockUser,
};

describe('authSlice reducer', () => {
  test('initialState корректный', () => {
    expect(initialState.user).toBeNull();
    expect(initialState.accessToken).toBeNull();
    expect(initialState.refreshToken).toBeNull();
    expect(initialState.isAuthenticated).toBe(false);
    expect(initialState.loading).toBe(false);
    expect(initialState.error).toBeNull();
  });

  test('loginUser.pending → loading=true, error=null', () => {
    const next = reducer(initialState, { type: loginUser.pending.type });

    expect(next.loading).toBe(true);
    expect(next.error).toBeNull();
    expect(next.isAuthenticated).toBe(false);
  });

  test('loginUser.fulfilled → заполняет user/tokens и ставит isAuthenticated=true', () => {
    const next = reducer(initialState, {
      type: loginUser.fulfilled.type,
      payload: mockAuthResponse,
    });

    expect(next.loading).toBe(false);
    expect(next.user).toEqual(mockUser);
    expect(next.isAuthenticated).toBe(true);
    expect(next.accessToken).toBe('Bearer access-token-123');
    expect(next.refreshToken).toBe('refresh-token-123');
    expect(next.error).toBeNull();
  });

  test('loginUser.rejected → loading=false и пишет error из payload', () => {
    const loadingState = reducer(initialState, {
      type: loginUser.pending.type,
    });

    const next = reducer(loadingState, {
      type: loginUser.rejected.type,
      payload: 'Ошибка входа',
    });

    expect(next.loading).toBe(false);
    expect(next.isAuthenticated).toBe(false);
    expect(next.error).toBe('Ошибка входа');
  });

  test('getUserThunk.fulfilled → заполняет user и isAuthenticated=true', () => {
    const next = reducer(initialState, {
      type: getUserThunk.fulfilled.type,
      payload: mockUser,
    });

    expect(next.user).toEqual(mockUser);
    expect(next.isAuthenticated).toBe(true);
    expect(next.loading).toBe(false);
  });

  test('getUserThunk.rejected → isAuthenticated=false', () => {
    const next = reducer(initialState, {
      type: getUserThunk.rejected.type,
    });

    expect(next.isAuthenticated).toBe(false);
  });

  test('checkAuthThunk.pending → loading=true', () => {
    const next = reducer(initialState, {
      type: checkAuthThunk.pending.type,
    });

    expect(next.loading).toBe(true);
  });

  test('checkAuthThunk.fulfilled c payload → user заполняется, isAuthenticated=true', () => {
    const next = reducer(initialState, {
      type: checkAuthThunk.fulfilled.type,
      payload: mockUser,
    });

    expect(next.loading).toBe(false);
    expect(next.user).toEqual(mockUser);
    expect(next.isAuthenticated).toBe(true);
  });

  test('checkAuthThunk.fulfilled без payload → isAuthenticated=false', () => {
    const next = reducer(initialState, {
      type: checkAuthThunk.fulfilled.type,
      payload: null,
    });

    expect(next.loading).toBe(false);
    expect(next.user).toBeNull();
    expect(next.isAuthenticated).toBe(false);
  });

  test('checkAuthThunk.rejected → loading=false, isAuthenticated=false', () => {
    const next = reducer(initialState, {
      type: checkAuthThunk.rejected.type,
    });

    expect(next.loading).toBe(false);
    expect(next.isAuthenticated).toBe(false);
  });

  test('logoutUser.fulfilled → всё очищает и isAuthenticated=false', () => {
    const loggedState = {
      ...initialState,
      user: mockUser,
      accessToken: 'Bearer access-token-123',
      refreshToken: 'refresh-token-123',
      isAuthenticated: true,
      loading: false,
      error: null,
    };

    const next = reducer(loggedState, {
      type: logoutUser.fulfilled.type,
    });

    expect(next.user).toBeNull();
    expect(next.accessToken).toBeNull();
    expect(next.refreshToken).toBeNull();
    expect(next.isAuthenticated).toBe(false);
    expect(next.loading).toBe(false);
    expect(next.error).toBeNull();
  });

  test('logoutUser.rejected → error заполняется, остальное не трогаем', () => {
    const loggedState = {
      ...initialState,
      user: mockUser,
      accessToken: 'Bearer access-token-123',
      refreshToken: 'refresh-token-123',
      isAuthenticated: true,
    };

    const next = reducer(loggedState, {
      type: logoutUser.rejected.type,
      payload: 'Ошибка выхода',
    });

    expect(next.user).toEqual(mockUser);
    expect(next.isAuthenticated).toBe(true);
    expect(next.error).toBe('Ошибка выхода');
  });

  test('clearAuthError → обнуляет error', () => {
    const withError = { ...initialState, error: 'Какая-то ошибка' };
    const next = reducer(withError, clearAuthError());
    expect(next.error).toBeNull();
  });

  test('restoreSession → восстанавливает user/tokens и isAuthenticated', () => {
    const next = reducer(
      initialState,
      restoreSession({
        user: mockUser,
        accessToken: 'Bearer restored-token',
        refreshToken: 'restored-refresh',
      })
    );

    expect(next.user).toEqual(mockUser);
    expect(next.accessToken).toBe('Bearer restored-token');
    expect(next.refreshToken).toBe('restored-refresh');
    expect(next.isAuthenticated).toBe(true);
    expect(next.error).toBeNull();
  });
});

describe('authSlice selectors', () => {
  test('селекторы возвращают корректные значения', () => {
    const sliceState = {
      ...initialState,
      user: mockUser,
      accessToken: 'Bearer access-token-123',
      refreshToken: 'refresh-token-123',
      isAuthenticated: true,
      loading: false,
      error: null,
    };

    const root = { auth: sliceState } as any;

    expect(selectAuthUser(root)).toEqual(mockUser);
    expect(selectIsAuthenticated(root)).toBe(true);
    expect(selectAuthLoading(root)).toBe(false);
    expect(selectAccessToken(root)).toBe('Bearer access-token-123');
    expect(selectRefreshToken(root)).toBe('refresh-token-123');
    expect(selectAuthError(root)).toBeNull();
  });
});
