import { FC, ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from '../../services/store';
import {
  selectIsAuthenticated,
  selectAuthUser
} from '../../services/reducer/authSlice';

type ProtectedRouteProps = {
  children: ReactNode;
  anonymous?: boolean;
};

export const ProtectedRoute: FC<ProtectedRouteProps> = ({
  children,
  anonymous = false
}) => {
  const isLoggedIn = useSelector(selectIsAuthenticated);
  const user = useSelector(selectAuthUser);
  const location = useLocation();

  const from = location.state?.from || '/';

  if (anonymous && isLoggedIn && user) {
    return <Navigate to={from} replace />;
  }

  if (!anonymous && !isLoggedIn) {
    return <Navigate to='/login' state={{ from: location }} replace />;
  }

  return <>{children}</>;
};
