import { ProfileUI } from '@ui-pages';
import { FC, SyntheticEvent, useEffect, useState } from 'react';
import { useSelector, useDispatch } from '../../services/store';
import { selectAuthUser, logoutUser } from '../../services/reducer/authSlice';
import { updateUser } from '../../services/reducer/profileSlice';
import { Button } from '@zlden/react-developer-burger-ui-components';

export const Profile: FC = () => {
  const dispatch = useDispatch();
  const user = useSelector(selectAuthUser);

  const [formValue, setFormValue] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
    password: ''
  });

  useEffect(() => {
    setFormValue({
      name: user?.name ?? '',
      email: user?.email ?? '',
      password: ''
    });
  }, [user]);

  const isFormChanged =
    formValue.name !== (user?.name ?? '') ||
    formValue.email !== (user?.email ?? '') ||
    formValue.password.length > 0;

  const handleSubmit = async (e: SyntheticEvent) => {
    e.preventDefault();

    const payload: { name?: string; email?: string; password?: string } = {};
    if (formValue.name !== (user?.name ?? '')) payload.name = formValue.name;
    if (formValue.email !== (user?.email ?? ''))
      payload.email = formValue.email;
    if (formValue.password) payload.password = formValue.password;

    if (Object.keys(payload).length === 0) return;

    try {
      await dispatch(updateUser(payload)).unwrap();
      setFormValue((prev) => ({ ...prev, password: '' }));
    } catch (err) {
      console.error('Ошибка сохранения профиля', err);
    }
  };

  const handleCancel = (e: SyntheticEvent) => {
    e.preventDefault();
    setFormValue({
      name: user?.name ?? '',
      email: user?.email ?? '',
      password: ''
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormValue((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleLogout = () => {
    dispatch(logoutUser());
  };

  return (
    <>
      <ProfileUI
        formValue={formValue}
        isFormChanged={isFormChanged}
        handleCancel={handleCancel}
        handleSubmit={handleSubmit}
        handleInputChange={handleInputChange}
      />
      <div className='mt-10'>
        <Button
          htmlType='button'
          type='secondary'
          size='medium'
          onClick={handleLogout}
        >
          Выйти
        </Button>
      </div>
    </>
  );
};
