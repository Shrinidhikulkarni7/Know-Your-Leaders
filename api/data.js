import { roster } from '../roster.js';
import { leaders, allProfiles } from '../leaders.js';

export function GET() {
  const publicRoster = {
    source: roster.source,
    ministers: roster.ministers.map(({
      id, name, portfolio, rank, familyStatus, familyStatusSource,
      contextEducation, contextStudyCountries
    }) => ({
      id, name, portfolio, rank, familyStatus, familyStatusSource,
      contextEducation, contextStudyCountries
    }))
  };
  const publicProfiles = allProfiles.map(({
    ministerId, person, relation, relationSource, education,
    educationSource, studyCountries
  }) => ({
    ministerId, person, relation, relationSource, education,
    educationSource, studyCountries
  }));
  return Response.json(
    { roster: publicRoster, leaders, profiles: publicProfiles },
    { headers: { 'cache-control': 'public, s-maxage=300' } }
  );
}
