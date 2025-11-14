import reducer, {
  initialState,
  addIngredient,
  removeIngredientByIndex,
  moveIngredient,
  setBun,
} from './constructorSlice';

import { TConstructorIngredient } from '@utils-types';

// --- мок-ингредиенты ----

export const mockMain: TConstructorIngredient = {
  _id: '643d69a5c3f7b9001cfa0941',
  id: '643d69a5c3f7b9001cfa0941',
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

export const mockBun: TConstructorIngredient = {
  _id: '643d69a5c3f7b9001cfa093c',
  id: '643d69a5c3f7b9001cfa093c',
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

export const mockSauce: TConstructorIngredient = {
  _id: '643d69a5c3f7b9001cfa0945',
  id: '643d69a5c3f7b9001cfa0945',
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

describe('constructorSlice reducer', () => {
  it('добавляет ингредиент', () => {
    const state = reducer(initialState, addIngredient(mockMain));

    expect(state.constructorItems.ingredients).toHaveLength(1);
    expect(state.constructorItems.ingredients[0]).toEqual(mockMain);
  });

  it('удаляет ингредиент по _id', () => {
    const preloadedState = {
      ...initialState,
      constructorItems: {
        bun: mockBun,
        ingredients: [mockMain, mockSauce],
      },
    };

    const nextState = reducer(
      preloadedState,
      removeIngredientByIndex(mockMain._id)
    );

    expect(nextState.constructorItems.ingredients).toHaveLength(1);
    expect(nextState.constructorItems.ingredients[0]._id).toBe(mockSauce._id);
  });

  it('меняет порядок ингредиентов в начинке', () => {
    const preloadedState = {
      ...initialState,
      constructorItems: {
        bun: mockBun,
        ingredients: [mockMain, mockSauce],
      },
    };

    const nextState = reducer(
      preloadedState,
      moveIngredient({ fromIndex: 1, toIndex: 0 })
    );

    expect(nextState.constructorItems.ingredients.map((i) => i._id)).toEqual([
      mockSauce._id,
      mockMain._id,
    ]);
  });

  it('устанавливает булку', () => {
    const next = reducer(initialState, setBun(mockBun));
    expect(next.constructorItems.bun).toEqual(mockBun);
  });
});
