# Journeys

Source of truth in code: `src/journey/rules.ts` (tested in `tests/unit/journey.spec.ts`). Keep this page in sync.

## Main flow (architecture flowchart)

```
Screensaver → Intro (bell) → Find booking → Booking details → Billing → About you (+ signature) → Green option
                            → Total payment overview ─┬─ money due ──→ Payment ─→ Room key
                                └─ nothing due ─────────────→ Room key
Room key → Need another room key? ─┬─ "One card is enough" ─────────────────────────→ Your key is ready (End)
                                   └─ "I need another key" → Room key ("You know the drill by now") → Your keys are ready (End)
```

## When can the guest move on?

| From | Goes to | Condition |
|---|---|---|
| Screensaver | Intro | Tap anywhere |
| Intro | Find booking | Tap anywhere (bell rings once first) |
| Find booking | Booking details | Exactly one booking found, or one picked from several |
| Booking details | Billing | "Continue check-in" |
| Billing | About you | Name, valid email, "The invoice is for" chosen, billing address (country, postal code, city, street, number); company name when "A company". VAT is optional |
| About you | Green option | Nationality, a real date of birth (not in the future) and a signature ("Confirm & submit") |
| Green option | Payment overview | Answered yes or no |
| Payment overview | Payment | Amount due > €0 |
| Payment overview | Room key | Amount due = €0 |
| Payment | Room key | Payment approved |
| Room key | Need another room key? | First key card encoded |
| Room key (second round) | End | Second key card encoded (at most 2 cards; no second question) |
| Need another room key? | Room key | "I need another key" (title: "You know the drill by now") |
| Need another room key? | End | "One card is enough" |
| End | Intro (bell) | "Finalize check-in" (session wiped, language back to English) |
| End | Screensaver | The "Still with us?" countdown after 60 s |

**End ("Your key is ready")**: the paw pushes the card up and holds it 1.5 s, then drops away; the title rises out,
the card glides to the top and "Your stay, in your pocket" with the QR box and "Finalize check-in" come in.
Two cards → "Your keys are ready".

**Amount due** = room total + city tax − already paid. Later: + extras (breakfast), − credits (green option).

## Find booking outcomes

| Input | Result |
|---|---|
| Empty | Field error: "Please enter your last name." |
| No match | Field error: "We couldn't find a booking with that name." |
| One match | → Booking details |
| Several | List to pick from (design pending) |

## Data collection (Billing, About you, signature)

- The guest's name comes from the booking. Tapping the name field asks "Change guest's name?"; "Change name"
  splits it into First name / Last name (pre-filled, cursor in First name). This can't be switched back.
- "The invoice is for": **Myself** → billing address. **A company** → company name + VAT (optional) + billing address.
- Continue checks everything at once: each missing field shows its error and the screen scrolls to the first one.
  Errors disappear as soon as the field is fixed.
- Country and Nationality: dropdown you can type in; names in the kiosk language (from the browser).
- Date of birth: typed into DD / MM / YYYY, hopping to the next part automatically.
- "Continue to signature" opens the signature sheet over About you. "Confirm & submit" with an empty pad shows
  "Please sign here first". Closing the sheet keeps the signature.
- Choosing another booking ("Not my booking") starts the details from scratch.

## Back and close

| On | Back | Close (✕) |
|---|---|---|
| Screensaver, Intro | — | — |
| Find booking, Billing, About you, Green option, Payment overview | Previous screen (details stay filled in) | Back to the bell screen (session wiped, English) |
| Booking details | Back arrow: Find booking; "Not my booking" also clears the booking | Bell screen |
| Payment | Only before paying, not while processing | Bell screen |
| Room key, Need another room key?, End | No | Bell screen |

## Interruptions

| Event | Result |
|---|---|
| 60 s without touch during a check-in or on End (not while hardware busy) | "Still with us?" with a flip-card countdown 15 → 0; any touch dismisses it |
| One second after 0 | Session wiped, back to the screensaver in English |
| 60 s without touch on the bell screen | Quietly back to the screensaver (no warning; nothing started yet) |
| Screensaver | No idle timer |
| Payment declined / cancelled | Stays on Payment with the message under the terminal; tapping the terminal again retries |
| Key encoding fails | Stays on Room key with message and "Try again" |

## Open questions (for Mark)

- Find booking: last name only, or also booking reference / email / QR?
- Several bookings with the same name: how should the guest choose?
- Early arrival (Walker): allowed, blocked, or early check-in for a fee?
- Data collection: signature for the main guest only, or per guest? Minimum age for the main guest?
- "Changing your name means you'll need to enter all registration related details again": should anything be cleared
  when the name changes? (Now: nothing is cleared, the two fields start with the booked name, as in Figma 9767:4750.)
- Nationality shows country names ("Netherlands"), not "Dutch": fine, or a separate nationality list?
- Green option: what does the guest get? Does it change the amount due?
- Breakfast: can it be added at the kiosk? Where in the flow?
- Payment failures: how many retries before sending the guest to staff?
- Key cards: how many per booking?
