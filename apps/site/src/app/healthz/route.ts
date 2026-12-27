// Kubernetes' liveness probe: answers from this pod without rendering or calling the backoffice, so the probe reflects
// only whether this Next.js process is serving. Whether it may take visitors is readyz's.
export const dynamic = 'force-dynamic';

export function GET(): Response {
  return Response.json({ status: 'ok' });
}
