import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { getOrderByNumberApi } from '../../utils/burger-api';
import { TOrder } from '@utils-types';

type OrderState = {
  orderData: TOrder | null;
  isLoading: boolean;
  error: string | null;
};

export const initialState: OrderState = {
  orderData: null,
  isLoading: false,
  error: null
};

export const fetchOrderByNumber = createAsyncThunk<
  TOrder,
  number,
  { rejectValue: string }
>('order/fetchOrderByNumber', async (number, { rejectWithValue }) => {
  const response = await getOrderByNumberApi(number);

  if (!response?.orders?.length) {
    return rejectWithValue('Заказ не найден');
  }

  return response.orders[0];
});

export const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrderByNumber.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(
        fetchOrderByNumber.fulfilled,
        (state, action: PayloadAction<TOrder>) => {
          state.isLoading = false;
          state.orderData = action.payload;
        }
      )
      .addCase(fetchOrderByNumber.rejected, (state, action) => {
        state.isLoading = false;
        state.error =
          (action.payload as string) ?? 'Не удалось загрузить заказ';
      });
  },
  selectors: {
    selectOrderData: (sliceState) => sliceState.orderData,
    selectOrderLoading: (sliceState) => sliceState.isLoading,
    selectOrderError: (sliceState) => sliceState.error
  }
});

export const { selectOrderData, selectOrderLoading, selectOrderError } =
  orderSlice.selectors;
export default orderSlice.reducer;
