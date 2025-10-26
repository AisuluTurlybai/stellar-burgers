import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { forgotPasswordApi, resetPasswordApi } from '../../utils/burger-api';
import type { RootState } from '../store';

type PasswordState = {
  forgotSending: boolean;
  resetSending: boolean;
  successMessage: string | null;
  error: string | null;
};

const initialState: PasswordState = {
  forgotSending: false,
  resetSending: false,
  successMessage: null,
  error: null
};

export const forgotPassword = createAsyncThunk<
  { success: boolean },
  { email: string },
  { rejectValue: string }
>('password/forgot', async (data, { rejectWithValue }) => {
  try {
    const res = await forgotPasswordApi(data);
    return { success: Boolean(res?.success) };
  } catch (error: any) {
    return rejectWithValue(error?.message || 'Не удалось отправить письмо');
  }
});

export const resetPassword = createAsyncThunk<
  { success: boolean },
  { password: string; token: string },
  { rejectValue: string }
>('password/reset', async (data, { rejectWithValue }) => {
  try {
    const res = await resetPasswordApi(data);
    return { success: Boolean(res?.success) };
  } catch (error: any) {
    return rejectWithValue(error?.message || 'Не удалось сбросить пароль');
  }
});

const passwordSlice = createSlice({
  name: 'password',
  initialState,
  reducers: {
    clearPasswordState(state) {
      state.forgotSending = false;
      state.resetSending = false;
      state.successMessage = null;
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(forgotPassword.pending, (state) => {
        state.forgotSending = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(forgotPassword.fulfilled, (state) => {
        state.forgotSending = false;
        state.successMessage = 'Письмо отправлено. Проверьте почту.';
      })
      .addCase(forgotPassword.rejected, (state, action) => {
        state.forgotSending = false;
        state.error = action.payload || 'Ошибка отправки письма';
      });

    builder
      .addCase(resetPassword.pending, (state) => {
        state.resetSending = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(resetPassword.fulfilled, (state) => {
        state.resetSending = false;
        state.successMessage =
          'Пароль успешно изменён. Теперь войдите с новым паролем.';
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.resetSending = false;
        state.error = action.payload || 'Ошибка сброса пароля';
      });
  },
  selectors: {
    selectForgotSending: (sliceState) => sliceState.forgotSending,
    selectResetSending: (sliceState) => sliceState.resetSending,
    selectPasswordSuccess: (sliceState) => sliceState.successMessage,
    selectPasswordError: (sliceState) => sliceState.error
  }
});

export const {
  selectForgotSending,
  selectResetSending,
  selectPasswordSuccess,
  selectPasswordError
} = passwordSlice.selectors;

export const { clearPasswordState } = passwordSlice.actions;
export default passwordSlice.reducer;
