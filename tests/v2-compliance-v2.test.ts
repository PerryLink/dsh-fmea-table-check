import { describe, it, expect } from 'vitest';
import { runFmeaTableCheckV2 } from '../src/v2-compliance-v2.js';

describe('dsh-fmea-table-check v2 compliance', () => {
  it('blocks severity >= 9 without preventive action', () => {
    const res = runFmeaTableCheckV2(
      { docId: 'FM-1', text: 'Brake valve failure', fields: { severity: 9, hasPreventiveAction: false } },
      undefined,
      { asOfDate: '2026-06-01' },
    );
    expect(res.passedDeterministicGate).toBe(false);
    expect(res.deterministicFindings[0]?.ruleId).toBe('FMEA-SOD-BOUNDS-01');
  });
});
