import { GET as refunds } from "../refunds/route";
import { GET as offers } from "../offers/route";
import { GET as trust } from "../trust/route";

export const dynamic = "force-dynamic";

// The one job Vercel runs each day. It calls each daily task in turn.
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const tasks: [string, (r: Request) => Promise<Response>][] = [
    ["refunds", refunds],
    ["offers", offers],
    ["trust", trust],
  ];
  const results: Record<string, unknown> = {};
  for (const [name, run] of tasks) {
    try {
      const res = await run(request);
      results[name] = res.ok ? await res.json() : `error ${res.status}`;
    } catch (e) {
      results[name] = `failed: ${e instanceof Error ? e.message : "unknown"}`;
    }
  }
  return Response.json(results);
}