# Mentor Hours

![The public board: slots by day with mentor, topic and room, and a WhatsApp button to share the board](docs/screenshot.png)

Office hours booking for hubs, accelerators and cohort programmes. Mentors open slots, founders book with one link, and two people can never book the same slot.

**Live demo: [mentor-hours.vercel.app/b/demo](https://mentor-hours.vercel.app/b/demo)** (three mentors, fresh slots for the next five weekdays; bookings clear after a day). There is no public demo of the manage view: demo bookings keep the real name and phone or email people type, so a public manage link would show them to anyone. Create a board from the home page to try the manage side; it takes ten seconds.

## The problem it fixes

Programme teams run mentor office hours from a WhatsApp group and a Google Sheet. Two founders claim the same 10:00 slot, the mentor shows up to a clash, and nobody has the founder's number. Calendly fixes it per mentor, but a cohort has ten mentors and one link is what people actually click.

## What it does

- **One public link per board.** Slots grouped by day, East Africa Time. Taken slots are marked, and so is the one you booked. A "Share on WhatsApp" button sends the board to a cohort group.
- **No double booking.** The `bookings` table uses the slot id as its primary key. When two people press Book in the same second, Postgres accepts one insert and the other person sees "Someone booked that slot a moment ago". Tested live with three parallel requests: one won.
- **No sign-up.** Creating a board returns a private manage link (`/m/<slug>#key=...`). The key sits in the URL fragment, so it never reaches server logs or referrers, and only its SHA-256 is stored.
- **Where to go.** Each slot can have a place: a room ("Hub, 2nd floor boardroom") or a Meet or Zoom link. Rooms show on the board. A meeting link shows only in the manage view and to the person who books, so strangers with the board link cannot join.
- **Manage view.** Open slots per mentor (overlaps for the same mentor are refused), see who booked and what they want help with, remove slots, send the public link on WhatsApp.
- **Founder side.** Book with a name and a phone or email. The confirmation shows the place and gives an `.ics` file and a Google Calendar link with the place, a 30 minute reminder and the cancel link inside, plus a WhatsApp button to send the booking to yourself or the mentor.
- **Link previews that name the board.** `/b/` and `/m/` pages are served by `api/page.js` with the board's name in the title and the WhatsApp preview (one read-only query, cached for 5 minutes).
- **Limits that keep a free database free.** Rate limits per hashed IP in Postgres, 200 upcoming slots per board, boards deleted after 90 days.

## Stack

- Static HTML, CSS and vanilla JS in `public/`
- Vercel Functions (Web `Request`/`Response`) in `api/`
- [Neon](https://neon.tech) serverless Postgres over HTTP (`@neondatabase/serverless`, the only dependency)

The app creates its own tables on the first request (`lib/db.js`), in a `mentor_hours` schema so it can share a database. `schema.sql` holds the same SQL for reading.

**Upgrading a database made before December 2026:** run the one `alter table` line at the end of `schema.sql` (it adds `slots.place`). Until then everything works except saving a place; the manage view says so.

## Run your own

1. Fork, then import the repo on Vercel.
2. Add Neon from the Vercel Marketplace (Storage tab). It sets `DATABASE_URL`.
3. Deploy. Open `/`, create a board.

Locally: `npm install`, `vercel env pull`, `vercel dev`. Tests: `npm test` (pure rules, no database needed).

## Files

| Path | What |
|---|---|
| `lib/core.js` | Validation, Nairobi time, overlap rule, places, demo slots |
| `lib/page.js` | The board's title and share preview for a page |
| `api/page.js` | Serves `/b/` and `/m/` pages with that title |
| `lib/db.js` | Neon client, idempotent migration, Postgres rate limit |
| `api/boards.js` | Create a board, read a board (manage key shows bookings) |
| `api/slots.js` | Open and remove slots (manage key) |
| `api/bookings.js` | Book and cancel |
| `public/cal.js` | The `.ics` file and the Google Calendar link |
| `public/` | The page |

MIT licence. Built by [Timothy Mwangi](https://timmwangi.com).
