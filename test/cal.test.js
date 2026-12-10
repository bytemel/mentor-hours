import { test } from "node:test";
import assert from "node:assert/strict";
import { icsText, googleUrl } from "../public/cal.js";

const slot = { id: 42, mentor: "Amina Wekesa", topic: "Pitch decks, fundraising; the basics", place: "Demo Hub, 2nd floor boardroom", startsAt: "2026-12-11T07:00:00.000Z", minutes: 45, board: "Demo Hub office hours", host: "Programme team" };
const unfold = (s) => s.replace(/\r\n /g, "");

test("the calendar file says where to go, reminds you and carries the cancel link", () => {
  const ics = icsText(slot, { cancelUrl: "https://mentor-hours.vercel.app/b/demo#cancel=42.tok", now: new Date("2026-12-10T10:00:00Z") });
  const flat = unfold(ics);
  assert.match(flat, /\r\nDTSTART:20261211T070000Z\r\nDTEND:20261211T074500Z\r\n/);
  assert.match(flat, /\r\nLOCATION:Demo Hub\\, 2nd floor boardroom\r\n/);
  assert.match(flat, /DESCRIPTION:Demo Hub office hours: Pitch decks\\, fundraising\\; the basics\\nWhere: Demo Hub\\, 2nd floor boardroom\\nRun by Programme team\\nCannot make it\? Cancel so someone else can book: https:\/\/mentor-hours.vercel.app\/b\/demo#cancel=42.tok\r\n/);
  assert.match(flat, /BEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:Office hours with Amina Wekesa\r\nTRIGGER:-PT30M\r\nEND:VALARM/);
  assert.doesNotMatch(flat, /\r\nURL:/, "a room is not a link");
  for (const line of ics.split("\r\n")) assert.ok(Buffer.byteLength(line) <= 75, `line too long: ${line}`);
  assert.ok(ics.endsWith("END:VCALENDAR\r\n"));
});

test("a meeting link goes in as the location and the URL", () => {
  const flat = unfold(icsText({ ...slot, place: "https://meet.google.com/abc-defg-hij" }));
  assert.match(flat, /\r\nLOCATION:https:\/\/meet.google.com\/abc-defg-hij\r\n/);
  assert.match(flat, /\r\nURL:https:\/\/meet.google.com\/abc-defg-hij\r\n/);
});

test("no place means no empty LOCATION line", () => {
  assert.doesNotMatch(icsText({ ...slot, place: "" }), /LOCATION/);
});

test("the Google Calendar link has the time, place and details", () => {
  const u = new URL(googleUrl(slot, { cancelUrl: "https://x.app/b/demo#cancel=1.t" }));
  assert.equal(u.searchParams.get("dates"), "20261211T070000Z/20261211T074500Z");
  assert.equal(u.searchParams.get("location"), "Demo Hub, 2nd floor boardroom");
  assert.equal(u.searchParams.get("text"), "Office hours with Amina Wekesa");
  assert.match(u.searchParams.get("details"), /Cancel so someone else can book: https:\/\/x.app\/b\/demo#cancel=1.t$/);
});
