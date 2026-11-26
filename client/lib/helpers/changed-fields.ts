const normalize = (value: unknown) =>
  value === null ||
  value === undefined ||
  value === '' ||
  (Array.isArray(value) && value.length === 0)
    ? null
    : value;

// keeps only the fields whose value differs from the original record;
// unlike `!==`, it also works for arrays and objects
export function pickChanged<T extends object>(
  original: object,
  values: T,
  ignore: string[] = [],
): Partial<T> {
  const before = original as Record<string, unknown>;

  return Object.fromEntries(
    Object.entries(values).filter(
      ([key, value]) =>
        !ignore.includes(key) &&
        JSON.stringify(normalize(before[key])) !==
          JSON.stringify(normalize(value)),
    ),
  ) as Partial<T>;
}
