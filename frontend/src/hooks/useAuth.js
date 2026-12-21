import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logoutUser } from '../redux/slices/authSlice';

export function useAuth() {
  const auth = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const logout = async (redirectTo = '/login') => {
    await dispatch(logoutUser());
    navigate(redirectTo);
  };

  return {
    ...auth,
    logout,
  };
}
