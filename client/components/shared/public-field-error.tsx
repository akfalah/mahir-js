export function PublicFieldError({
  message,
}: {
  message: string | null | false;
}) {
  return message ? <p className='text-xs text-destructive'>{message}</p> : null;
}
