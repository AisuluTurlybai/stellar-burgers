import { FC } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from '../../services/store';
import { selectIsAuthenticated } from '../../services/reducer/authSlice';

export const ProtectedRoute: FC = () => {
  const isAuth = useSelector(selectIsAuthenticated);
  const location = useLocation();

  if (!isAuth) {
    return <Navigate to='/login' replace state={{ from: location }} />;
  }
  return <Outlet />;
};
