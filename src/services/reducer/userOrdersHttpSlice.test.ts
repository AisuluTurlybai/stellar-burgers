import reducer, {
  fetchUserOrders,
  selectUserOrders,
  selectUserOrdersLoading,
  selectUserOrdersError,
} from './userOrdersHttpSlice';
import { logoutUser } from './authSlice';
import type { TOrder } from '@utils-types';

// ─── Мок-заказ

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

const ordersArray = [mockOrder];

const makeInitial = () => reducer(undefined, { type: '@@INIT' });

describe('userOrdersHttpSlice reducer', () => {
  test('инициализация состояния через @@INIT', () => {
    const state = makeInitial();
    expect(state.orders).toEqual([]);
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
  });

  test('pending → isLoading = true, error = null', () => {
    const next = reducer(makeInitial(), {
      type: fetchUserOrders.pending.type,
    });

    expect(next.isLoading).toBe(true);
    expect(next.error).toBeNull();
    expect(next.orders).toEqual([]);
  });

  test('fulfilled → кладёт заказы и ставит isLoading=false', () => {
    const loading = reducer(makeInitial(), {
      type: fetchUserOrders.pending.type,
    });

    const next = reducer(loading, {
      type: fetchUserOrders.fulfilled.type,
      payload: ordersArray,
    });

    expect(next.isLoading).toBe(false);
    expect(next.orders).toEqual(ordersArray);
    expect(next.error).toBeNull();
  });

  test('rejected с payload → error = payload', () => {
    const loading = reducer(makeInitial(), {
      type: fetchUserOrders.pending.type,
    });

    const next = reducer(loading, {
      type: fetchUserOrders.rejected.type,
      payload: 'Не удалось загрузить историю заказов',
    });

    expect(next.isLoading).toBe(false);
    expect(next.error).toBe('Не удалось загрузить историю заказов');
    expect(next.orders).toEqual([]);
  });

  test('rejected без payload → error = "Ошибка загрузки истории"', () => {
    const loading = reducer(makeInitial(), {
      type: fetchUserOrders.pending.type,
    });

    const next = reducer(loading, {
      type: fetchUserOrders.rejected.type,
      error: { message: undefined },
    });

    expect(next.error).toBe('Ошибка загрузки истории');
    expect(next.orders).toEqual([]);
  });

  test('logoutUser.fulfilled → очищает историю заказов', () => {
    const filled = {
      ...makeInitial(),
      orders: ordersArray,
      isLoading: true,
      error: 'Какая-то ошибка',
    };

    const next = reducer(filled, {
      type: logoutUser.fulfilled.type,
    });

    expect(next.orders).toEqual([]);
    expect(next.isLoading).toBe(false);
    expect(next.error).toBeNull();
  });

  test('селекторы работают корректно', () => {
    const sliceState = {
      ...makeInitial(),
      orders: ordersArray,
      isLoading: false,
      error: null,
    };

    const root = { userOrdersHttp: sliceState } as any;

    expect(selectUserOrders(root)).toEqual(ordersArray);
    expect(selectUserOrdersLoading(root)).toBe(false);
    expect(selectUserOrdersError(root)).toBeNull();
  });
});
