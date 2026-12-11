const COOKIE_NAME = 'logged_in';

// This is only a UX hint; real authentication is enforced by the backend cookie and GET /auth/me.
export function setSessionHint(): void {
  document.cookie = `${COOKIE_NAME}=1; Path=/; SameSite=Lax`;
}

export function clearSessionHint(): void {
  document.cookie = `${COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax`;
}
