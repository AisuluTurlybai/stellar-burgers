import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { getOrdersApi } from '../../utils/burger-api';
import { TOrder } from '@utils-types';
import { logoutUser } from './authSlice';

type State = {
  orders: TOrder[];
  isLoading: boolean;
  error: string | null;
};

const initialState: State = { orders: [], isLoading: false, error: null };

export const fetchUserOrders = createAsyncThunk<
  TOrder[],
  void,
  { rejectValue: string }
>('userOrders/fetch', async (_, { rejectWithValue }) => {
  const orders = await getOrdersApi();

  if (!orders) {
    return rejectWithValue('Не удалось загрузить историю заказов');
  }

  return orders;
});

export const userOrdersHttpSlice = createSlice({
  name: 'userOrdersHttp',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserOrders.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(
        fetchUserOrders.fulfilled,
        (state, action: PayloadAction<TOrder[]>) => {
          state.isLoading = false;
          state.orders = action.payload ?? [];
        }
      )
      .addCase(fetchUserOrders.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) ?? 'Ошибка загрузки истории';
      });
    builder.addCase(logoutUser.fulfilled, (state) => {
      state.orders = [];
      state.isLoading = false;
      state.error = null;
    });
  },
  selectors: {
    selectUserOrders: (sliceState) => sliceState.orders,
    selectUserOrdersLoading: (sliceState) => sliceState.isLoading,
    selectUserOrdersError: (sliceState) => sliceState.error
  }
});

export const {
  selectUserOrders,
  selectUserOrdersLoading,
  selectUserOrdersError
} = userOrdersHttpSlice.selectors;

export default userOrdersHttpSlice.reducer;
