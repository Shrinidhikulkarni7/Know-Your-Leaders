import { roster, profiles } from '../roster.js';

export function GET() {
  return Response.json(
    { roster, profiles, published: [], communityEnabled: false },
    { headers: { 'cache-control': 'public, s-maxage=300' } }
  );
}
