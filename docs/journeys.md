# Journeys

Source of truth in code: `src/journey/rules.ts` (tested in `tests/unit/journey.spec.ts`). Keep this page in sync.

## Main flow (architecture flowchart)

```
Intro → Find booking → Booking details → Data collection → Green option
      → Total payment overview ─┬─ money due ──→ Payment ─→ Room key → End screen
                                └─ nothing due ─────────────→ Room key
```

## When can the guest move on?

| From | Goes to | Condition |
|---|---|---|
| Intro | Find booking | Tap anywhere (bell rings once first) |
| Find booking | Booking details | Exactly one booking found, or one picked from several |
| Booking details | Data collection | "Continue check-in" |
| Data collection | Green option | Always (validation rules in Phase 3) |
| Green option | Payment overview | Answered yes or no |
| Payment overview | Payment | Amount due > €0 |
| Payment overview | Room key | Amount due = €0 |
| Payment | Room key | Payment approved |
| Room key | End | Key card(s) encoded |
| End | Intro | After 10 s or "Done" (session wiped, language back to English) |

**Amount due** = room total + city tax − already paid. Later: + extras (breakfast), − credits (green option).

## Find booking outcomes

| Input | Result |
|---|---|
| Empty | Field error: "Please enter your last name." |
| No match | Field error: "We couldn't find a booking with that name." |
| One match | → Booking details |
| Several | List to pick from (design pending) |

## Back and close

| On | Back | Close (✕) |
|---|---|---|
| Intro, End | — | — |
| Find booking, Data collection, Green option, Payment overview | Previous screen | Restart |
| Booking details | "Not my booking" (clears booking) | Restart |
| Payment | Only before paying, not while processing | Restart |
| Room key | No | Restart |

## Interruptions

| Event | Result |
|---|---|
| 60 s without touch (not on Intro/End, not while hardware busy) | "Are you still there?" with countdown |
| 15 s more | Session wiped, back to Intro in English |
| Payment declined / cancelled | Stays on Payment with message and "Try again" |
| Key encoding fails | Stays on Room key with message and "Try again" |

## Open questions (for Mark)

- Find booking: last name only, or also booking reference / email / QR?
- Several bookings with the same name: how should the guest choose?
- Early arrival (Walker): allowed, blocked, or early check-in for a fee?
- Data collection: business vs private, required fields, signature per guest?
- Green option: what does the guest get? Does it change the amount due?
- Breakfast: can it be added at the kiosk? Where in the flow?
- Payment failures: how many retries before sending the guest to staff?
- Key cards: how many per booking?
