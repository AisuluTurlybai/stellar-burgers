import { FC, SyntheticEvent, useState, useRef } from 'react';
import { LoginUI } from '@ui-pages';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from '../../services/store';
import { loginUser, getUserThunk } from '../../services/reducer/authSlice';
import { selectAuthError } from '../../services/reducer/authSlice';

export const Login: FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const submitting = useRef(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const error = useSelector(selectAuthError);

  const handleSubmit = async (e: SyntheticEvent) => {
    e.preventDefault();
    if (submitting.current) return;
    submitting.current = true;

    try {
      const token = await dispatch(
        loginUser({ login: email, password })
      ).unwrap();

      if (token) {
        localStorage.setItem('accessToken', token);
      }

      await dispatch(getUserThunk({ token })).unwrap();

      navigate('/', { replace: true });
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
