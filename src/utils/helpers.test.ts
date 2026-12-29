import { describe, expect, it } from 'vitest';
import { formatIsoDate, nanoid, normalizeEmail, normalizePhone } from './helpers';

describe('UBA utility helpers', () => {
  it('normalizes email addresses consistently', () => {
    expect(normalizeEmail('  Austin.Joshua@Example.COM ')).toBe('austin.joshua@example.com');
  });

  it('normalizes phone strings safely', () => {
    expect(normalizePhone('+91 98765-43210')).toBe('+919876543210');
  });

  it('generates alphanumeric IDs of the requested length', () => {
    const id = nanoid(12);
    expect(id).toHaveLength(12);
    expect(/^[a-zA-Z0-9]+$/.test(id)).toBe(true);
  });

  it('formats valid ISO dates and falls back gracefully for empty values', () => {
    expect(formatIsoDate(null)).toBe('—');
    expect(formatIsoDate('2026-12-29T00:00:00.000Z')).toMatch(/2026/);
  });
});
