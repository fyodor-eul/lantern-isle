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
| `inn` | The Low Tide on arrival | the register, the Ministry call, the innkeeper's shop |
| `night` | Room 3 at 03:04, just woken | the window: the light on the far cliff at 03:05 |
| `back` | The Low Tide after the alley | the "None." message, the small talk |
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

### Saltgate (`saltgate`, `street`, `inn`, `alley`, `back`, `night`, `dawn`)
- [ ] Rain over the outdoor rooms, darker at night.
- [ ] Walk right on the platform: the old woman, *"You dropped this."*, the note goes into the bag; F rereads it.
- [ ] Umbrella: select it, F: open; switch to another item: the umbrella stays up in his other hand.
- [ ] Without the umbrella up, he gets wet; at the inn: *"You're soaked through. Towel's extra."*
- [ ] Street: go into the alley (I) while the officer faces you: *"You. Card… Off the street by nine."*, sent back. Try again when his back is turned.
- [ ] Alley: Ines steps out of the dark as a **black silhouette**, with the silhouette face in the dialogue. She's cut off mid-sentence; at the end she fades away; you get the **keys** and the **notebook**.
- [ ] Notebook (F): handwritten pages, the last page torn out.
- [ ] Inn: *"Rooms are for guests."* before paying; pay ₡6 (or "department business"); after that, the innkeeper sells items.
- [ ] Room 3: sleep before meeting Ines → *"Not yet."*; after → fade, 05:40, *"Her train left ten minutes ago."*
- [ ] Innkeeper: card scanned (GUEST LOGGED line), signs the book. Without credit: CHARGED: DEPT 7-L.
- [ ] Alley blocked until he has a room ("still carrying his bag").
- [ ] The suitcase: in his free hand from the station to the inn; behind him (far hand) while he holds an item; gone after registering; back in his hand at 05:40; gone on the island. Opening the umbrella while holding something else *and* the bag folds it ("Two hands, three things.").
- [ ] Officer card checks (concourse, city): he holds up his card, a red line sweeps it from the officer's scanner, the scanner blinks green, then "Card.". He can't walk during the scan.
- [ ] Travellers (concourse, gate hall, train): about two in three workers carry a suitcase or a holdall: in hand while walking or side-on, on the floor by their feet in a 3/4 view. Officers and Saltgate locals carry none.
- [ ] Right after registering: the Ministry call ("…you report it. Tonight.").
- [ ] Back from the alley: the message, only answer "None."; Esc → asks again next time he enters the inn or Room 3.
- [ ] Old man and dock worker: one line before the alley; after it, three lines the first time, one line after.
- [ ] Bed → wakes 03:04 → window shows the island and the light blinks once → bed → 05:40.
- [ ] At 05:40 Room 3 switches to its daylight painting; the window gives the morning line; the suitcase is back in his hand (also at the window, with his back turned).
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

## On a phone (portrait)

1. `npx vite --host`, then open the "Network" address on the phone (same Wi-Fi), held upright.
2. The picture sits on top; under it: the objective and notes, the 9 hotbar slots, and the buttons
   (◀ ▶ hold to walk · I · E · ✕ = Esc · jump). Hotbar: tap = hold it, double-tap = use it (F), tap what he is holding = put it away.
3. Tap the story cards, the dialogue box, the newspaper and the notebook to go on.
4. Lists (ticket counter, kiosk, bag, phone): tap a row to choose it, then its gold button: Buy ₡n, Send, Hold.
   In the bag, tap an item and then a slot in the top row to put it on that hotbar slot (they swap).
5. Mabel's terminal fills the screen above the keyboard, with a key row: Tab ^C ↑ ↓ ← → | / - ~ Close.
6. `?term` on the address skips the story and gives a button that opens the terminal (VM test).
7. `?jump=name` on the address does `jump("name")` (phones have no console), e.g. `?jump=ch1-1`. Add `&fresh` for that point's own bag: `?jump=title&fresh` starts a brand-new game.
8. Held sideways, a phone shows "Turn your phone upright."

- [ ] Walking, jumping, interacting, hotbar, bag, shop all work by touch.
- [ ] Terminal: keyboard comes up, key row sits just above it, `ls -l` output fits the width.

## Tasks and notes (the side panel)

