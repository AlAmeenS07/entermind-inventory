/**
 * Form error
 *
 * One message for the whole form (for example wrong credentials), announced to screen readers.
 */

type FormErrorProps = {
  message?: string;
};

export function FormError({ message }: FormErrorProps): React.JSX.Element | null {
  if (!message) {
    return null;
  }
  return (
    <p
      role="alert"
      className="border-danger bg-surface text-danger border-l-4 px-3 py-2 font-semibold"
    >
      {message}
    </p>
  );
}
