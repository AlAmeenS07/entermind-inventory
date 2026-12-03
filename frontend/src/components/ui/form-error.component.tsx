type FormErrorProps = {
  message?: string;
};

// One message for the whole form (e.g. wrong credentials), announced to screen readers.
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
