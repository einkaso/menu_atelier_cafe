import { and, asc, eq, gte } from "drizzle-orm";
import { getDb } from "../../../../../db";
import { reservations } from "../../../../../db/schema";
import { eventOsAuthorized } from "../../../../../lib/event-os-auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!eventOsAuthorized(request)) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const rows = await getDb().select({
    id: reservations.id,
    guestName: reservations.guestName,
    partySize: reservations.partySize,
    startsAt: reservations.startsAt,
    endsAt: reservations.endsAt,
    location: reservations.location,
  }).from(reservations).where(and(eq(reservations.status, "BOOKED"), gte(reservations.endsAt, new Date()))).orderBy(asc(reservations.startsAt));

  return Response.json({
    reservations: rows.map((item) => ({
      id: String(item.id),
      title: ["Rezerwacja", item.guestName, item.partySize === null ? null : `${item.partySize} os.`].filter(Boolean).join(" · "),
      startsAt: item.startsAt.toISOString(),
      endsAt: item.endsAt.toISOString(),
      location: item.location,
    })),
  }, { headers: { "cache-control": "private, no-store" } });
}
