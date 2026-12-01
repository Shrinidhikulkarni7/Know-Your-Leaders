import { roster } from './roster.js';
import { additionalLeaders } from './leader-index.js';
import { profiles } from './roster.js';
import { additionalProfiles } from './additional-profiles.js';

export const allProfiles = [...profiles, ...additionalProfiles];

export const leaders = [
  ...roster.ministers.map(minister => ({
    ...minister,
    category: 'Union Cabinet',
    role: minister.rank === 'Prime Minister' ? 'Prime Minister' : 'Union Cabinet minister',
    party: null,
    state: null,
    period: '30 Nov 2026 roster',
    source: roster.source,
    sourceLabel: 'Cabinet Secretariat roster',
    sourceDate: roster.asOf
  })),
  ...additionalLeaders
];
