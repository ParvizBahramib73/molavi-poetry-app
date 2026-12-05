import { buildScopedUrl } from './build-scoped-url';
import { scopeResults } from './scope-results';
import { poetForUrl } from '../models/domain.constants';

describe('multi-poet catalog scoping', () => {
  it('searches only the selected poet and preserves the original Molana default', () => {
    expect(new URL(buildScopedUrl('/api/ganjoor/poems/search', { term: 'عشق' })).searchParams.get('poetId')).toBe('5');
    expect(new URL(buildScopedUrl('/api/ganjoor/poems/search', { term: 'عشق' }, 3)).searchParams.get('poetId')).toBe('3');
  });

  it('filters Khayyam results and never leaks other poets', () => {
    const results = [
      { fullUrl: '/khayyam/robaee/sh1' },
      { fullUrl: '/moulavi/masnavi/daftar1/sh1' },
      { fullUrl: '/khayyam-other/sh2' },
    ];
    expect(scopeResults(results, 'khayyam')).toEqual([results[0]]);
    expect(scopeResults(results)).toEqual([results[1]]);
    expect(poetForUrl('/khayyam/robaee/sh1').name).toBe('خیام');
  });
});
