// Temporary authentication bypass.
// Replace AUTH_BYPASSED / getStartRoute() with a real session check when auth is added.
export const AUTH_BYPASSED = true;
export const DEFAULT_USER_ID = 'demo-user';

export function getStartRoute() {
  return AUTH_BYPASSED ? '/dashboard' : '/login';
}
