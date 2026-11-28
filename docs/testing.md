# Lantern Isle: testing guide

How to run the game, jump to any point in the story, and what to check at each point.

## Setup

```bash
npm install        # once, and again whenever package.json changes (fonts etc.)
npx vite           # then open the address it prints (usually http://localhost:5173)
```

Open the browser console (**F12 → Console**) for the commands below.
**After typing in the console, click the game once**, or the keyboard stays in DevTools.

## Controls

| Key | Does |
|---|---|
| ← → or A D | walk |
| Shift | hurry |
| Space | jump |
| **I** | interact: doors, people, the kiosk, the counter, gates, the bed, the lantern |
| **E** | open / close the bag (inventory) |
| 1–9 or mouse wheel | hold the item in that hotbar slot (same number again: put it away) |
| F | use what he's holding |
| Enter / ← | next / previous line in a dialogue |
| Esc | close a dialogue, window, newspaper or notebook |

## Test money

`TEST_MONEY` at the top of `src/city.js` (now **9999**) tops the wallet up on every load, existing saves included.
**Set it to `0` before release**; then he starts with ₡40 and money works normally.

## Jump anywhere

```js
jump("saltgate")                  // go to that point; keeps your bag, hotbar and money (adds what the point needs)
jump("saltgate", { fresh: true }) // that point's own default bag instead
jump()                            // prints the list
```

| `jump("…")` | Where you land | Check |
|---|---|---|
| `title` | The title card, brand-new game | the whole opening from the start |
| `opening` | The opening cards, then the station | title, cold open, Lantern Isle, the assignment; ← goes back a card |
| `station` | Central Station concourse, 06:52, ₡40, no ticket | board, counter queue, ticket, kiosk, bench, officer |
| `rich` | The concourse with ₡500 | buy lots, stacking, the bag, a full hotbar |
| `gates` | Gate hall, 07:09, Saltgate ticket | Gate 2 closed, then boarding from 07:10 |
| `wronggate` | Gate hall, 07:16, Gates 1 and 2 boarding | queue at Gate 1: scolded and thrown out |
| `train` | On the train | the ride lines after ~9 s, arrival in Saltgate |
| `saltgate` | Saltgate station, 19:41, rain | the old woman's note, the umbrella, getting wet |
| `street` | Saltgate street, with the note | sneaking past the officer into the alley |
| `alley` | The alley | Ines (silhouette), keys and notebook |
| `inn` | The Low Tide, after the alley | paying for a room, the innkeeper's shop |
| `dawn` | Room 3 at 05:40 | down, out, the pier opens |
| `crossing` | The crossing cards (P2 to P4) | then the dark lighthouse |
| `lighthouse` | The lighthouse in the dark | light the lantern (I) |
| `ch1-1` … `ch1-6` | Chapter 1, puzzle 1 to 6 (lantern lit) | each terminal puzzle |
| `ch1-done` | Chapter 1 finished | Mabel's "safe for tonight" state |
| `cityday` | Elias's flat (the Chapter 0 day-in-the-city rooms) | walk the city: street, station, train, relay hall |

Other console helpers:

| Command | Does |
|---|---|
| `city.time = 7*60+9` | set the clock (here 07:09) |
| `city.money = 100` | set the wallet |
| `city.add("cigarettes", 20)` | give items (`coffee`, `newspaper`, `umbrella`, `torch`, `note`, `keys`, `notebook`, `lantern`, `ticket`) |
| `goRoom("gates")` | walk through to a room without changing the save's story point |
| `playOpening()` | restart the journey with a fresh wallet |
| `resetProgress()` | wipe everything, back to the title |

## Checklists

### Opening (`title`, `opening`)
- [ ] Title → cold open on black (03:05, *LOGIN: WEATHER STATION*, *as if someone switched it off*) → Lantern Isle → the assignment (*Central Station, train to Saltgate*) → *06:50 … Central Station*. No city / workers cards (those open Story 2 now).
- [ ] You land in the concourse: objective top left, clock and ₡ top right, the hotbar at the bottom.

### Central Station (`station`, `rich`)
- [ ] The clock runs (1 game minute ≈ 1.5 s) and stops while a dialogue or window is open.
- [ ] **Departures** (I): the full board; rows go ON TIME → BOARDING → DEPARTED.
- [ ] **Tickets**: walk toward it and stop behind the line: he joins at the back; pushing → does nothing; the prompt says *Queue* until he's at the front.
- [ ] At the front, I: the ticket window. Buy Saltgate: ₡40 → ₡18; the objective changes to the 07:20, Gate 2.
- [ ] **Kiosk**: items you can't afford are greyed out.
- [ ] **Bench**: +5 minutes.
- [ ] **Officer**: walking past, he stops you: "Card… Destination?"
- [ ] Broke test: `city.money = 5`, then buy Saltgate: the clerk charges the department.

