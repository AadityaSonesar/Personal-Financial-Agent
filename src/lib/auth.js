// Temporary authentication bypass.
// Replace AUTH_BYPASSED / getStartRoute() with a real session check when auth is added.
export const AUTH_BYPASSED = true;

export function getStartRoute() {
  return AUTH_BYPASSED ? '/dashboard' : '/login';
}
