import { z } from 'zod';

// RequireAuth stores the page the visitor asked for; after sign-in, GuestOnly sends them back.
export type RedirectState = { from: string };

const redirectStateSchema = z.object({ from: z.string().startsWith('/') });

// Location state can hold anything (it survives reloads), so it is checked before use.
export function readRedirectTarget(state: unknown): string | undefined {
  const parsed = redirectStateSchema.safeParse(state);
  return parsed.success ? parsed.data.from : undefined;
}
