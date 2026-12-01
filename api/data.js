import { roster, profiles } from '../roster.js';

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
  const publicProfiles = profiles.map(({
    ministerId, person, relation, relationSource, education,
    educationSource, studyCountries
  }) => ({
    ministerId, person, relation, relationSource, education,
    educationSource, studyCountries
  }));
  return Response.json(
    { roster: publicRoster, profiles: publicProfiles },
    { headers: { 'cache-control': 'public, s-maxage=300' } }
  );
}
