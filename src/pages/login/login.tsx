import { FC, SyntheticEvent, useState, useRef } from 'react';
import { LoginUI } from '@ui-pages';
import { useNavigate, useLocation, Location } from 'react-router-dom';
import { useDispatch, useSelector } from '../../services/store';
import { loginUser, getUserThunk } from '../../services/reducer/authSlice';
import { selectAuthError } from '../../services/reducer/authSlice';

type LocationState = { from?: Location };

export const Login: FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const submitting = useRef(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const error = useSelector(selectAuthError);

  const location = useLocation() as Location & { state?: LocationState };
  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e: SyntheticEvent) => {
    e.preventDefault();
    if (submitting.current) return;
    submitting.current = true;

    try {
      await dispatch(loginUser({ login: email, password })).unwrap();

      await dispatch(getUserThunk()).unwrap();

      navigate(from, { replace: true });
    } catch (err) {
      console.error('Ошибка входа:', err);
    } finally {
      submitting.current = false;
    }
  };

  return (
    <LoginUI
      errorText={error ?? ''}
      email={email}
      setEmail={setEmail}
      password={password}
      setPassword={setPassword}
      handleSubmit={handleSubmit}
    />
  );
};
