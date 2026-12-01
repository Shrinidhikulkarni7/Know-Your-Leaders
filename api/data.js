import { roster } from '../roster.js';
import { leaders, allProfiles } from '../leaders.js';

export function publicData() {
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
    educationSource, studyCountries, finalStudyCountry, finalStudyCountrySource
  }) => ({
    ministerId, person, relation, relationSource, education,
    educationSource, studyCountries,
    finalStudyCountry: finalStudyCountry || studyCountries.at(-1) || null,
    ...(finalStudyCountrySource ? { finalStudyCountrySource } : {})
  }));
  return { roster: publicRoster, leaders, profiles: publicProfiles };
}

export function GET() {
  return Response.json(
    publicData(),
    { headers: { 'cache-control': 'public, s-maxage=300' } }
  );
}
