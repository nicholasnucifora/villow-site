import { releases } from '../../lib/release-history';
import { advisoryJSON } from '../../lib/releases.mjs';

export function GET() {
  return new Response(advisoryJSON(releases), {
    headers: {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=300, must-revalidate'},
  });
}
