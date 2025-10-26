import { FC } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from '../../services/store';
import { selectIsAuthenticated } from '../../services/reducer/authSlice';

export const UnauthOnlyRoute: FC = () => {
  const isAuth = useSelector(selectIsAuthenticated);
  return isAuth ? <Navigate to='/' replace /> : <Outlet />;
};
