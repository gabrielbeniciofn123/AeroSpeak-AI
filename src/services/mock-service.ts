export const mockDelay = (milliseconds = 600): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

/** Deliberately does not authenticate, contact a server, or retain the password. */
export async function simulateSignIn(email: string, password: string) {
  await mockDelay();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("invalid-email");
  if (password.length < 8) throw new Error("short-password");
  return { demo: true as const, email };
}
