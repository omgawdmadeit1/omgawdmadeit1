import { describe, expect, it } from 'vitest';
import { formatUsd } from '../lib/utils';

describe('formatUsd', () => {
  it('formats negative balances with the sign before the dollar amount', () => {
    expect(formatUsd(-4390)).toBe('-$4,390');
    expect(formatUsd(68420)).toBe('$68,420');
  });
});
