import { Link } from 'react-router';

import { AuthLayout } from '@/components/layout/auth-layout.component';
import { ROUTES } from '@/constants/routes.constants';

import { Role } from './auth.types';
import { LoginForm } from './login-form.component';

export function AdminLoginPage(): React.JSX.Element {
  return (
    <AuthLayout
      title="Admin sign in"
      footer={
        <p>
          Customer?{' '}
          <Link to={ROUTES.LOGIN} className="text-sage underline">
            Sign in here
          </Link>
        </p>
      }
    >
      <LoginForm role={Role.ADMIN} />
    </AuthLayout>
  );
}
