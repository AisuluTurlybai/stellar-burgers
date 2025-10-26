import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import {
  getUserApi,
  updateUserApi,
  TRegisterData
} from '../../utils/burger-api';
import { TUser } from '@utils-types';

type UserResponse = {
  success: boolean;
  user: TUser;
};

type ProfileState = {
  user: TUser | null;
  loading: boolean;
  updating: boolean;
  error: string | null;
};

const initialState: ProfileState = {
  user: null,
  loading: false,
  updating: false,
  error: null
};

export const getUser = createAsyncThunk<
  UserResponse,
  void,
  { rejectValue: string }
>('profile/getUser', async (_, { rejectWithValue }) => {
  try {
    const res = await getUserApi();
    return res as unknown as UserResponse;
  } catch (e: any) {
    return rejectWithValue(e?.message || 'Не удалось загрузить профиль');
  }
});

export const updateUser = createAsyncThunk<
  UserResponse,
  Partial<TRegisterData>,
  { rejectValue: string }
>('profile/updateUser', async (patch, { rejectWithValue }) => {
  try {
    const res = await updateUserApi(patch);
    return res as unknown as UserResponse;
  } catch (e: any) {
    return rejectWithValue(e?.message || 'Не удалось обновить профиль');
  }
});

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    clearProfileError(state) {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(getUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getUser.fulfilled,
        (state, action: PayloadAction<UserResponse>) => {
          state.loading = false;
          state.user = action.payload.user;
        }
      )
      .addCase(getUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Ошибка загрузки профиля';
      });
    builder
      .addCase(updateUser.pending, (state) => {
        state.updating = true;
        state.error = null;
      })
      .addCase(
        updateUser.fulfilled,
        (state, action: PayloadAction<UserResponse>) => {
          state.updating = false;
          state.user = action.payload.user;
        }
      )
      .addCase(updateUser.rejected, (state, action) => {
        state.updating = false;
        state.error = action.payload || 'Ошибка обновления профиля';
      });
  },
  selectors: {
    selectProfile: (sliceState) => sliceState.user,
    selectProfileLoading: (sliceState) => sliceState.loading,
    selectProfileUpdating: (sliceState) => sliceState.updating,
    selectProfileError: (state) => state.error
  }
});

export const {
  selectProfile,
  selectProfileLoading,
  selectProfileUpdating,
  selectProfileError
} = profileSlice.selectors;

export const { clearProfileError } = profileSlice.actions;
export default profileSlice.reducer;
