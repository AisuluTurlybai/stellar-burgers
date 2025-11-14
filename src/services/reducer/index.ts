import { combineReducers } from '@reduxjs/toolkit';
import ingredients from './IngredientsSlice';
import burgerConstructor from './constructorSlice';
import order from './orderSlice';
import feed from './feedSlice';
import auth from './authSlice';
import password from './passwordSlice';
import profile from './profileSlice';
import userOrdersHttp from './userOrdersHttpSlice';

export const rootReducer = combineReducers({
  ingredients,
  burgerConstructor,
  order,
  feed,
  auth,
  password,
  profile,
  userOrdersHttp
});

export type RootState = ReturnType<typeof rootReducer>;
