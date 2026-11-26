export function getInitials(name?: string | null) {
  if (!name) return 'U';

  return name
    .split(' ')
    .map((item) => item[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}
