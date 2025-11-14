import reducer, {
  initialState,
  getUser,
  updateUser,
  clearProfileError,
  selectProfile,
  selectProfileLoading,
  selectProfileUpdating,
  selectProfileError
} from './profileSlice';
import type { TUser } from '@utils-types';

// Мок-пользователь
const mockUser: TUser = {
  name: 'Aisulu',
  email: 'ais.turlubai@gmail.com'
} as TUser;

const mockUserResponse = {
  success: true,
  user: mockUser
};

describe('profileSlice', () => {
  test('редьюсер возвращает корректное initialState', () => {
    expect(initialState.user).toBeNull();
    expect(initialState.loading).toBe(false);
    expect(initialState.updating).toBe(false);
    expect(initialState.error).toBeNull();
  });

  test('getUser.pending → loading = true, error = null', () => {
    const next = reducer(initialState, { type: getUser.pending.type });

    expect(next.loading).toBe(true);
    expect(next.error).toBeNull();
    expect(next.user).toBeNull();
  });

  test('getUser.fulfilled → кладёт user и loading=false', () => {
    const loadingState = reducer(initialState, { type: getUser.pending.type });

    const next = reducer(loadingState, {
      type: getUser.fulfilled.type,
      payload: mockUserResponse
    });

    expect(next.loading).toBe(false);
    expect(next.user).toEqual(mockUser);
    expect(next.error).toBeNull();
  });

  test('getUser.rejected c payload → error из payload, loading=false', () => {
    const loadingState = reducer(initialState, { type: getUser.pending.type });

    const next = reducer(loadingState, {
      type: getUser.rejected.type,
      payload: 'Не удалось загрузить профиль'
    });

    expect(next.loading).toBe(false);
    expect(next.error).toBe('Не удалось загрузить профиль');
    expect(next.user).toBeNull();
  });

  test('getUser.rejected без payload → error = "Ошибка загрузки профиля"', () => {
    const loadingState = reducer(initialState, { type: getUser.pending.type });

    const next = reducer(loadingState, {
      type: getUser.rejected.type,
      error: { message: undefined }
    });

    expect(next.loading).toBe(false);
    expect(next.error).toBe('Ошибка загрузки профиля');
  });

  test('updateUser.pending → updating = true, error = null', () => {
    const next = reducer(initialState, { type: updateUser.pending.type });

    expect(next.updating).toBe(true);
    expect(next.error).toBeNull();
  });

  test('updateUser.fulfilled → обновляет user и updating=false', () => {
    const loadingState = reducer(initialState, { type: updateUser.pending.type });

    const next = reducer(loadingState, {
      type: updateUser.fulfilled.type,
      payload: mockUserResponse
    });

    expect(next.updating).toBe(false);
    expect(next.user).toEqual(mockUser);
    expect(next.error).toBeNull();
  });

  test('updateUser.rejected с payload → error из payload, updating=false', () => {
    const loadingState = reducer(initialState, { type: updateUser.pending.type });

    const next = reducer(loadingState, {
      type: updateUser.rejected.type,
      payload: 'Не удалось обновить профиль'
    });

    expect(next.updating).toBe(false);
    expect(next.error).toBe('Не удалось обновить профиль');
  });

  test('updateUser.rejected без payload → error = "Ошибка обновления профиля"', () => {
    const loadingState = reducer(initialState, { type: updateUser.pending.type });

    const next = reducer(loadingState, {
      type: updateUser.rejected.type,
      error: { message: undefined }
    });

    expect(next.updating).toBe(false);
    expect(next.error).toBe('Ошибка обновления профиля');
  });

  test('clearProfileError → очищает error', () => {
    const withError = {
      ...initialState,
      error: 'Какая-то ошибка'
    };

    const next = reducer(withError, clearProfileError());

    expect(next.error).toBeNull();
  });

  test('селекторы работают корректно', () => {
    const sliceState = {
      ...initialState,
      user: mockUser,
      loading: true,
      updating: false,
      error: 'oops'
    };

    const rootState = { profile: sliceState } as any;

    expect(selectProfile(rootState)).toEqual(mockUser);
    expect(selectProfileLoading(rootState)).toBe(true);
    expect(selectProfileUpdating(rootState)).toBe(false);
    expect(selectProfileError(rootState)).toBe('oops');
  });
});