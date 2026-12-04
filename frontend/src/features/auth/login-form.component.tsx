/**
 * Login form
 *
 * Used by both sign-in pages; role picks the endpoint (customer or admin). On success the session
 * is stored, and the guest-only guard moves the user to their home page.
 */

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button.component';
import { FormError } from '@/components/ui/form-error.component';
import { TextField } from '@/components/ui/text-field.component';
import { ApiError } from '@/lib/api-client';
import { applyApiErrorToForm } from '@/lib/form-errors.util';

import { type LoginFormValues, loginSchema } from './auth.schema';
import type { Role } from './auth.types';
import { useLoginMutation } from './use-login-mutation';

type LoginFormProps = {
  role: Role;
};

const LOGIN_FIELDS = ['email', 'password'] as const;

export function LoginForm({ role }: LoginFormProps): React.JSX.Element {
  const login = useLoginMutation(role);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await login.mutateAsync(values);
    } catch (error) {
      if (error instanceof ApiError) {
        applyApiErrorToForm(error, setError, LOGIN_FIELDS);
      }
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <FormError message={errors.root?.server?.message} />
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <TextField
        label="Password"
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register('password')}
      />
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Signing in…' : 'Sign in'}
      </Button>
    </form>
  );
}
