import { describe, expect, test } from 'bun:test';
import { blackWeekActive, BLACK_WEEK_START, BLACK_WEEK_END } from '../src/lib/blackWeek';
import { matrixPurchaseLines } from '../src/components/matrix/matrixCommerce';
describe('Black Week rules', () => {
  test('starts at Zurich midnight on 18 November', () => {
    expect(BLACK_WEEK_START).toBe(Date.parse('2026-11-17T23:00:00Z'));
    expect(blackWeekActive(BLACK_WEEK_START - 1, null)).toBe(false);
    expect(blackWeekActive(BLACK_WEEK_START, null)).toBe(true);
  });
  test('ends at Zurich 23:59:59 on 30 November', () => {
    expect(BLACK_WEEK_END).toBe(Date.parse('2026-11-30T22:59:59Z'));
    expect(blackWeekActive(BLACK_WEEK_END, null)).toBe(true);
    expect(blackWeekActive(BLACK_WEEK_END + 1, null)).toBe(false);
  });
  test('preview overrides dates', () => expect(blackWeekActive(0, 'vorschau')).toBe(true));
  test('off overrides dates', () => expect(blackWeekActive(BLACK_WEEK_START, 'aus')).toBe(false));
  test('emergency overrides preview', () => expect(blackWeekActive(BLACK_WEEK_START, 'vorschau', true)).toBe(false));
  test('permanent MATRIX offer adds the matching AirPods case without a code', () => expect(matrixPurchaseLines('matrix-onyx','airpods-onyx',1,true)).toEqual([{merchandiseId:'matrix-onyx',quantity:1},{merchandiseId:'airpods-onyx',quantity:1}]));
  test('free case can be deselected', () => expect(matrixPurchaseLines('matrix-cherry','airpods-cherry',1,false)).toEqual([{merchandiseId:'matrix-cherry',quantity:1}]));
  test('multiple MATRIX cases retain matching free-case quantities', () => expect(matrixPurchaseLines('matrix-onyx','airpods-onyx',2,true)).toEqual([{merchandiseId:'matrix-onyx',quantity:2},{merchandiseId:'airpods-onyx',quantity:2}]));
});