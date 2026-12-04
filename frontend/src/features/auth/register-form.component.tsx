/**
 * Register form
 *
 * On success the customer is signed in, and the guest-only guard moves them to their home page.
 * A taken email is shown under the email field.
 */

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button.component';
import { FormError } from '@/components/ui/form-error.component';
import { TextField } from '@/components/ui/text-field.component';
import { PASSWORD_MIN_LENGTH } from '@/constants/auth.constants';
import { ApiError } from '@/lib/api-client';
import { applyApiErrorToForm } from '@/lib/form-errors.util';

import { type RegisterFormValues, registerSchema } from './auth.schema';
import { useRegisterMutation } from './use-register-mutation';

const REGISTER_FIELDS = ['email', 'password'] as const;
const EMAIL_TAKEN = 'EMAIL_TAKEN';

export function RegisterForm(): React.JSX.Element {
  const registerUser = useRegisterMutation();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({ resolver: zodResolver(registerSchema) });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await registerUser.mutateAsync(values);
    } catch (error) {
      if (!(error instanceof ApiError)) {
        return;
      }
      if (error.code === EMAIL_TAKEN) {
        setError('email', { message: error.message });
        return;
      }
      applyApiErrorToForm(error, setError, REGISTER_FIELDS);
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
        label={`Password (at least ${PASSWORD_MIN_LENGTH} characters)`}
        type="password"
        autoComplete="new-password"
        error={errors.password?.message}
        {...register('password')}
      />
      <TextField
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register('confirmPassword')}
      />
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Creating account…' : 'Create account'}
      </Button>
    </form>
  );
}
