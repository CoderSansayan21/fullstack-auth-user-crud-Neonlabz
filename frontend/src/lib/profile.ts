import type { UpdateUserPayload } from './users-api';

interface ProfileValues {
  name: string;
  email: string;
}

function normalized(values: ProfileValues): ProfileValues {
  return { name: values.name.trim(), email: values.email.trim().toLowerCase() };
}

export function buildUpdatePayload(
  original: ProfileValues,
  values: ProfileValues,
): UpdateUserPayload {
  const current = normalized(values);
  const baseline = normalized(original);
  const payload: UpdateUserPayload = {};
  if (current.name !== baseline.name) payload.name = current.name;
  if (current.email !== baseline.email) payload.email = current.email;
  return payload;
}

export function isProfileUnchanged(original: ProfileValues, values: ProfileValues): boolean {
  return Object.keys(buildUpdatePayload(original, values)).length === 0;
}
