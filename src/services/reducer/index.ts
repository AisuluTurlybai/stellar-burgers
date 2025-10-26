import { combineReducers } from '@reduxjs/toolkit';
import ingredients from './IngredientsSlice';
import burgerConstructor from './constructorSlice';
import order from './orderSlice';
import feed from './feedSlice';
import auth from './authSlice';
import password from './passwordSlice';
import profile from './profileSlice';

export const rootReducer = combineReducers({
  ingredients,
  burgerConstructor,
  order,
  feed,
  auth,
  password,
  profile
});

export type RootState = ReturnType<typeof rootReducer>;