- His phone and his field notes are **not items** any more: they are the side panel, always open.
  Laptop: docked on the right. Phone: under the picture, below the objective line.
- Tabs: **Tasks** (Brightline work orders; the current one is shown, click a done one for its details) and **Notes**
  (his field notes by thread; new entries have a red dot). **Tab** switches tabs on a keyboard.
- Laptop: the ticket counter, a kiosk, the departures board and a phone message open as a third tab (Tickets / Kiosk /
  Board / Message) in the side panel. Clicking Tasks or Notes, or Esc, closes it.
- Finding something new shows **"Noted."**. Both lists are worked out from where the story is (`src/records.js`).

- [ ] Every "Noted." matches a new line in Notes.
- [ ] Tasks tick over: ticket → train → lodging → standing order (reported after "None.") → crossing → relay.

## Laptop layout (docked like VS Code)

- The game is the "editor". **Right:** the side panel (Tasks | Notes | a shop). **Bottom:** INVENTORY, plus TERMINAL while
  Mabel's terminal is open. Both are always open; the game picture always fits inside what's left and keeps running.
- **Resize** by dragging the border between the game and a panel (it lights up gold); double-click a border for the default
  size. Sizes are remembered.
- **Inventory:** click an item, then a slot to put it there (they swap), or **Hold**. **E** gives it the keyboard
  (gold outline: arrows, 1–9, Enter); **Esc** or E gives the keyboard back to the game.
- **Terminal:** sitting at Mabel's desk opens the TERMINAL tab, full width, sized to the panel; Tab completes; Esc closes it
  and the panel goes back to INVENTORY.

- [ ] Walk with everything open; buy at the kiosk from the side panel; the counter shows as "Tickets".
- [ ] Bag: click item → click slot → it moves; Hold puts it in his hand.

## The drill (training, before the letter)

- `jump("training")`: from the start. `jump("drill")`: at the console (torch in hand, tag read). `jump("letter")`: the end.
- Flow: supervisor (walk in) → equipment locker (torch) → rack 7 (hold the torch, switch it on, [I]) → practice console.
- The Report tab in the side panel (opens with the terminal): 21 lines, four parts. Answers: your folder (pwd), the number of names ls shows (9), R-14, .spare, [mkdir archive], hale, [cp relay.log archive/], your user name (whoami), [cp -p relay.log archive/relay.kept], [sudo cp -a relay.log archive/relay.full, or without sudo: su -c 'cp -a relay.log archive/relay.full', password relay7], [mv roster.txt roster.old], [rm junk.tmp], 04:00, no carrier, 4, 03:05, 7731, K-519, [sed -i 's/OLD-7/HALL-7/g' config.txt], VOSS, [nano notice.txt: 23:00 → 22:00]. Lines in [ ] are actions: they tick themselves. The supervisor speaks after parts 1–3. Skip ahead: city.flags.tr_step = 16
- Each answer ticks the Tasks entry; R-14 and 03:05 go into Notes. Then the supervisor → the letter (P1) → the station at 06:52.

- [ ] A wrong answer prints a hint; `drill` repeats the question.
- [ ] The torch is gone after the drill; the station starts with an empty bag.

## Tasks: steps and status

- Each task opens to show its steps (click its title to open / close; open tasks start open, finished ones closed).
- Dots: **green** done, **yellow** pending; the current step glows yellow. The count (e.g. 4/8) is on the right.
- The drill's question is pinned on top of the terminal (`clear` can't remove it); it changes as soon as an answer is accepted.


## The practice machine's RHEL tools and island hosts

Automated: `sh vm/test/run.sh` (Linux, as root; see docs/vm.md). In the game, after building the image with
`installSim()` (docs/vm.md), in the terminal:
- `systemctl status mabel` (running), `journalctl -u mabel`, `sudo systemctl restart mabel`
- `sudo dnf install httpd`, `sudo systemctl enable --now httpd`, `curl localhost`
- `echo hi > ~/p.html; sudo mv ~/p.html /var/www/html/; curl localhost/p.html` (404: wrong label), `ls -Z /var/www/html`, `sudo restorecon -v /var/www/html/p.html`, curl again
- `nmcli con show island`, `ssh keeper@weather` (then `hostname`, `systemctl status sshd`, `exit`)
- `free -m`: memory left with the hosts running