### Gates and the train (`gates`, `wronggate`, `train`)
- [ ] Before 07:10, I at Gate 2: *"Gate 2 is closed. Next boarding 07:10…"*
- [ ] The big screen shows the departures.
- [ ] Wrong gate: *"Your ticket says Saltgate. Can you read a board?"*, thrown out of the line.
- [ ] No ticket: *"No ticket, no gate…"*
- [ ] Right gate: *"Ticket… Platform 2. Go."*, he steps into the gate → the train.
- [ ] On the train: it sways; after ~9 s, three ride lines, then Saltgate.

### Saltgate (`saltgate`, `street`, `alley`, `inn`, `dawn`)
- [ ] Rain over the outdoor rooms, darker at night.
- [ ] Walk right on the platform: the old woman, *"You dropped this."*, the note goes into the bag; F rereads it.
- [ ] Umbrella: select it, F: open; switch to another item: the umbrella stays up in his other hand.
- [ ] Without the umbrella up, he gets wet; at the inn: *"You're soaked through. Towel's extra."*
- [ ] Street: go into the alley (I) while the officer faces you: *"You. Card… Off the street by nine."*, sent back. Try again when his back is turned.
- [ ] Alley: Ines steps out of the dark as a **black silhouette**, with the silhouette face in the dialogue. She's cut off mid-sentence; at the end she fades away; you get the **keys** and the **notebook**.
- [ ] Notebook (F): handwritten pages, the last page torn out.
- [ ] Inn: *"Rooms are for guests."* before paying; pay ₡6 (or "department business"); after that, the innkeeper sells items.
- [ ] Room 3: sleep before meeting Ines → *"Not yet."*; after → fade, 05:40, *"Her train left ten minutes ago."*
- [ ] Pier before dawn: chained off. After sleeping: the crossing cards.

### The island (`crossing`, `lighthouse`, `ch1-…`)
- [ ] Crossing cards P2 to P4, then the lighthouse in the dark: *"I light the lantern"*.
- [ ] Arriving in the dark lighthouse, the lantern is already in his hand (on the hotbar; with a full bar it takes slot 1 and that item goes to the bag).
- [ ] I without the lantern in hand: *"He needs the lantern in his hand. (E: bag)"*
- [ ] The lantern is an ordinary item: select it to hold it; select something else (or nothing) and it's put away.
- [ ] Each Chapter 1 puzzle opens at the right step and the terminal works (needs `public/state.bin.zst` and the v86 files).

### Inventory and hotbar (anywhere; `rich` is easiest)
- [ ] 9 slots; 1–9 and the wheel select; the item's name shows above the bar for ~2 s.
- [ ] Stacking: two packets → *Cigarettes ×10* in one slot.
- [ ] Bar full: a new item goes to the bag with *"… → bag (E)"*.
- [ ] Bag (E): the grid of everything; arrows choose; 1–9 put it on that slot; Enter (or I) holds it; E or Esc closes.
- [ ] Held items: coffee, phone, newspaper, ticket, notebook on the bent arm; cigarette and closed umbrella on the straight arm.
- [ ] Cigarette: F → in his mouth, lit, smoke; F → back in his hand; burns out after ~60 s.
- [ ] Stop smoking: a lit one **in his hand**, then switch item / put it away → *"He drops it and grinds it out…"*. One **in his mouth** stays while he uses other items (F with the cigarettes selected takes it out).
- [ ] Coffee: three sips, then gone. Phone: time, balance, the travel order.
- [ ] Newspaper (F): two pages, ← → to turn, Esc to fold.
- [ ] Officer check while smoking / with the umbrella up indoors: *"Put that out."* / *"Close that."*
- [ ] Torch (₡15, kiosk or innkeeper): F on / off; the beam follows his facing, shows in the dark (try `jump("alley")` with `city.add("torch")`); putting it away switches it off.

### Saving
- [ ] Reload in the middle of any section: same room, clock, money, bag and hotbar.

## Known gaps

- Placeholder (grey) rooms: only the bus (Story 2).
- Only Chapter 1's puzzles are wired in; later chapters are in `docs/story.md` but not built yet.
- Jump frames don't hold items yet (the item floats at his chest for half a second).
