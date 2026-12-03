import { Link } from 'react-router';

import { AuthLayout } from '@/components/layout/auth-layout.component';
import { ROUTES } from '@/constants/routes.constants';

import { Role } from './auth.types';
import { LoginForm } from './login-form.component';

export function LoginPage(): React.JSX.Element {
  return (
    <AuthLayout
      title="Sign in"
      footer={
        <p>
          No account yet?{' '}
          <Link to={ROUTES.REGISTER} className="text-sage underline">
            Create one
          </Link>
        </p>
      }
    >
      <LoginForm role={Role.CUSTOMER} />
    </AuthLayout>
  );
}
