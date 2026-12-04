/**
 * Login page
 *
 * The customer sign-in page, using the shared login form with the CUSTOMER role.
 */

import { AuthLayout } from '@/components/layout/auth-layout.component';
import { TextLink } from '@/components/ui/text-link.component';
import { ROUTES } from '@/constants/routes.constants';

import { Role } from './auth.types';
import { CUSTOMER_PANEL_POINTS } from './auth-panel.content';
import { LoginForm } from './login-form.component';

export function LoginPage(): React.JSX.Element {
  return (
    <AuthLayout
      tone="signal"
      tag="Customer access"
      title="Sign in"
      headline={['Stock moves fast.', 'Hold yours.']}
      points={CUSTOMER_PANEL_POINTS}
      footer={
        <p>
          No account yet? <TextLink to={ROUTES.REGISTER}>Create one</TextLink>
        </p>
      }
    >
      <LoginForm role={Role.CUSTOMER} />
    </AuthLayout>
  );
}
