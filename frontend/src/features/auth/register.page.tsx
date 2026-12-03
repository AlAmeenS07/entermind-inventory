import { Link } from 'react-router';

import { AuthLayout } from '@/components/layout/auth-layout.component';
import { ROUTES } from '@/constants/routes.constants';

import { RegisterForm } from './register-form.component';

export function RegisterPage(): React.JSX.Element {
  return (
    <AuthLayout
      title="Create your account"
      footer={
        <p>
          Already have an account?{' '}
          <Link to={ROUTES.LOGIN} className="text-sage underline">
            Sign in
          </Link>
        </p>
      }
    >
      <RegisterForm />
    </AuthLayout>
  );
}
