/**
 * Profile page
 *
 * The signed-in user's account details, read from the session (no extra request).
 */

import { PageHeader } from '@/components/layout/page-header.component';
import { useAuthStore } from '@/features/auth/auth.store';
import { Role } from '@/features/auth/auth.types';
import { formatDate } from '@/lib/format.util';

const ROLE_LABEL: Record<Role, string> = {
  [Role.CUSTOMER]: 'Customer',
  [Role.ADMIN]: 'Admin',
};

const ROW = 'flex flex-col gap-1 px-5 py-4 sm:flex-row sm:justify-between sm:gap-6';
const TERM = 'text-tag text-ink-muted font-mono font-semibold tracking-widest uppercase';

export function ProfilePage(): React.JSX.Element | null {
  const user = useAuthStore((state) => state.user);

  if (!user) {
    return null;
  }

  return (
    <section className="flex flex-col gap-6">
      <PageHeader tag="Account" title="Profile" />
      <dl className="border-ink bg-surface shadow-hard divide-line max-w-xl divide-y border-2">
        <div className={ROW}>
          <dt className={TERM}>Email</dt>
          <dd className="font-mono break-all">{user.email}</dd>
        </div>
        <div className={ROW}>
          <dt className={TERM}>Account type</dt>
          <dd className="font-semibold">{ROLE_LABEL[user.role]}</dd>
        </div>
        <div className={ROW}>
          <dt className={TERM}>Member since</dt>
          <dd className="font-mono">{formatDate(user.createdAt)}</dd>
        </div>
      </dl>
    </section>
  );
}
