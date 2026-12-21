import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Flame, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import FormInput from '../../components/common/FormInput';
import Button from '../../components/common/Button';
import { loginSchema } from '../../validations/authSchemas';
import { loginUser } from '../../redux/slices/authSlice';
import { ROLES, ROLE_DASHBOARD_PATHS } from '../../utils/constants';

export default function LoginPage({ fixedRole }) {
  const [selectedRole, setSelectedRole] = useState(fixedRole || ROLES.CUSTOMER);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: yupResolver(loginSchema) });

  const onSubmit = async (data) => {
    const result = await dispatch(loginUser({ ...data, role: selectedRole }));
    if (loginUser.fulfilled.match(result)) {
      const userRole = result.payload?.role || selectedRole;
      toast.success('Welcome back!');
      const fallback = ROLE_DASHBOARD_PATHS[userRole] || '/customer/dashboard';
      navigate(location.state?.from?.pathname || fallback, { replace: true });
    } else {
      toast.error(result.payload || 'Login failed');
    }
  };

  const roleLabels = {
    [ROLES.CUSTOMER]: 'Customer',
    [ROLES.RESTAURANT]: 'Restaurant Partner',
    [ROLES.DELIVERY]: 'Delivery Partner',
    [ROLES.ADMIN]: 'Administrator',
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl border border-zinc-200 shadow-lg p-8">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-orange-500 text-white flex items-center justify-center mx-auto mb-3 shadow-md shadow-orange-500/20">
            {fixedRole === ROLES.ADMIN ? <Lock className="h-6 w-6" /> : <Flame className="h-6 w-6" />}
          </div>
          <h1 className="text-2xl font-extrabold text-zinc-900 font-display">
            {roleLabels[selectedRole]} Login
          </h1>
          <p className="text-sm text-zinc-500 mt-1">Sign in with your verified CraveDash account</p>
        </div>

        {!fixedRole && (
          <div className="grid grid-cols-4 gap-1.5 p-1 bg-zinc-100 rounded-xl mb-6">
            {Object.values(ROLES).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setSelectedRole(r)}
                className={`py-2 rounded-lg text-xs font-bold capitalize transition-colors cursor-pointer ${
                  selectedRole === r ? 'bg-white text-orange-600 shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormInput
            label="Email Address"
            name="email"
            type="email"
            placeholder="you@example.com"
            register={register}
            error={errors.email}
          />
          <FormInput
            label="Password"
            name="password"
            type="password"
            placeholder="••••••••"
            register={register}
            error={errors.password}
          />

          <div className="flex items-center justify-end">
            <Link to="/forgot-password" className="text-xs font-semibold text-orange-600 hover:text-orange-700">
              Forgot password?
            </Link>
          </div>

          <Button type="submit" loading={loading} className="w-full" size="lg">
            Sign In
          </Button>
        </form>

        <div className="mt-6 pt-5 border-t border-zinc-100 text-center text-xs text-zinc-500 space-y-2">
          {selectedRole === ROLES.CUSTOMER && (
            <p>
              New to CraveDash?{' '}
              <Link to="/register" className="font-bold text-orange-600 hover:underline">
                Create Customer Account
              </Link>
            </p>
          )}
          {selectedRole === ROLES.RESTAURANT && (
            <p>
              Want to list your kitchen?{' '}
              <Link to="/restaurant/register" className="font-bold text-orange-600 hover:underline">
                Register Restaurant
              </Link>
            </p>
          )}
          {selectedRole === ROLES.DELIVERY && (
            <p>
              Want to deliver with us?{' '}
              <Link to="/delivery/register" className="font-bold text-orange-600 hover:underline">
                Register as Delivery Partner
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
