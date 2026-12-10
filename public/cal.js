// Calendar entries for a booking: an .ics file (Apple, Outlook, Google import) and a Google Calendar link.
// Both carry where to go (room or meeting link), a 30 minute reminder and the cancel link. Pure, tested with node --test.
const stamp = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const esc = (t) => String(t).replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\r?\n/g, "\\n");
// Lines over 75 bytes must fold (RFC 5545). 60 characters keeps multi-byte names under the limit.
const fold = (line) => line.match(/.{1,60}/gu).join("\r\n ");
const isLink = (p) => /^https?:\/\/\S+$/i.test(String(p || ""));

function details(slot, cancelUrl) {
  return [
    `${slot.board}${slot.topic ? `: ${slot.topic}` : ""}`,
    slot.place ? `Where: ${slot.place}` : "",
    slot.host ? `Run by ${slot.host}` : "",
    cancelUrl ? `Cannot make it? Cancel so someone else can book: ${cancelUrl}` : "",
  ].filter(Boolean).join("\n");
}

export const titleFor = (slot) => `Office hours with ${slot.mentor}`;

export function icsText(slot, { cancelUrl = "", host = "mentor-hours.vercel.app", now = new Date() } = {}) {
  const start = new Date(slot.startsAt);
  const end = new Date(start.getTime() + slot.minutes * 60e3);
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Mentor Hours//EN", "METHOD:PUBLISH", "BEGIN:VEVENT",
    `UID:mentor-hours-${slot.id}@${host}`, `DTSTAMP:${stamp(now)}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`,
    `SUMMARY:${esc(titleFor(slot))}`, `DESCRIPTION:${esc(details(slot, cancelUrl))}`,
    slot.place ? `LOCATION:${esc(slot.place)}` : "",
    isLink(slot.place) ? `URL:${slot.place}` : "",
    "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(titleFor(slot))}`, "TRIGGER:-PT30M", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR"];
  return lines.filter(Boolean).map(fold).join("\r\n") + "\r\n";
}

export function googleUrl(slot, { cancelUrl = "" } = {}) {
  const start = new Date(slot.startsAt);
  const end = new Date(start.getTime() + slot.minutes * 60e3);
  const q = new URLSearchParams({ action: "TEMPLATE", text: titleFor(slot), dates: `${stamp(start)}/${stamp(end)}`, details: details(slot, cancelUrl), ctz: "Africa/Nairobi" });
  if (slot.place) q.set("location", slot.place);
  return `https://calendar.google.com/calendar/render?${q}`;
}
