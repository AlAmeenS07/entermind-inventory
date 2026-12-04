/**
 * Auth panel content
 *
 * Text for the poster panel on the auth pages: how the product works, in three steps, for
 * customers and for admins.
 */

import type { AuthPanelPoint } from '@/components/layout/auth-layout.component';

export const CUSTOMER_PANEL_POINTS: readonly AuthPanelPoint[] = [
  { label: 'Pick', text: 'Choose what you need from live stock.' },
  { label: 'Hold', text: 'We set it aside for 10 minutes.' },
  { label: 'Confirm', text: 'Lock it in before the timer runs out.' },
];

export const ADMIN_PANEL_POINTS: readonly AuthPanelPoint[] = [
  { label: 'Stock', text: 'Add products and adjust quantities.' },
  { label: 'Watch', text: 'See every reservation as it happens.' },
  { label: 'Release', text: 'Expired holds return to the shelf on their own.' },
];
