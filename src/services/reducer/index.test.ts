import { rootReducer } from './index';

describe('rootReducer', () => {
  it('инициализирует хранилище при undefined state', () => {
    const state = rootReducer(undefined, { type: '@@INIT' });

    expect(Object.keys(state).sort()).toEqual(
      [
        'ingredients',
        'burgerConstructor',
        'order',
        'feed',
        'auth',
        'password',
        'profile',
        'userOrdersHttp',
      ].sort()
    );
  });

  it('возвращает то же состояние при неизвестном действии', () => {
    const prevState = rootReducer(undefined, { type: '@@INIT' });

    const nextState = rootReducer(prevState, { type: 'UNKNOWN_ACTION' });

    expect(nextState).toBe(prevState);
  });
});