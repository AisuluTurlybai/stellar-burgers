import reducer, {
  initialState,
  forgotPassword,
  resetPassword,
  clearPasswordState,
  selectForgotSending,
  selectResetSending,
  selectPasswordSuccess,
  selectPasswordError
} from './passwordSlice';

describe('passwordSlice', () => {
  test('редьюсер возвращает корректное initialState', () => {
    expect(initialState.forgotSending).toBe(false);
    expect(initialState.resetSending).toBe(false);
    expect(initialState.successMessage).toBeNull();
    expect(initialState.error).toBeNull();
  });

  test('forgotPassword.pending → forgotSending = true, error = null, successMessage = null', () => {
    const next = reducer(initialState, {
      type: forgotPassword.pending.type
    });

    expect(next.forgotSending).toBe(true);
    expect(next.resetSending).toBe(false);
    expect(next.error).toBeNull();
    expect(next.successMessage).toBeNull();
  });

  test('resetPassword.pending → resetSending = true, error = null, successMessage = null', () => {
    const next = reducer(initialState, {
      type: resetPassword.pending.type
    });

    expect(next.resetSending).toBe(true);
    expect(next.forgotSending).toBe(false);
    expect(next.error).toBeNull();
    expect(next.successMessage).toBeNull();
  });

  test('forgotPassword.fulfilled → forgotSending=false, successMessage установлена', () => {
    const loading = reducer(initialState, {
      type: forgotPassword.pending.type
    });

    const next = reducer(loading, {
      type: forgotPassword.fulfilled.type,
      payload: { success: true }
    });

    expect(next.forgotSending).toBe(false);
    expect(next.resetSending).toBe(false);
    expect(next.successMessage).toBe('Письмо отправлено. Проверьте почту.');
    expect(next.error).toBeNull();
  });

  test('resetPassword.fulfilled → resetSending=false, successMessage установлена', () => {
    const loading = reducer(initialState, {
      type: resetPassword.pending.type
    });

    const next = reducer(loading, {
      type: resetPassword.fulfilled.type,
      payload: { success: true }
    });

    expect(next.resetSending).toBe(false);
    expect(next.forgotSending).toBe(false);
    expect(next.successMessage)
      .toBe('Пароль успешно изменён. Теперь войдите с новым паролем.');
    expect(next.error).toBeNull();
  });

  test('forgotPassword.rejected с payload → error из payload, forgotSending=false', () => {
    const loading = reducer(initialState, {
      type: forgotPassword.pending.type
    });

    const next = reducer(loading, {
      type: forgotPassword.rejected.type,
      payload: 'Не удалось отправить письмо для восстановления'
    });

    expect(next.forgotSending).toBe(false);
    expect(next.error).toBe('Не удалось отправить письмо для восстановления');
    expect(next.successMessage).toBeNull();
  });

  test('forgotPassword.rejected без payload → error = "Ошибка отправки письма"', () => {
    const loading = reducer(initialState, {
      type: forgotPassword.pending.type
    });

    const next = reducer(loading, {
      type: forgotPassword.rejected.type,
      error: { message: undefined }
    });

    expect(next.forgotSending).toBe(false);
    expect(next.error).toBe('Ошибка отправки письма');
    expect(next.successMessage).toBeNull();
  });

  test('resetPassword.rejected с payload → error из payload, resetSending=false', () => {
    const loading = reducer(initialState, {
      type: resetPassword.pending.type
    });

    const next = reducer(loading, {
      type: resetPassword.rejected.type,
      payload: 'Не удалось сбросить пароль'
    });

    expect(next.resetSending).toBe(false);
    expect(next.error).toBe('Не удалось сбросить пароль');
    expect(next.successMessage).toBeNull();
  });

  test('resetPassword.rejected без payload → error = "Ошибка сброса пароля"', () => {
    const loading = reducer(initialState, {
      type: resetPassword.pending.type
    });

    const next = reducer(loading, {
      type: resetPassword.rejected.type,
      error: { message: undefined }
    });

    expect(next.resetSending).toBe(false);
    expect(next.error).toBe('Ошибка сброса пароля');
    expect(next.successMessage).toBeNull();
  });

  test('clearPasswordState сбрасывает состояние', () => {
    const dirtyState = {
      forgotSending: true,
      resetSending: true,
      successMessage: 'Какая-то строка',
      error: 'Ошибка'
    };

    const next = reducer(dirtyState, clearPasswordState());

    expect(next).toEqual(initialState);
  });

  test('селекторы работают корректно', () => {
    const sliceState = {
      ...initialState,
      forgotSending: true,
      resetSending: false,
      successMessage: 'OK',
      error: 'ERR'
    };
    const rootState = { password: sliceState } as any;

    expect(selectForgotSending(rootState)).toBe(true);
    expect(selectResetSending(rootState)).toBe(false);
    expect(selectPasswordSuccess(rootState)).toBe('OK');
    expect(selectPasswordError(rootState)).toBe('ERR');
    });
});
