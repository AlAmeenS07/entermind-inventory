/**
 * Admin login page
 *
 * The admin sign-in page (ink tone), using the shared login form with the ADMIN role.
 */

import { AuthLayout } from '@/components/layout/auth-layout.component';
import { TextLink } from '@/components/ui/text-link.component';
import { ROUTES } from '@/constants/routes.constants';

import { Role } from './auth.types';
import { ADMIN_PANEL_POINTS } from './auth-panel.content';
import { LoginForm } from './login-form.component';

export function AdminLoginPage(): React.JSX.Element {
  return (
    <AuthLayout
      tone="ink"
      tag="Back office"
      title="Admin sign in"
      headline={['Back office.', 'Keep stock honest.']}
      points={ADMIN_PANEL_POINTS}
      footer={
        <p>
          Customer? <TextLink to={ROUTES.LOGIN}>Sign in here</TextLink>
        </p>
      }
    >
      <LoginForm role={Role.ADMIN} />
    </AuthLayout>
  );
}
