import { describe, expect, it } from 'vitest';

import type { Staff } from '@/session';
import type { StaffRole } from '@/staff-roles';

import { canPublish, canWriteContent } from './roles';

const holding = (...roles: StaffRole[]) => ({ staff: { roles } }) as unknown as Staff;

describe('who works on the site’s content (PLAN R105)', () => {
  it('is Redacción, which writes, and Publicación, which publishes too', () => {
    expect([canWriteContent(holding('redaccion')), canPublish(holding('redaccion'))]).toEqual([
      true,
      false,
    ]);
    expect([canWriteContent(holding('publicacion')), canPublish(holding('publicacion'))]).toEqual([
      true,
      true,
    ]);
  });

  it('is nobody else: an admin only with one of the two', () => {
    for (const role of ['admin', 'onboarding', 'outreach', 'tesoreria'] as const) {
      expect([canWriteContent(holding(role)), canPublish(holding(role))], role).toEqual([
        false,
        false,
      ]);
    }
    expect(canPublish(holding('admin', 'redaccion'))).toBe(false);
    expect(canPublish(holding('admin', 'publicacion'))).toBe(true);
  });
});
