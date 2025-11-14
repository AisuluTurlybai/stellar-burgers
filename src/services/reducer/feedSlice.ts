import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { getFeedsApi } from '../../utils/burger-api';
import { TOrdersData, TOrder } from '@utils-types';

type TFeedsResponse = {
  success: boolean;
  orders: TOrder[];
  total: number;
  totalToday: number;
};

type FeedState = {
  orders: TOrder[];
  total: number;
  totalToday: number;
  isLoading: boolean;
  error: string | null;
};

export const initialState: FeedState = {
  orders: [],
  total: 0,
  totalToday: 0,
  isLoading: false,
  error: null
};

export const fetchFeed = createAsyncThunk<
  TOrdersData,
  void,
  { rejectValue: string }
>('feed/fetchFeed', async (_, { rejectWithValue }) => {
  const res: TFeedsResponse = await getFeedsApi();

  if (!res || !res.success) {
    return rejectWithValue('Не удалось загрузить ленту заказов');
  }

  const { orders, total, totalToday } = res;
  return { orders, total, totalToday };
});

export const feedSlice = createSlice({
  name: 'feed',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchFeed.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(
        fetchFeed.fulfilled,
        (state, action: PayloadAction<TOrdersData>) => {
          state.isLoading = false;
          state.orders = action.payload.orders ?? [];
          state.total = action.payload.total ?? 0;
          state.totalToday = action.payload.totalToday ?? 0;
        }
      )
      .addCase(fetchFeed.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Ошибка загрузки ленты';
      });
  },
  selectors: {
    selectFeedOrders: (sliceState) => sliceState.orders,
    selectFeedTotal: (sliceState) => sliceState.total,
    selectFeedTotalToday: (sliceState) => sliceState.totalToday,
    selectFeedLoading: (sliceState) => sliceState.isLoading,
    selectFeedError: (state) => state.error
  }
});

export const {
  selectFeedOrders,
  selectFeedTotal,
  selectFeedTotalToday,
  selectFeedLoading,
  selectFeedError
} = feedSlice.selectors;

export default feedSlice.reducer;
