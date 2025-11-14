import reducer,{
  initialState,
  fetchOrderByNumber,
  selectOrderData,
  selectOrderLoading,
  selectOrderError
} from "./orderSlice";

import { TOrder } from '@utils-types';

// --- мок-заказ ---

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

describe('orderSlice', () => {
  test('редьюсер возвращает корректное initialState', () => {
    expect(initialState.orderData).toBeNull();
    expect(initialState.isLoading).toBe(false);
    expect(initialState.error).toBeNull();
  });

  test('pending → isLoading = true, error = null', () => {
    const next = reducer(initialState, {
      type: fetchOrderByNumber.pending.type,
    });

    expect(next.isLoading).toBe(true);
    expect(next.error).toBeNull();
    expect(next.orderData).toBeNull();
  });

  test('fulfilled → сохраняет orderData и ставит isLoading=false', () => {
    const loading = reducer(initialState, {
      type: fetchOrderByNumber.pending.type,
    });

    const next = reducer(loading, {
      type: fetchOrderByNumber.fulfilled.type,
      payload: mockOrder,
    });

    expect(next.isLoading).toBe(false);
    expect(next.orderData).toEqual(mockOrder);
    expect(next.error).toBeNull();
  });

  test('rejected с payload → error из payload, isLoading=false', () => {
    const loading = reducer(initialState, {
      type: fetchOrderByNumber.pending.type,
    });

    const next = reducer(loading, {
      type: fetchOrderByNumber.rejected.type,
      payload: 'Заказ не найден',
    });

    expect(next.isLoading).toBe(false);
    expect(next.orderData).toBeNull();
    expect(next.error).toBe('Заказ не найден');
  });

  test('rejected без payload → error = "Не удалось загрузить заказ"', () => {
    const loading = reducer(initialState, {
      type: fetchOrderByNumber.pending.type,
    });

    const next = reducer(loading, {
      type: fetchOrderByNumber.rejected.type,
      error: { message: undefined },
    });

    expect(next.isLoading).toBe(false);
    expect(next.orderData).toBeNull();
    expect(next.error).toBe('Не удалось загрузить заказ');
  });

  test('селекторы работают корректно', () => {
    const filledSliceState = {
      ...initialState,
      orderData: mockOrder,
      isLoading: false,
      error: null,
    };

    const root = { order: filledSliceState } as any;

    expect(selectOrderData(root)).toEqual(mockOrder);
    expect(selectOrderLoading(root)).toBe(false);
    expect(selectOrderError(root)).toBeNull();
  });
});