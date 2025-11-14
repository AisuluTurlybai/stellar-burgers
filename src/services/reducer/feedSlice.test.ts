import reducer, {
  initialState,
  fetchFeed,
  selectFeedOrders,
  selectFeedTotal,
  selectFeedTotalToday,
  selectFeedLoading,
  selectFeedError,
} from './feedSlice';
import type { TOrder, TOrdersData } from '@utils-types';

// ─── мок-заказ
const mockOrder: TOrder = {
  _id: '68fdead274993f001b5bb34c',
  status: 'done',
  name: 'Флюоресцентный люминесцентный бургер',
  createdAt: '2025-11-11T12:00:00.000Z',
  updatedAt: '2025-11-11T12:00:00.000Z',
  number: 93968,
  ingredients: [
    '643d69a5c3f7b9001cfa093d',
    '643d69a5c3f7b9001cfa093e',
    '643d69a5c3f7b9001cfa093d',
  ],
};

const feedPayload: TOrdersData = {
  orders: [mockOrder],
  total: 17969,
  totalToday: 171,
};

const makeInitial = () => reducer(undefined, { type: '@@INIT' });

describe('feedSlice', () => {
  test('инициализируется корректным initialState', () => {
    expect(initialState.orders).toEqual([]);
    expect(initialState.total).toBe(0);
    expect(initialState.totalToday).toBe(0);
    expect(initialState.isLoading).toBe(false);
    expect(initialState.error).toBeNull();
  });

  test('pending → isLoading = true, error = null', () => {
    const next = reducer(makeInitial(), {
      type: fetchFeed.pending.type,
    });

    expect(next.isLoading).toBe(true);
    expect(next.error).toBeNull();
    expect(next.orders).toEqual([]);
    expect(next.total).toBe(0);
    expect(next.totalToday).toBe(0);
  });

  test('fulfilled → записывает orders/total/totalToday и выключает isLoading', () => {
    const loading = reducer(makeInitial(), {
      type: fetchFeed.pending.type,
    });

    const next = reducer(loading, {
      type: fetchFeed.fulfilled.type,
      payload: feedPayload,
    });

    expect(next.isLoading).toBe(false);
    expect(next.error).toBeNull();
    expect(next.orders).toEqual([mockOrder]);
    expect(next.total).toBe(17969);
    expect(next.totalToday).toBe(171);
  });

  test('rejected с payload → error = payload, isLoading=false', () => {
    const loading = reducer(makeInitial(), {
      type: fetchFeed.pending.type,
    });

    const next = reducer(loading, {
      type: fetchFeed.rejected.type,
      payload: 'Не удалось загрузить ленту заказов',
    });

    expect(next.isLoading).toBe(false);
    expect(next.error).toBe('Не удалось загрузить ленту заказов');
    expect(next.orders).toEqual([]);
    expect(next.total).toBe(0);
    expect(next.totalToday).toBe(0);
  });

  test('rejected без payload → error = "Ошибка загрузки ленты"', () => {
    const loading = reducer(makeInitial(), {
      type: fetchFeed.pending.type,
    });

    const next = reducer(loading, {
      type: fetchFeed.rejected.type,
      error: { message: undefined },
    });

    expect(next.isLoading).toBe(false);
    expect(next.error).toBe('Ошибка загрузки ленты');
  });

  test('селекторы работают корректно', () => {
    const sliceState = {
      ...initialState,
      orders: [mockOrder],
      total: 17969,
      totalToday: 171,
      isLoading: false,
      error: null,
    };

    const root = { feed: sliceState } as any;

    expect(selectFeedOrders(root)).toEqual([mockOrder]);
    expect(selectFeedTotal(root)).toBe(17969);
    expect(selectFeedTotalToday(root)).toBe(171);
    expect(selectFeedLoading(root)).toBe(false);
    expect(selectFeedError(root)).toBeNull();
  });
});
