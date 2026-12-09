import { getMongoConnectionStatus } from "@/lib/auth";

export async function GET() {
  const status = await getMongoConnectionStatus();
  return Response.json(status, {
    status: status.connected ? 200 : 503,
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}
