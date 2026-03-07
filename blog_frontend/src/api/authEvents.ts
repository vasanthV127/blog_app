// Simple event bus to notify AuthContext about auth failures from the API layer.
// Kept in a separate file to avoid circular imports between auth.ts and client.ts.

let onAuthFailureCb: (() => void) | null = null;

export function setOnAuthFailure(cb: () => void) {
  onAuthFailureCb = cb;
}

export function triggerAuthFailure() {
  onAuthFailureCb?.();
}
