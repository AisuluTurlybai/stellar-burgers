import reducer, {
  fetchIngredients,
  setItems,
  clearIngredients,
  selectIngredients,
  selectIsLoading,
  selectError,
  initialState,
} from './IngredientsSlice';

import type { TIngredient } from '@utils-types';

// --- мок-данные ---
export const mockMain: TIngredient = {
  _id: '643d69a5c3f7b9001cfa0941',
  name: 'Биокотлета из марсианской Магнолии',
  type: 'main',
  proteins: 420,
  fat: 142,
  carbohydrates: 242,
  calories: 4242,
  price: 424,
  image: 'https://code.s3.yandex.net/react/code/meat-01.png',
  image_mobile: 'https://code.s3.yandex.net/react/code/meat-01-mobile.png',
  image_large: 'https://code.s3.yandex.net/react/code/meat-01-large.png',
};

export const mockBun: TIngredient = {
  _id: '643d69a5c3f7b9001cfa093c',
  name: 'Краторная булка N-200i',
  type: 'bun',
  proteins: 80,
  fat: 24,
  carbohydrates: 53,
  calories: 420,
  price: 1255,
  image: 'https://code.s3.yandex.net/react/code/bun-02.png',
  image_mobile: 'https://code.s3.yandex.net/react/code/bun-02-mobile.png',
  image_large: 'https://code.s3.yandex.net/react/code/bun-02-large.png',
};

export const mockSauce: TIngredient = {
  _id: '643d69a5c3f7b9001cfa0945',
  name: 'Соус с шипами Антарианского плоскоходца',
  type: 'sauce',
  proteins: 101,
  fat: 99,
  carbohydrates: 100,
  calories: 100,
  price: 88,
  image: 'https://code.s3.yandex.net/react/code/sauce-01.png',
  image_mobile: 'https://code.s3.yandex.net/react/code/sauce-01-mobile.png',
  image_large: 'https://code.s3.yandex.net/react/code/sauce-01-large.png',
};

const sample = [mockMain, mockBun, mockSauce];

describe('ingredientsSlice', () => {
  test('редьюсер возвращает корректное initialState', () => {
    expect(initialState.items).toEqual([]);
    expect(initialState.isLoading).toBe(false);
    expect(initialState.error).toBeNull();
  });

  test('pending → isLoading = true, error = null', () => {
    const next = reducer(initialState, {
      type: fetchIngredients.pending.type,
    });

    expect(next.isLoading).toBe(true);
    expect(next.error).toBeNull();
    expect(next.items).toEqual([]);
  });

  test('fulfilled → сохраняет items и ставит isLoading=false', () => {
    const loading = reducer(initialState, {
      type: fetchIngredients.pending.type
    });

    const next = reducer(loading, {
      type: fetchIngredients.fulfilled.type,
      payload: sample,
    });

    expect(next.isLoading).toBe(false);
    expect(next.items).toEqual(sample);
    expect(next.error).toBeNull();
  });

  test('rejected → error записывается, isLoading=false', () => {
    const loading = reducer(initialState, {
      type: fetchIngredients.pending.type
    });

    const next = reducer(loading, {
      type: fetchIngredients.rejected.type,
      error: { message: 'Ошибка загрузки' },
    });

    expect(next.isLoading).toBe(false);
    expect(next.error).toBe('Ошибка загрузки');
    expect(next.items).toEqual([]);
  });

  test('setItems → записывает массив ингредиентов', () => {
    const next = reducer(initialState, setItems(sample));
    expect(next.items).toEqual(sample);
  });

  test('clearIngredients → очищает items', () => {
    const filled = reducer(initialState, setItems(sample));
    const next = reducer(filled, clearIngredients());
    expect(next.items).toEqual([]);
  });

  test('селекторы работают корректно', () => {
    const filledState = {
      ...initialState,
      items: sample,
      isLoading: false,
      error: null,
    };

    const root = { ingredients: filledState } as any;

    expect(selectIngredients(root)).toEqual(sample);
    expect(selectIsLoading(root)).toBe(false);
    expect(selectError(root)).toBeNull();
  });
});
