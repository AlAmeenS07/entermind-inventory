/**
 * Redirect state
 *
 * RequireAuth stores the page the visitor asked for; after sign-in, GuestOnly sends them back.
 * Location state can hold anything (it survives reloads), so it is checked with Zod before use.
 */

import { z } from 'zod';

export type RedirectState = { from: string };

const redirectStateSchema = z.object({ from: z.string().startsWith('/') });

export function readRedirectTarget(state: unknown): string | undefined {
  const parsed = redirectStateSchema.safeParse(state);
  return parsed.success ? parsed.data.from : undefined;
}
