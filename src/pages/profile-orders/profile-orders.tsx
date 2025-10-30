import { ProfileOrdersUI } from '@ui-pages';
import { FC, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from '../../services/store';
import {
  fetchUserOrders,
  selectUserOrders,
  selectUserOrdersLoading,
  selectUserOrdersError
} from '../../services/reducer/userOrdersHttpSlice';
import {
  selectIsAuthenticated,
  selectAuthLoading
} from '../../services/reducer/authSlice';
import { Preloader } from '@ui';
import styles from '../../components/ui/pages/profile-orders/profile-orders.module.css';

export const ProfileOrders: FC = () => {
  const dispatch = useDispatch();
  const orders = useSelector(selectUserOrders);
  const loading = useSelector(selectUserOrdersLoading);
  const error = useSelector(selectUserOrdersError);

  const isAuth = useSelector(selectIsAuthenticated);
  const authLoading = useSelector(selectAuthLoading);

  const didLoad = useRef(false);

  useEffect(() => {
    if (authLoading || !isAuth) return;

    if (didLoad.current) return;
    didLoad.current = true;

    dispatch(fetchUserOrders());
  }, [dispatch, isAuth, authLoading]);

  if (authLoading) return <Preloader />;

  if (loading) return <Preloader />;

  if (error) {
    return (
      <p className='text text_type_main-medium text_color_error'>
        Ошибка: {error}
      </p>
    );
  }

  if (orders.length === 0) {
    return (
      <div
        className={`${styles.empty} 
        text text_type_main-medium text-inactive-color`}
      >
        У вас пока нет заказов 🙌
        <br />
        Соберите бургер и оформите заказ — он появится здесь.
      </div>
    );
  }

  return <ProfileOrdersUI orders={orders} />;
};
