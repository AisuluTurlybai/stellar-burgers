import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { orderBurgerApi, refreshToken } from '../../utils/burger-api';
import { TConstructorIngredient, TOrder } from '@utils-types';
import type { RootState } from '../store';
import { getCookie, setCookie } from '../../utils/cookie';

type ConstructorItems = {
  bun: TConstructorIngredient | null;
  ingredients: TConstructorIngredient[];
};

type OrderModalData = TOrder | null;

type ConstructorState = {
  constructorItems: ConstructorItems;
  orderRequest: boolean;
  orderModalData: OrderModalData;
};

const initialState: ConstructorState = {
  constructorItems: {
    bun: null,
    ingredients: []
  },
  orderRequest: false,
  orderModalData: null
};

function buildOrderIds(items: ConstructorItems): string[] {
  const ids: string[] = [];
  if (items.bun) ids.push(items.bun._id);
  ids.push(...items.ingredients.map((i) => i._id));
  if (items.bun) ids.push(items.bun._id);
  return ids;
}

export const createOrder = createAsyncThunk<
  TOrder,
  void,
  { state: RootState; rejectValue: string }
>('constructor/createOrder', async (_, { getState, rejectWithValue }) => {
  try {
    const { constructorItems } = getState().burgerConstructor;
    if (!constructorItems.bun) return rejectWithValue('Выберите булку');

    let token = getCookie('accessToken');

    if (!token) {
      const refreshed = await refreshToken();
      const newAccess = refreshed?.accessToken;
      if (!newAccess) {
        return rejectWithValue('Не удалось обновить токен');
      }
      setCookie('accessToken', newAccess);
      token = newAccess;
    }
    const ids = buildOrderIds(constructorItems);
    const resp = await orderBurgerApi(ids);
    return resp.order;
  } catch (e: any) {
    return rejectWithValue(e?.message ?? 'Не удалось оформить заказ');
  }
});

export const constructorSlice = createSlice({
  name: 'burgerConstructor',
  initialState,
  reducers: {
    setBun(state, action: PayloadAction<TConstructorIngredient | null>) {
      state.constructorItems.bun = action.payload;
    },
    addIngredient(state, action: PayloadAction<TConstructorIngredient>) {
      state.constructorItems.ingredients.push(action.payload);
    },
    removeIngredientByIndex(state, action: PayloadAction<string>) {
      const index = state.constructorItems.ingredients.findIndex(
        (i) => i._id === action.payload
      );
      if (index !== -1) {
        state.constructorItems.ingredients.splice(index, 1);
      }
    },
    moveIngredient(
      state,
      action: PayloadAction<{ fromIndex: number; toIndex: number }>
    ) {
      const { fromIndex, toIndex } = action.payload;
      const list = state.constructorItems.ingredients;
      const [moved] = list.splice(fromIndex, 1);
      list.splice(toIndex, 0, moved);
    },
    clearConstructor(state) {
      state.constructorItems = { bun: null, ingredients: [] };
    },
    closeOrderModal(state) {
      state.orderModalData = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(createOrder.pending, (state) => {
        state.orderRequest = true;
      })
      .addCase(createOrder.fulfilled, (state, { payload }) => {
        state.orderRequest = false;
        state.orderModalData = payload;
        state.constructorItems = { bun: null, ingredients: [] };
      })
      .addCase(createOrder.rejected, (state) => {
        state.orderRequest = false;
      });
  },
  selectors: {
    selectConstructorItems: (sliceState: ConstructorState) =>
      sliceState.constructorItems,
    selectOrderRequest: (sliceState: ConstructorState) =>
      sliceState.orderRequest,
    selectOrderModalData: (sliceState: ConstructorState) =>
      sliceState.orderModalData
  }
});

export const {
  selectConstructorItems,
  selectOrderRequest,
  selectOrderModalData
} = constructorSlice.selectors;

export const {
  setBun,
  addIngredient,
  removeIngredientByIndex,
  moveIngredient,
  clearConstructor,
  closeOrderModal
} = constructorSlice.actions;

export default constructorSlice.reducer;
