export function parsePageParam(value: string | string[] | undefined): number {
  const candidate = Array.isArray(value) ? value[0] : value;
  if (!candidate || !/^\s*[1-9]\d*\s*$/.test(candidate)) return 1;
  const page = Number(candidate.trim());
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}
