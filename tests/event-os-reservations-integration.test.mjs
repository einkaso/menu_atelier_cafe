import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../app/api/integrations/event-os/reservations/route.ts", import.meta.url), "utf8");

test("Event OS reservations endpoint is authenticated and returns only active bookings", () => {
  assert.match(source, /eventOsAuthorized\(request\)/);
  assert.match(source, /eq\(reservations\.status, "BOOKED"\)/);
  assert.match(source, /gte\(reservations\.endsAt, new Date\(\)\)/);
  assert.match(source, /orderBy\(asc\(reservations\.startsAt\)\)/);
  assert.match(source, /"cache-control": "private, no-store"/);
});

test("Event OS reservations endpoint explicitly minimizes guest data", () => {
  assert.match(source, /guestName: reservations\.guestName/);
  assert.match(source, /partySize: reservations\.partySize/);
  assert.match(source, /startsAt: reservations\.startsAt/);
  assert.match(source, /endsAt: reservations\.endsAt/);
  assert.match(source, /location: reservations\.location/);
  assert.doesNotMatch(source, /guestContact/);
  assert.doesNotMatch(source, /specialRequest/);
  assert.doesNotMatch(source, /addedBy/);
});
