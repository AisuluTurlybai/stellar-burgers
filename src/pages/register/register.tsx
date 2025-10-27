import { FC, SyntheticEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RegisterUI } from '@ui-pages';
import { useDispatch, useSelector } from '../../services/store';
import {
  registerUser,
  selectAuthError,
  getUserThunk
} from '../../services/reducer/authSlice';

export const Register: FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [userName, setUserName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const error = useSelector(selectAuthError);

  const handleSubmit = async (e: SyntheticEvent) => {
    e.preventDefault();

    try {
      const res = await dispatch(
        registerUser({ name: userName, email, password })
      ).unwrap();

      if (res.accessToken) localStorage.setItem('accessToken', res.accessToken);
      if (res.refreshToken)
        localStorage.setItem('refreshToken', res.refreshToken);

      if (res.accessToken) {
        await dispatch(getUserThunk({ token: res.accessToken })).unwrap();
      }

      navigate('/', { replace: true });
    } catch (err) {
      console.error('Ошибка регистрации:', err);
    }
  };

  return (
    <RegisterUI
      errorText={error ?? ''}
      email={email}
      userName={userName}
      password={password}
      setEmail={setEmail}
      setPassword={setPassword}
      setUserName={setUserName}
      handleSubmit={handleSubmit}
    />
  );
};
