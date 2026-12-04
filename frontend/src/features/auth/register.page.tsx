/**
 * Register page
 *
 * The customer sign-up page.
 */

import { AuthLayout } from '@/components/layout/auth-layout.component';
import { TextLink } from '@/components/ui/text-link.component';
import { ROUTES } from '@/constants/routes.constants';

import { CUSTOMER_PANEL_POINTS } from './auth-panel.content';
import { RegisterForm } from './register-form.component';

export function RegisterPage(): React.JSX.Element {
  return (
    <AuthLayout
      tone="signal"
      tag="New customer"
      title="Create your account"
      headline={['First in line', 'gets the stock.']}
      points={CUSTOMER_PANEL_POINTS}
      footer={
        <p>
          Already have an account? <TextLink to={ROUTES.LOGIN}>Sign in</TextLink>
        </p>
      }
    >
      <RegisterForm />
    </AuthLayout>
  );
}
