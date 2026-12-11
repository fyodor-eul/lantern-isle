# Lantern Isle: Full Story Script

> The working plan (phases, and decisions not yet written into the chapters below) is in [plan.md](plan.md).

A dark, quiet story in two parts, set in a country where everything is watched. Every puzzle is solved in a real Linux shell, mostly on **Mabel**, the old server in Lantern Isle's lighthouse, and every solved puzzle moves the story forward.

- **Story 1: The Assignment.** Elias is sent to Lantern Isle to find whoever is tampering with Mabel. He finds him. The player believes they've done the right thing.
- **Story 2: The Reveal.** Back in the city, the player learns what they really did, and who they really work for. (Outline only for now.)

**How to read this document**

- Each scene has a **Setting** (what the player sees and hears), a **Summary** (what happens and why it matters) and the **Script** (all dialogue, narration and puzzle text).
- *Italic lines* are narration. **Name:** lines are spoken dialogue. Lines marked **Note** are written on paper (Ines's notes and letters).
- **Puzzle** blocks show the in-game task and the line that plays when it's solved. The answers and checks are listed in the puzzle tables at the end of each chapter.

---


> **Puzzle rule (phones):** on a phone held upright the terminal is about **50 columns** wide. Write puzzle files and command output to fit: short log lines, short file names, no wide tables. Anything wider wraps and gets hard to read.


## Trackers: work orders and field notes (decided, to build with the island chapters)

Two records, kept apart on purpose:

- **Work orders (his phone).** What the Ministry tells him to do, and what he reports back. Official. The Tasks tab in the side panel: current orders open, finished ones folded, each with its steps (e.g. *Investigate report 7-L/0312, Lantern Isle: identify the person responsible*). In Story 2 the player looks back at a list of orders they followed without asking.
- **Field notes (Elias's own notebook).** What he actually notices. Private. A small grey Brightline-issue pocket notebook, *FIELD NOTES · 7-L/0312* on the cover, squared paper, small neat block handwriting (clearly not Ines's). He owns it from the start.
  - Entries appear by themselves when he finds something, with a small "Noted." on screen. One or two factual lines in his voice; facts, never answers.
  - Grouped by thread (03:05, the passenger lists, Rowan, Mabel's old core); later a page of people he has met.
  - The opening already fills the first page: the ticket to Saltgate, Ines in the alley ("The island isn't—"), the light on the far cliff at 03:05. The alley entry is the one he denied on the phone ("Any contact to report? None.").
- **Ines's notebook** stays hers: he carries it and reads it, but never writes in it.

## Contents

1. [Premise](#premise)
2. [Tone](#tone)
3. [Characters](#characters)
4. [Generating the characters (PixelLab prompts)](#generating-the-characters-pixellab-prompts)
5. [Locations](#locations)
6. [Location art (loading screens and story cards)](#location-art-loading-screens-and-story-cards)
7. **Story 1: The Assignment**
   - [Opening](#opening) (title, cold open, Lantern Isle, Day Shift at Relay Hall 7, the assignment; then the playable journey: Central Station to Saltgate)
   - [Prologue: The Crossing](#prologue-the-crossing)
   - [Chapter 1: The Lighthouse](#chapter-1-the-lighthouse)
   - [Chapter 2: The Bakery](#chapter-2-the-bakery)
   - [Chapter 3: The Post Office](#chapter-3-the-post-office)
   - [Chapter 4: The Ferry Office](#chapter-4-the-ferry-office)
   - [Chapter 5: The Archive](#chapter-5-the-archive)
   - [Chapter 6: The Weather Station](#chapter-6-the-weather-station)
   - [Finale: The Report](#finale-the-report)
   - [Epilogue: Day 2,240](#epilogue-day-2240)
8. **Story 2: The Reveal** (outline and draft scenes)
   - [Story 2 outline](#story-2-the-reveal)
   - [Story 2 opening: The City](#story-2-opening-the-city) (the world, the workers, and the playable day: [Chapter 0](#chapter-0-day-2191))
   - [Draft scenes carried over](#story-2-draft-scenes-carried-over)
9. [The clue trail: two readings](#the-clue-trail-two-readings)
10. [What really happened](#what-really-happened)
11. [The open questions](#the-open-questions)
12. [Cut scenes](#cut-scenes)

---

## Premise

### The world

The country is ruled by **Brightline**, the government. It came to power promising light, order and safety after the dark years, and it delivered all three. It runs power, work, travel, food, and **the Grid**, the network every person and machine is wired into. Every door logs who opened it. Every purchase, every letter, every step is recorded somewhere. Brightline's slogan is on every screen: ***"Always on."***

Brightline says it governs **by consent**. In practice, consent is arranged: every order comes with a form for someone local to sign, so it's on record that they agreed.

Everywhere is a **Brightline department**, and everyone with a job is Brightline staff, in the same coat. Huge many-armed machines crawl over the city's towers, keeping the Grid growing. Nobody looks up at them anymore.

**Lantern Isle** is a small department at the very edge of the Grid. A sea cable joins it to the mainland, and everything on the island passes through one machine in the lighthouse: **Mabel**, the island's relay. Bakery orders, mail, the ferry schedule, the town clock: Mabel carries it all, and Brightline reads it all. Every night at 3:05, a listening post at the old weather station copies the island's traffic to the Ministry, with a short list of names to watch.

### Story 1: The Assignment

**Elias** is a relay technician in the city, Day 2,191 of the same day. He fixes faults. He doesn't read what passes through. He knows exactly what Brightline is, what the copies are for, and what happens to the names on the lists. He has no choice, and he doesn't try to do anything about it. He never says any of this. The player doesn't know.

On Lantern Isle, the keeper, **Ines**, has filed an anomaly report: someone is tampering with Mabel at 3:05. Then she transfers to another department, as staff do. A young new keeper, **Tobias**, arrives to replace her, and the Ministry sends Elias to find the person responsible.

He finds him. The evidence is real: logins at 3:05, an edited letter, hand-edited ferry logs, a hidden account, a program called `fogd` jamming Mabel. It's **Rowan**, the friendly young man from the post office. Elias repairs the weather station and sends his report. At dawn the officers come. Rowan runs into the forest, chased by the machines, and is caught. He never comes back. Elias gets a commendation and goes home to the same day.

The player believes they've done the right thing.

### Story 2: The Reveal (outline)

Back in the city, the days repeat. Then Ines disappears: her records erased, her new department with no record of her. Elias starts reading what passes through. The player learns what the listening post was copying, who was on the list, what Rowan's "sabotage" was really doing (keeping his neighbours off the list, and off the ferry), and that Elias knew all along. Story 2 returns to Lantern Isle. See [Story 2 outline](#story-2-the-reveal).

---

## Tone

- **Dystopian, quiet, and human.** Everything is watched. Night, rain, lantern light, the hum of old machines, screens that never turn off. Not horror: a low, constant dread.
- **The player is the instrument.** Story 1 is played straight: an investigation, clues, a culprit, a job well done. Nothing tells the player they're on the wrong side. Every clue is fair, and every clue reads differently the second time.
- **Elias knows, and never says.** He doesn't lie to the player; he just never explains. His silences, his kindness to people he's about to report, and the things he doesn't ask are the only hints. In Story 2, they all make sense.
- **Kind people, small island.** The villagers are warm and careful. Their warmth is what Story 1 quietly takes away from them.
- **Mostly calm, a few hard moments.** Puzzles have no timers and no failure states. The exceptions are a few **live incidents** and **Rowan's run through the forest**, which the player can't win. No game-over screens.
- **Linux is the magic.** Every clue is found with a real command. In Story 1, the player's skill is what catches Rowan.

---

## Characters

### Elias
**Name:** Elias. Nobody learns a surname.

**Role:** Player character of Story 1. A Brightline relay technician from the city (Relay Hall 7), sent to Lantern Isle to investigate Ines's anomaly report and find the person responsible. He is **not** the keeper; he works from Mabel's console beside the new keeper, Tobias.

**Appearance:** Tall and thin. Messy black hair with an untidy fringe. The **Brightline uniform**: a long black coat worn open over a white shirt and black tie, a white armband, the hood bunched at his neck. Kept neat but well-worn. Black boots. Hands in his coat pockets. On the island he carries a small oil lantern in his front hand. (Original brown-coat sprites: `public/sprites/original/`.)

**Personality:** Quiet, patient, observant and kind. Very good at his job. He listens more than he talks.

**What he knows:** everything. What Brightline is, what the 3:05 copies are for, what happens to people who are reported. He has no choice and doesn't fight it. He never says so, in Story 1 or to the player. It shows only in small ways: he is gentle with people he's about to report, he never asks what happens to them, and he never looks at what passes through.

**Speech:** Short, warm sentences. Dry, gentle humour. Answers questions about himself kindly and vaguely.

**History with Ines:** they trained together, years ago. He knows her handwriting. In Story 1 it's one quiet line; in Story 2 it's why her disappearance breaks him.

**Arc (Story 1):** Arrives, investigates, finds Rowan, reports him, goes home. Does his job well. Says nothing.

**PixelLab prompt** (settings and animations: [Generating the characters](#generating-the-characters-pixellab-prompts)):
> tall thin man, small head, long legs, messy black hair, hood bunched at the neck, long dark tattered coat to the calves, black boots, dark muted cyber-noir palette, teal rim light

### Tobias, the new keeper
**Role:** The new keeper of the lighthouse, freshly transferred to replace Ines. Lives in the lighthouse; shares the console room with Elias for the whole investigation.

**Appearance:** Early twenties, thin, slightly hunched. Neat short brown hair, a nervous face. The same Brightline uniform, brand new and a size too big, armband carefully straight. Carries the keeper's lantern.

**Personality:** By-the-book on paper, quietly afraid underneath. Reads the regulations at night. Eager to be useful to the man from the Ministry, and scared of him at the same time. Likes the islanders more than he's supposed to.

**Speech:** Formal and a little too fast. "Yes, Technician." Apologises a lot.

**Arc (Story 1):** Helps Elias, admires him, and slowly realises what the investigation will do to Rowan, who was kind to him from his first day. In the finale he asks Elias one question: "What happens to him now?" Elias doesn't answer. Tobias is the island's keeper in Story 2.

**PixelLab prompt:**
> very small head, head is one-eighth of total body height, young adult man in his early twenties, thin, slightly hunched, realistic adult proportions, long legs, neat short brown hair, nervous expression, brand new long black coat a size too big worn open over a white shirt and black tie, white armband, black shoes, holding a small oil lantern, dark muted palette, low light, moody, subtle rim light, pixel art

### Mabel
**Role:** The island's old server, in the console room on the lighthouse's ground floor, beside the keeper's desk.

**Appearance:** A tall, dark server rack, warm to the touch, with blinking green LEDs and one amber light. A bundle of old cables runs from her top, along the ceiling, and down into the desk's monitors. The keeper works on her through the console at that desk: three CRTs, a tower and a modem.

**Personality:** She doesn't speak, but the game describes her like a living thing: humming, sighing, "waking up" when things are fixed. Her LEDs react to the story.

**Secret:** Under Brightline's relay software she is the island's original machine, older than the Grid, able to run everything with the sea cable cut. And even after it's cut, she makes one connection a night, at 3:05, to an address that isn't on the island or on the Grid. Nobody ever finds out where.

**Arc:** Starts slow, overloaded and "broken". Ends healthy and free, and still keeping one secret.

**PixelLab prompt** (use **Object Creator**, not Character Creator; size about 40 × 76):
> tall dark server rack cabinet, front view, rows of black rack-mounted servers with vents and small handles, blinking green status LEDs and one amber light, old cables coming out of the top, worn metal, small paper label, dark muted palette, low light, moody, subtle rim light, pixel art

### Ines
**Role:** The previous keeper of Lantern Isle, and a Brightline technician like Elias (they trained together). In Story 1 she has been **transferred to Department 4-C**, after filing an anomaly report about 3:05 tampering. On her last night, waiting in Saltgate for the first train out, she meets Elias secretly in the alley (always a silhouette) and gives him the lighthouse keys and her notebook. After that she is present only through her handover note, her logbook and her journal.

**Appearance:** A young woman in her late twenties. On duty she wears the **Brightline uniform**, the same as the keeper's: a long black coat worn open over a white shirt and black tie, and a white armband. Underneath, and in the old photo on the cork board, she dresses like someone from an older Britain. Long copper-orange hair pinned up in a loose, messy bun, with strands always escaping. Freckles. Round wire-rimmed spectacles. A cream high-collared blouse with a small brooch, a knitted Fair Isle cardigan with too many pockets, a long brown tweed skirt, lace-up brogues, and a wool scarf against the sea wind. Ink-stained fingers from writing everything by hand. She looks clever, practical and a little out of her time, rather than polished. Her orange hair is the warmest colour in the game, the same colour as the lantern's light.

In the present day she's seen only in a photo on the cork board above the desk: laughing at whoever took the picture, spectacles askew, her bun coming loose in the wind. A small hint at a warmer past.

**Personality:** Sharp, careful and dry-humoured. A bit of a puzzle-maker herself: she hides things for "the next keeper" in ways only a curious person would find.

**Speech (in writing):** Neat handwriting. Short sentences. Practical advice with a wink.

**Secret:** She did her job. She reported the 3:05 activity, as procedure says, before she understood what it was. She had also found Mabel's old core, and noticed the ferry passenger lists didn't add up. She wrote some of that down, carefully. Then she was transferred.

**Arc:** Story 1: an absent colleague, sensible and a step ahead; her report is why Elias is here. Story 2: she **disappears**: her new department has no record of her. That is what finally moves Elias.

**PixelLab prompt** (settings and animations: [Generating the characters](#generating-the-characters-pixellab-prompts)):
> young woman in her late twenties, realistic adult proportions, small head relative to body, old-fashioned British style, long copper-orange hair pinned up in a loose messy bun with escaping strands, freckles, round wire-rimmed spectacles, cream high-collared blouse with a small brooch, knitted Fair Isle cardigan, long brown tweed skirt, brown leather lace-up brogues, a wool scarf, ink-stained fingers, clever calm expression, standing still, dark muted palette, low light, moody, soft warm rim light, pixel art

### Mayor Doyle
**Role:** Mayor of Lantern Isle, which means head of the Brightline department. Signs what the Ministry sends him. Has the Upgrade Day readiness report on his desk all season.

**Appearance:** Older than his job, really: thinning grey hair with a bald crown, a short grey beard, rosy cheeks, slightly stooped. An olive tweed jacket that's seen better decades, a dark waistcoat, brown trousers. Always holding a white teacup, the tea going cold.

**Personality:** Kind, anxious, wants the best for everyone, and is too easily persuaded by whoever spoke to him last. Frightened of Brightline's inspectors, and pathetically grateful when they're polite to him.

**Speech:** Long, polite sentences that wander. "Now, now." "Well, you see..."

**Arc:** Story 1: nervous, polite, eager for the investigation to end quietly. Signs Elias's access forms, and later the arrest order, with a shaking hand.

**PixelLab prompt** (settings and animations: [Generating the characters](#generating-the-characters-pixellab-prompts)):
> average-height middle-aged man, about as tall as an average adult, realistic adult proportions, small head relative to body, long legs, a comfortable belly, rosy cheeks, thinning hair, worn tweed jacket with elbow patches, waistcoat, pen tucked behind his ear, holding a teacup, kindly anxious expression, brown trousers, dark muted palette, low light, moody, subtle rim light, pixel art

### Marta
**Role:** The island baker. The keeper's first friend.

**Appearance:** Sturdy and strong, flour up to her elbows, a red headscarf, laugh lines. The bakery is the warmest-lit building in town.

**Personality:** Warm, chatty, nosy in a loving way. Feeds everyone. Knows every bit of island gossip.

**Speech:** Fast, cheerful, lots of questions. Calls the keeper "love" by Chapter 3.

**Arc:** Welcomes him, keeps asking where he's from, and in the end decides it doesn't matter.

**PixelLab prompt** (settings and animations: [Generating the characters](#generating-the-characters-pixellab-prompts)):
> average-height sturdy middle-aged woman, realistic adult proportions, small head relative to body, long legs, strong arms, warm round face with laugh lines, red headscarf, rolled-up sleeves, flour on her forearms, long cream apron over a dark brown dress, sturdy shoes, friendly stance, dark muted palette, low light, moody, subtle rim light, pixel art

### Bram
**Role:** A grumpy old fisherman. Brings the keeper to the island. The red herring.

**Appearance:** Big and broad: as tall as the keeper, twice as wide. Weathered face, thick grey beard. A knee-length yellow oilskin, faded to a dull mustard by thirty years of salt, with the hood always up. Heavy rubber boots. A pipe he never lights.

**Personality:** Gruff, suspicious, few words, honest to the bone. Can't sleep before going out on the boat, so he checks the weather feed on Mabel at 3am.

**Speech:** Short and blunt. Calls the keeper "lighthouse".

**Arc:** Suspected by the town in Chapter 4; cleared by the keeper's careful analysis; becomes a gruff ally. The two quiet men understand each other. Bram once saw white lights under the water, years ago, and never told anyone but the keeper. On the storm night, he runs toward the danger.

**PixelLab prompt** (settings and animations: [Generating the characters](#generating-the-characters-pixellab-prompts)):
> tall big-built old man, realistic adult proportions, small head relative to body, long legs, broad shoulders, about as tall as a doorway, weathered face, thick grey beard, yellow oilskin raincoat with the hood up, coat reaching his knees, heavy rubber boots, unlit pipe in his mouth, slightly hunched, grumpy expression, dark muted palette, low light, moody, subtle rim light, pixel art

### Rowan
**Role:** The post office assistant. Friendly, eager, always helpful. **The man Elias is sent to catch.**

**Appearance:** Young, neat, short light-brown hair, a clean, fitted **slate-blue jacket** over a crisp white shirt (a cold, mainland colour nobody else on the island wears), clean shoes (the only clean shoes on the island besides the Brightline men's). Always smiling.

**Personality:** Charming, keen to please, restless. Feels trapped on the small island and dreams of a job on the mainland.

**Speech:** Enthusiastic. "Anything you need!" Says what a loyal Brightline employee should say ("Upgrade Day can't come soon enough!"), a little too brightly.

**Secret:** He is the one tampering with Mabel at 3:05, and the evidence against him is real. What it was *for* is Story 2: his program `fogd` floods the listening post with noise so the copies of his neighbours' letters never reach the Ministry; the "late" ferries were him holding the boat or editing the passenger lists so watched islanders weren't on it; the line he cut from Ines's letter was a neighbour's name. Brightline offered him a mainland permit to inform. He said yes, and did the opposite.

**Arc:** Story 1: the helpful friend, then the suspect, then the culprit. At dawn the officers come; the player **plays as Rowan** as he runs from the post office into the forest, chased by Brightline's machines, and is caught. He never comes back. Story 2: the player learns what he was protecting.

**PixelLab prompt** (settings and animations: [Generating the characters](#generating-the-characters-pixellab-prompts)):
> young slim man in his early twenties, realistic adult proportions, small head relative to body, long legs, neat short light-brown hair, bright friendly smile, tidy fitted mustard-yellow jacket over a white shirt, dark trousers, clean polished shoes, eager upright posture, dark muted palette, low light, moody, subtle rim light, pixel art

### Ferdinand
**Role:** The postmaster. Rowan's employer.

**Appearance:** Very old, thin, enormous white eyebrows, cardigan buttoned wrong.

**Personality:** Sweet, forgetful, proud of his letters, trusts Rowan completely.

**Speech:** Slow, rambling, often loses the thread. "Where was I? Ah yes, the letters."

**Arc:** Trusts Rowan completely. In Story 1 he watches the ferry take him and doesn't understand. In Story 2 his letters to his sister stop.

**PixelLab prompt** (settings and animations: [Generating the characters](#generating-the-characters-pixellab-prompts)):
> very small head, head is one-eighth of total body height, average-height very old thin man, realistic adult proportions, long legs, long neck, bald head with huge bushy white eyebrows, round spectacles, grey cardigan buttoned wrong, brown trousers, slippers, slightly stooped, kind expression, dark muted palette, low light, moody, subtle rim light, pixel art

### Ama
**Role:** The harbourmaster. Runs the ferry and the ferry office.

**Appearance:** Tall, upright, dark coat with brass buttons, hair in a tight bun, a clipboard she never puts down.

**Personality:** Strict, precise, proud of her logs. Furious that her ferries are late. Respects facts, and anyone who brings them.

**Speech:** Clipped and exact. Numbers and times. "Late is late."

**Arc:** Demands answers about her ferries; is impressed by Elias's analysis; realises too late what the edited passenger lists might have meant.

**PixelLab prompt** (settings and animations: [Generating the characters](#generating-the-characters-pixellab-prompts)):
> tall upright woman in her forties, realistic adult proportions, small head relative to body, long legs, hair in a tight bun, long dark navy coat with brass buttons, high collar, holding a clipboard, strict posture, dark trousers, polished boots, dark muted palette, low light, moody, subtle rim light, pixel art

### Brightline
**Uniform:** every Brightline employee, from Ministry officials to a lighthouse keeper on a forgotten island, wears the same thing: a **long black coat**, worn open, over a **white shirt and a black tie**, with dark trousers and a **white armband**. No badges, no buttons: Brightline doesn't need to decorate its people. Inspectors wear theirs pressed and spotless; the keeper's is clean but well-worn.

**Role:** The government. Runs the country and the Grid. Lantern Isle is one of its departments. Sends Elias. Sends the officers. Never seen in person, only felt.

**Presence:** Inspectors and officers (officers wear **military-green** coats and peaked caps, with handheld scanners); official notices with the Brightline seal that say *"Always on."*; the Upgrade Day readiness report on the Mayor's desk; the screen in the square; the listening post at the weather station; and the **machines**.

**The machines:** huge many-armed octopus-like machines that crawl over the city laying cables. Smaller ones, **retrieval units**, come off the officers' ferry on the morning Rowan is taken, and hunt him through the forest. The largest, the **cable-layer**, belongs to Story 2.

**PixelLab prompt** (settings and animations: [Generating the characters](#generating-the-characters-pixellab-prompts)):
> man in a sharp charcoal business suit, realistic adult proportions, small head relative to body, long legs, long dark overcoat, black umbrella, polished black shoes, face in shadow, standing stiffly, dark muted palette, low light, moody, pixel art

- **Status:** done. Already dark, so the colour pass only dimmed his skin and kept his white shirt slightly brighter than anyone else's clothes (he's the cleanest thing on the island). Files: `public/sprites/cast/brightline/`.

---

## Generating the characters (PixelLab prompts)

Prompts for generating every character in **PixelLab**, so they all match the keeper's style. Each prompt is also shown in that character's profile above.

### Settings for every character

Use the same settings the keeper was made with, so everyone looks like they belong in the same game:

| Setting | Value |
|---|---|
| Tool | Characters → **Create from Text** (or **Create from Reference** if you have a sketch) |
| Character type | **Humanoid** |
| Generation mode | **v3** |
| Camera view | **Sidescroller** |
| Sprite size | **64 × 64** |
| Detail | **Highly detailed** |
| Outline | **Default** |

**Style words to end every prompt with** (keep them identical for consistency):

> dark muted palette, low light, moody, subtle rim light, pixel art

**Tips**

- Generate **only the animations each character's scenes need** (listed below). Most villagers just need an idle.
- Directions: **south-east** for most scenes, matching the keeper. The game mirrors it for facing left.
- After generating, colours can be adjusted the same way as the keeper's (dark brown coat, black trims), so they fit the room's lighting.
- If a result changes the design too much, regenerate rather than fixing it by hand. Pick the closest of a few tries.
- **Avoid chibi proportions.** PixelLab tends to give big heads and short legs. Always include *"realistic adult proportions, small head relative to body"* and *"long legs"*. The prompts below already do.
- **Start every prompt with** *"very small head, head is one-eighth of total body height"*, and use **Create from Reference** with the keeper's south-east pose. Heads coming out too big was the most common problem (the Mayor, Rowan, Ferdinand). Words at the start of a prompt seem to carry the most weight.
- **Never describe a character as "short"** (or "small", "little"). PixelLab turns it into a dwarf. Use *"average-height"* instead, and show build with words like *"sturdy"*, *"broad"* or *"a comfortable belly"*. Everyone should stand roughly as tall as the keeper.
- **Colour pass after generating:** the keeper's colours are the reference and are never changed. Each new character is darkened and desaturated to match him, keeping **one** colour accent (Ines's hair, Bram's coat). Remove any drawn-in shadow under the feet.
- **Compare against the keeper's in-game sprite** (`public/sprites/keeper_south-east.png`, option G), not his original PixelLab export.

### Elias (done)

> tall thin man, small head, long legs, messy black hair, hood bunched at the neck, long dark tattered coat to the calves, black boots, dark muted cyber-noir palette, teal rim light

- **Recolour:** option G (dark brown coat, black trims).
- **Animations:** walk (6 frames, south-east), jump (east), still poses: south-east, north-east.
- **Edits in the game:** hunched while walking; the lantern hand held still; the lantern is a separate sprite.


### Tobias (the new keeper), to generate (needed from the prologue on)
- **Prompt:** see Tobias's profile above.
- **Directions:** south-east, east.
- **Animations:** idle, walking (template). He's often beside Elias in the console room.
- After generating, send the ZIP for the usual pass: colours matched and softened, head and height checked against Elias.
### Marta (baker), generated (needed for Chapter 2)

> average-height sturdy middle-aged woman, realistic adult proportions, small head relative to body, long legs, strong arms, warm round face with laugh lines, red headscarf, rolled-up sleeves, flour on her forearms, long cream apron over a dark brown dress, sturdy shoes, friendly stance, dark muted palette, low light, moody, subtle rim light, pixel art

- **Status:** 8-direction still poses generated and recoloured: the cream apron dimmed to an old, floury off-white; dress darkened; the **red headscarf** kept as her accent. Files: `public/sprites/cast/marta/`.
- **Still to generate:** idle (breathing), and a "kneading" or "talking" gesture if available. Mostly stands behind her counter.
- **Directions:** south-east, plus south-west for when she turns to the ovens.

### Rowan (post office assistant), generated (needed for Chapter 3; also playable in the finale)

> young slim man in his early twenties, realistic adult proportions, small head relative to body, long legs, neat short light-brown hair, bright friendly smile, tidy fitted mustard-yellow jacket over a white shirt, dark trousers, clean polished shoes, eager upright posture, dark muted palette, low light, moody, subtle rim light, pixel art

- **Design note:** he should look **too neat for the island**. The clean shoes and the jacket are clues, so keep them.
- **Status:** 8-direction still poses generated and recoloured. PixelLab gave him a mustard jacket, almost the same as Bram's coat, so it was turned into a deep **slate blue**: a cold, "mainland" colour that quietly ties him to Brightline. He's kept slightly cleaner and brighter than the villagers. His head was too big, so it was **shrunk in code** (to 78%) as a quick fix. Files: `public/sprites/cast/rowan/`.
- **For the final art:** regenerate him with **Create from Reference** (the keeper's pose) and start the prompt with *"very small head, head is one-eighth of total body height, long neck"*, then redo the colour pass.
- **Still to generate:** idle, walk (he follows the keeper around), and a "sorting letters" or "talking" gesture.
- **Animations:** idle, walk (he follows the keeper around), and a "sorting letters" or "talking" gesture.
- **Directions:** south-east, south-west.

### Ferdinand (postmaster), needed for Chapter 3

> very small head, head is one-eighth of total body height, average-height very old thin man, realistic adult proportions, long legs, long neck, bald head with huge bushy white eyebrows, round spectacles, grey cardigan buttoned wrong, brown trousers, slippers, slightly stooped, kind expression, dark muted palette, low light, moody, subtle rim light, pixel art

- **Animations:** idle (slow breathing). He stays behind the post office counter.
- **Directions:** south-east.
- **Status:** done. The first attempt came out chibi, so he was regenerated with the small-head prompt above. His head was still a little big, so it was **shrunk in code** (to 72%). The colour pass darkened his cardigan and trousers, kept his white hair and eyebrows as a soft accent, and removed the foot shadow. Files: `public/sprites/cast/ferdinand/`.


### Ama (harbourmaster), generated (needed for Chapter 4)

> tall upright woman in her forties, realistic adult proportions, small head relative to body, long legs, hair in a tight bun, long dark navy coat with brass buttons, high collar, holding a clipboard, strict posture, dark trousers, polished boots, dark muted palette, low light, moody, subtle rim light, pixel art

- **Animations:** idle (straight-backed, clipboard held), and a "checking clipboard" gesture if available.
- **Directions:** south-east, south-west.
- **Status:** done. She came out with grey hair, which suits her strictness, so it was kept. The colour pass muted her navy coat (less blue), dimmed her skin and the white clipboard paper, and kept her brass buttons as her accent. Files: `public/sprites/cast/ama/`.

### Bram (fisherman), generated (needed for the prologue and Chapter 4)

> tall big-built old man, realistic adult proportions, small head relative to body, long legs, broad shoulders, about as tall as a doorway, weathered face, thick grey beard, yellow oilskin raincoat with the hood up, coat reaching his knees, heavy rubber boots, unlit pipe in his mouth, slightly hunched, grumpy expression, dark muted palette, low light, moody, subtle rim light, pixel art

- **Status:** 8-direction still poses generated and recoloured (oilskin muted to a weathered mustard, drawn-in foot shadow removed). Files: `public/sprites/cast/bram/`.
- **Lesson learned:** the first try came out chibi (big head, short legs, like a dwarf). The words *"realistic adult proportions, small head relative to body, long legs"* fixed it.
- **Still to generate:** idle animation; "mending a net" (sitting) for the pier scene in Chapter 4. The crossing card can use his east pose.
- **Directions:** south-east, east.

### Mayor Doyle, generated (needed for Chapter 5 and the finale)

> average-height middle-aged man, about as tall as an average adult, realistic adult proportions, small head relative to body, long legs, a comfortable belly, rosy cheeks, thinning hair, worn tweed jacket with elbow patches, waistcoat, pen tucked behind his ear, holding a teacup, kindly anxious expression, brown trousers, dark muted palette, low light, moody, subtle rim light, pixel art

- **Status:** 8-direction still poses generated and recoloured: jacket and trousers darkened; the reddish elbow patches muted to plain brown (they read as blood stains); the **white teacup** kept as his accent. He came out older and thinner than the prompt asked, which suits a worried, easily swayed mayor, so his profile was updated to match. His head was too big, so it was **shrunk in code** (to 78%) as a quick fix. Files: `public/sprites/cast/mayor/`.
- **For the final art:** regenerate him with **Create from Reference** (the keeper's pose) and start the prompt with *"very small head, head is one-eighth of total body height, long neck"*, then redo the colour pass.
- **Still to generate:** idle (holding his tea); a "speaking to a crowd" gesture for the meeting in the bakery.
- **Directions:** south-east, south (facing the crowd).

### Ines, generated (photo and prologue only)

Ines never appears in the present day. She's needed for **P0.2 (her last night, seen from behind)** and the **photo on the cork board**.

> young woman in her late twenties, realistic adult proportions, small head relative to body, old-fashioned British style, long copper-orange hair pinned up in a loose messy bun with escaping strands, freckles, round wire-rimmed spectacles, cream high-collared blouse with a small brooch, knitted Fair Isle cardigan, long brown tweed skirt, brown leather lace-up brogues, a wool scarf, ink-stained fingers, clever calm expression, standing still, dark muted palette, low light, moody, soft warm rim light, pixel art

- **Status:** 8-direction still poses generated and recoloured (copper hair kept bright; the hot orange rim on her clothes removed; clothes darkened to match the keeper). Files: `public/sprites/cast/ines/`.
- **Animations:** none needed. The **north** (back) pose is used for P0.2; the **south** pose, shrunk, for the cork board photo.

### Mabel (object; already drawn as a placeholder)

Mabel is a machine, so use **Object Creator** instead of the character tools. Size about **40 × 76** to match the current rack.

> tall dark server rack cabinet, front view, rows of black rack-mounted servers with vents and small handles, blinking green status LEDs and one amber light, old cables coming out of the top, worn metal, small paper label, dark muted palette, low light, moody, subtle rim light, pixel art

- **Animations:** none needed; the game draws her blinking LEDs on top.

### Brightline man, generated (optional: background figure)

Brightline is never seen in person, but one inspector in clean shoes can stand in the background of a prologue card or a flashback.

> man in a sharp charcoal business suit, realistic adult proportions, small head relative to body, long legs, long dark overcoat, black umbrella, polished black shoes, face in shadow, standing stiffly, dark muted palette, low light, moody, pixel art

- **Status:** done. Already dark, so the colour pass only dimmed his skin and kept his white shirt slightly brighter than anyone else's clothes (he's the cleanest thing on the island). Files: `public/sprites/cast/brightline/`.

---

## Locations

| Location | Description |
|---|---|
| **The lighthouse** | A round stone tower at the north tip of the island. The ground floor is split by a stone partition with an arched wooden door. **Console room** (left): Ines's cluttered workroom: a long desk with three CRT monitors, keyboards, a modem and cables everywhere; Mabel's rack beside it; a cork board with her investigation, her photo, shelves of binders, a fuse box. **Main room** (right): the small table where her note waits, a barred window facing the sea, an oilskin on a hook, maps and a tide chart, and spiral stairs up to the lamp room. Dark and cold, lit by lantern, screen glow and moonlight. |
| **The pier** | Old wooden boards slick with rain, mooring posts, lanterns on poles, crates of fish. The town's lights climb the hill behind. |
| **The town** | One crooked street up a hill: bakery, post office, ferry office, town hall. Cobblestones, puddles, warm windows. In the little square, a Brightline screen on a pole that never turns off: *"Upgrade Day: 30 days. Always on."* The number goes down every chapter. |
| **The bakery** | The warmest place on the island. Ovens glowing orange, shelves of bread, flour in the air. An old order terminal on the counter, connected to Mabel. |
| **The post office** | Narrow and cluttered. Pigeonholes full of letters, a sorting table, a brass bell on the counter, a dusty terminal that prints the mail spool. |
| **The ferry office** | On the pier. A tide chart, a big wall clock, a window looking at the empty berth. Ama's spotless desk and a terminal showing the ferry logs. |
| **The town hall archive** | The basement of the town hall. Boxes, shelves, an old tape drive, a single bare bulb. Smells of paper and damp. |
| **The mainland city** | Where Elias lives and works. Concrete towers in permanent drizzle, cables between every roof, Brightline's octopus machines crawling over them, screens on every wall. Gate halls where the workers scan in and out. **Relay Hall 7**, where Elias maintains Grid relays: endless racks, cold light, silence. Seen in the prologue, then only across the water. |
| **The shore junction** | A small concrete hut where the sea cable comes ashore below the lighthouse cliff. A rusted Brightline plate on the door. The island's only physical link to the Grid. |
| **The weather station** | An abandoned concrete hut on the island's highest hill. Rusted instruments outside, a spinning anemometer. Inside: a forgotten machine, recently and secretly brought back to life as a **listening post**. Reached by a muddy cliff path in the rain. A fire axe hangs on the wall of the lighthouse's main room from the very first scene; this is where it's used. |
| **The cliff path** | A narrow muddy path along the cliff edge between the weather station and the lighthouse. Railings rusted through, gaps where the edge has fallen. In the storm night, the chase runs along it. |

---

## Location art (loading screens and story cards)

One illustration per place, separate from the playable side-view rooms. They're used as:

- **Loading screens / arrival shots:** shown for a moment when a chapter starts or the keeper arrives somewhere new (for example, the lighthouse from outside before the interior loads).
- **Story card backgrounds:** the prologue cards (the island, the letter, the boat, the pier) use these as the picture behind the worn-paper text.

### Settings

| Setting | Value |
|---|---|
| Size | **320 × 180** (the game's own resolution, so pixels match the game). If the tool can't do that, generate at 640 × 360 and scale down by exactly half. |
| Aspect | 16:9, landscape |
| Tool | PixelLab's image generator, or any pixel-art image generator |

**Style words to end every prompt with** (keep them identical, so all the images match each other and the game):

> pixel art, 16:9 landscape, cinematic wide shot, dark muted palette, deep navy and black shadows, few small warm light sources, soft glow, fog, moody, atmospheric, no text, no people

**Tips**

- **No characters in these images** ("no people" is in the style words). The game puts its own sprites on top when it needs them, and a generated figure would never match the sprites.
- **Keep it dark.** Most of each image should be in shadow, with only one or two warm lights. Bright images will clash with the dark rooms.
- **The lighthouse is the landmark.** Where it makes sense, include it far in the distance (a beam in the fog), so every place feels like part of the same island.
- If a result is too bright or too saturated, it can be darkened the same way as the character sprites.

### The prompts

**Title screen (P0)**
> a lone lighthouse on a dark rocky headland at night, its beam sweeping across a black stormy sea, diagonal rain, distant lightning glow on the horizon, empty sky, pixel art, 16:9 landscape, cinematic wide shot, dark muted palette, deep navy and black shadows, few small warm light sources, soft glow, fog, moody, atmospheric, no text, no people

**The city (P0.1, now the Story 2 opening)**
> same art style as the reference image (the title screen): a vast grey city of concrete towers at a dim dawn in drizzle, thick black cables strung between every roof, several huge mechanical octopus-like machines with long jointed arms crawling slowly over the towers laying cables, rings of small cold white lights on their bodies, large screens on the walls glowing white, fog between the towers, muted teal-grey palette, almost monochrome, dark silhouettes against bright pale fog, soft fog gradients with crisp pixel edges, simple flat shapes, oppressive and silent, no text, 16:9 landscape

**The workers at the gates (P0.2)**
> same art style as the reference image (the title screen): a huge gate hall at shift change, long rows of people in identical long black coats with white shirts, black ties and white armbands queueing at turnstile gates under harsh white lights, heads down, tired unhappy faces, all the same, a giant screen above them glowing white, rain on high windows, the arm of a mechanical octopus machine visible through the glass, muted teal-grey palette, almost monochrome, soft fog gradients with crisp pixel edges, simple flat shapes, bleak and repetitive, no text, 16:9 landscape

**Relay Hall 7 (P0.3)**
> same art style as the reference image (the title screen): a long dim industrial hall of identical tall server racks stretching into fog, rows of small green and white status lights, cables along the ceiling, a few technicians in long black coats each at a single old terminal, cold white light from above, silent and endless, muted teal-grey palette, almost monochrome, soft fog gradients with crisp pixel edges, simple flat shapes, no text, 16:9 landscape

**Lantern Isle from above (P0.4)**
> same art style as the reference image (the title screen): a small rocky island seen from high above at night, half hidden under drifting layers of fog, one crooked street of dark stone cottages climbing a hill with only a few tiny dim windows, a small wooden harbour with a short pier, an abandoned concrete hut on the highest hill, the same tall slim dark lighthouse on the north tip casting one straight hard-edged white beam out over a dark sea, muted teal-grey palette, almost monochrome, dark silhouettes against bright pale fog, soft fog gradients with crisp pixel edges, simple flat shapes, faint rain streaks, bleak and quiet, no people, no text, 16:9 landscape

**Ines's last night (P0.5, cut; kept for reference)**
> same art style as the reference image (the title screen): the inside of a dark stone lighthouse room at 3 a.m., seen from the side, a young woman sitting at a desk as a completely black silhouette with no visible face, clothes or colour, only her outline: a loose messy bun and a scarf, she is backlit by the bright pale glow of an old CRT monitor and a tall rain-streaked window behind her, keyboards and tangled cables on the desk also in black silhouette, a tall rack of machines in the shadows with a few tiny red warning lights, rain running down the window, strong contrast between the black shapes and the pale glowing background, muted teal-grey palette, almost monochrome, simple flat shapes, crisp pixel edges, lonely and tense, no text, 16:9 landscape
>
> Everything outside the window and the monitor was then darkened to black in code, so only her outline and Mabel's red lights show.

**The keeper's flat on the mainland (P1)**
> same art style as the reference image (the title screen): a small bare rented room at night, a plain table with one dim lamp as the only light, a wooden chair, an opened envelope and a handwritten letter on the table, bare walls, a tall rain-streaked window with blurred pale city lights and fog outside, long dark shadows, empty and lonely, muted teal-grey palette, almost monochrome, dark silhouettes against bright pale fog, soft fog gradients with crisp pixel edges, simple flat shapes, faint rain streaks, bleak and quiet, no people, no text, 16:9 landscape

**The crossing (P2)**
> same art style as the reference image (the title screen): a small old fishing boat as a dark silhouette on a rough black sea at night, a single dim lamp swinging from its wheelhouse, waves breaking over the bow with white foam, heavy rain, thick fog all around, far away through the fog the same tall slim lighthouse casting one straight hard-edged white beam, muted teal-grey palette, almost monochrome, dark silhouettes against bright pale fog, soft fog gradients with crisp pixel edges, simple flat shapes, faint rain streaks, bleak and quiet, no people, no text, 16:9 landscape

**The pier (P3, Chapter 4)**
> same art style as the reference image (the title screen): an old wooden pier at night after rain, wet dark boards leading into the fog, mooring posts and coiled ropes, stacked crates, two lamps on wooden poles giving a dim cold glow, dark cottage silhouettes with a few dim windows climbing the hill behind, still dark water, the lighthouse beam crossing the sky far away, muted teal-grey palette, almost monochrome, dark silhouettes against bright pale fog, soft fog gradients with crisp pixel edges, simple flat shapes, faint rain streaks, bleak and quiet, no people, no text, 16:9 landscape

**The lighthouse, outside (P4, chapter openings)**
> same art style as the reference image (the title screen): close-up view of the base of the same tall slim dark stone lighthouse at night, seen from the rocks just below it, the tower as a dark silhouette with very little detail against bright pale fog, a small dark wooden door at its base with a few rusty metal steps leading up to it, black jagged rocks in the foreground, the lamp at the top casting one straight hard-edged white beam across the sky, faint rain streaks, layers of soft fog drifting behind the tower, white foam on dark waves at the edge, muted teal-grey palette, almost monochrome, soft fog gradients with crisp pixel edges on the tower and rocks, simple flat shapes, bleak and quiet, no people, no text, 16:9 landscape
>
> Attach the title-screen image as the style reference. Generate it in the same tool as the title screen.

**The town street, morning (Chapter 2)**
> a crooked cobblestone street climbing a small hill on a grey misty morning, puddles, old stone cottages with slate roofs, a bakery with glowing orange windows and steam from its chimney, a post office and a town hall further up, gulls, the lighthouse faint in the fog behind, pixel art, 16:9 landscape, cinematic wide shot, dark muted palette, deep navy and black shadows, few small warm light sources, soft glow, fog, moody, atmospheric, no text, no people

**The bakery (Chapter 2)**
> the front of a small old stone bakery on a misty morning, a big window glowing warm orange, shelves of bread visible inside, a painted wooden sign with a loaf on it, a bench by the door, flour dust on the step, chimney smoke, pixel art, 16:9 landscape, cinematic wide shot, dark muted palette, deep navy and black shadows, few small warm light sources, soft glow, fog, moody, atmospheric, no text, no people

**The post office (Chapter 3)**
> a narrow old stone post office at dusk, a small red postbox by the door, a cluttered window full of stacked letters and parcels lit by a dim lamp, a brass bell above the door, a thin glow from an old computer screen inside, drizzle, pixel art, 16:9 landscape, cinematic wide shot, dark muted palette, deep navy and black shadows, few small warm light sources, soft glow, fog, moody, atmospheric, no text, no people

**The ferry office (Chapter 4)**
> a small wooden harbour office at the end of a pier at night, a big clock on its wall, a lit window with a tide chart visible inside, an empty ferry berth with old tyres hanging on the posts, calm black water, a single lamp on a pole, pixel art, 16:9 landscape, cinematic wide shot, dark muted palette, deep navy and black shadows, few small warm light sources, soft glow, fog, moody, atmospheric, no text, no people

**The town hall archive (Chapter 5)**
> a cramped stone basement archive, rows of old shelves full of cardboard boxes and binders, an old reel-to-reel tape drive, a single bare light bulb hanging from a cord, damp walls, dust in the air, steep wooden stairs leading up to a door with light under it, pixel art, 16:9 landscape, cinematic wide shot, dark muted palette, deep navy and black shadows, few small warm light sources, soft glow, fog, moody, atmospheric, no text, no people

**The weather station (Chapter 6)**
> an abandoned concrete weather station hut on top of a windswept hill during a violent night storm, a rusted anemometer spinning, broken instruments, a muddy cliff path winding up to it, one small suspicious light glowing in its window, lightning in the clouds, sea crashing on rocks far below, pixel art, 16:9 landscape, cinematic wide shot, dark muted palette, deep navy and black shadows, few small warm light sources, soft glow, fog, moody, atmospheric, no text, no people

**The bakery at night (Finale)**
> same art style as the reference image (the title screen): a small stone bakery at night seen from the street, shutters closed, a thin line of warm light under the door, many pairs of wet boots outside, a Brightline screen on a pole in the foreground glowing cold white with its back to the bakery, rain, muted teal-grey palette, almost monochrome, dark silhouettes against bright pale fog, soft fog gradients with crisp pixel edges, simple flat shapes, secretive, no people, no text, 16:9 landscape

**The cable-layer rising from the sea (the storm night)**
> same art style as the reference image (the title screen): a colossal dark machine rising out of a stormy black sea at night below the cliffs, many long segmented mechanical arms like an octopus reaching onto the rocks, thick black cables trailing from its body into the water, a ring of small cold white lights where a face would be, the same tall slim lighthouse on the cliff above with its beam cutting through rain, the machine as a huge dark silhouette half hidden in fog and spray, muted teal-grey palette, almost monochrome, dark silhouettes against bright pale fog, soft fog gradients with crisp pixel edges, simple flat shapes, heavy rain, dread, no people, no text, 16:9 landscape

**The empty pier (Epilogue)**
> same art style as the reference image (the title screen): the island's wooden pier on a still grey morning, no boats, an empty berth, a cut black sea cable lying on the rocks beside the pier, calm flat sea fading into fog, far out on the water a faint ring of small white lights barely visible, muted teal-grey palette, almost monochrome, soft fog gradients with crisp pixel edges, simple flat shapes, quiet and uneasy, no people, no text, 16:9 landscape

| Image | Used for |
|---|---|
| Title screen | P0 |
| The city | P0.1 (Story 2 opening) |
| The workers at the gates | P0.2 |
| Relay Hall 7 | P0.3 (with the flat for his mornings and evenings) |
| Lantern Isle from above | P0.4 |
| Ines's last night | P0.5 (cut) |
| The keeper's flat | P1 |
| The crossing | P2 |
| The pier | P3, Chapter 4 opening |
| The lighthouse, outside | P4, and the opening of every chapter that starts at home |
| The town street | Chapter 2 opening, any walk through town |
| The bakery | Chapter 2 |
| The post office | Chapter 3 |
| The ferry office | Chapter 4 |
| The town hall archive | Chapter 5 |
| The weather station | Chapter 6 |
| The bakery at night | Finale (the secret meeting) |
| The cable-layer rising from the sea | The storm night |
| The empty pier | Epilogue |

---

# Story 1: The Assignment

---

# Opening

Only what the player needs to know: the anomaly (cold open), the place (Lantern Isle), the job (the assignment). Nothing about the city's daily grind or what Brightline really is; the station shows the world (officers, card checks, queues, the newspaper for anyone who reads it), and **Story 2 opens with the world and Elias's repeating days**, when the player is ready to see them.

Order: **title → cold open → Lantern Isle → the assignment → playable: Central Station → the train → playable: Saltgate → the crossing (P2 to P4) → the lighthouse.**

## Scene P0: Title

**Setting:** Black sea at night. Rain falling diagonally. Far away, a lighthouse beam sweeps across the screen once, lighting the rain. The sound of waves.

**Summary:** Sets the mood: lonely, dark, beautiful.

**Script:**

> **LANTERN ISLE**
>
> *Press Enter*

## Scene C: Cold open (03:05)

**Setting:** Black cards, typewriter text, no images (or one dim shot of the relay room at night). The hum of a machine; rain.

**Summary:** The anomaly itself, before anyone explains anything. No names, no city, no Brightline. The player sees what Ines saw; her notebook in Saltgate and Chapter 1 explain it later.

**Script:**

> *Night. A lighthouse at the edge of the map.*
> *Inside, an old relay machine hums, passing everything along. Every light steady.*

> *03:05.*
> *A line scrolls up its screen.*
> *LOGIN: WEATHER STATION.*

> *The weather station has been dead for years.*

> *03:35. The line is gone. Every light steady again.*
> *As if someone switched it off.*

## Scene P0.4: Lantern Isle

**Setting:** Cut away from the city. Night, rain, the sea. A small dark island: the crooked street, the bakery's window, the empty harbour, the dead weather station on the hill, and the lighthouse on the north tip, its beam turning.

**Summary:** The island, introduced as the far edge of the same Grid. Now the question from the cold open has a place.

**Script:**

> *Far from the city, at the very edge of the Grid, lies Lantern Isle.*
> *Two hundred people. One street. One ferry. One cable under the sea.*
> *And one old machine, Mabel, humming in the lighthouse, passing everything along.*
> *For forty years, nothing went wrong.*
> *This spring, everything started to. And Brightline announced Upgrade Day.*

## Playable: The drill (Relay Hall 7, the day before)

**Summary:** The tutorial, inside the story. Elias's yearly recertification drill in Relay Hall 7 after hours (the same hall Story 2 shows full of technicians). It teaches walking, signs and **[I]**, the bag and the hotbar, using an item, Tasks and Notes, and the first commands: `pwd`, `cd`, `ls`, `cat`. It ends with the supervisor handing him the sealed letter, which he reads at home (P1).

**Who:** the **Supervisor**: in person, this once. In Story 2 he is only a voice and a face on Relay Hall 7's screen ("Forty faults in the queue. Do not read what passes through."): the player has met him.

1. **Briefing** (walking in). *"Technician. Recertification. Once a year, same as everyone."* / torch from the locker, the drill folder on rack 7's tag, then the practice console. / *"The practice machine is old stock. A lighthouse relay image. Keeper account. Don't ask."* (The practice machine is Mabel's image: the shell says keeper@….)
2. **The locker:** a Brightline torch. (Teaches: an item, the hotbar, holding it.)
3. **Rack 7's tag:** too dark to read until he holds the torch and switches it on. *RACK 7 · DRILL FILES: /tmp/drill*. Noted.
4. **The practice console:** the drill runs in the shell (files in /tmp/drill, written when he sits down; `drill` prints the current question). A paper report form opens in its own tab of the side panel (Report): 21 lines in four parts, easy to hard. **Answer lines** he writes in (Enter); **action lines** tick themselves when the game sees the change on the machine. The supervisor says a line after each part. Done: signed and stamped COMPLETE. Every output fits 50 columns. (Questions and files: src/drill.js.)
   - **Part 1, finding your way:** `pwd` · `cd` + `ls` (how many names) · `cat` (R-14 failed)
   - **Part 2, files:** `ls -a` (.spare) · `mkdir archive` · `ls -l` (relay.log belongs to **hale**, a colleague, dated Mar 12 03:05) · `cp relay.log archive/` · who owns the copy? (you: a plain copy is yours, dated now) · `cp -p` (keeps date and permissions; the warning says only root can keep the owner) · `sudo cp -a` (keeps everything, owner too) · `mv roster.txt roster.old` · `rm junk.tmp`
   - **Part 3, reading text:** `tail` (04:00) · `grep` (no carrier) · `grep | wc -l` (4) · `grep -v` (**03:05**: an unlisted login. The cold open's time, once more.)
   - **Part 4, permissions, search, editing:** `chmod +x` + `./check.sh` (7731) · `find` (token.txt: K-519) · `sed -i` (OLD-7 → HALL-7) · `awk` (VOSS, over 40 hours) · `nano` (notice.txt: 23:00 → 22:00)
   - **VM needs:** `nano` and `sudo` in the image (`apk add nano sudo` in ?build mode; let his account use sudo; then a new snapshot). Without nano, the hint points to `vi`. Without sudo, line 10 uses `su -c` instead, and the drill sets root's password to relay7 for the session (the form and `drill` say so).
5. **The supervisor:** *"Every line. Pass."* / *"The line at 03:05?"* / *"Not a relay."* / *"Drill data. Ignore it."* He hands back the torch. *"And this came for you. Sealed. From upstairs."* / *"Don't open it here."*

Then P1: the letter, at home. The next morning, Central Station.

*Built: the drill's files and the two commands are written into the VM at runtime (through the hidden root shell), in /tmp/drill and /usr/local/bin, and removed after the drill. Phase 4 may give the practice machine its own hostname.*

## Scene P1: The assignment

**Setting:** Elias's flat in the city, evening. The wall screen lights up.

**Summary:** Only what the player needs: who Elias is (a technician, Relay Hall 7), what he's sent to do (find the person tampering with Mabel), who reported it (Ines), and where to go (Central Station, the train to Saltgate). He knows her name. He says nothing.

**Script:**

> **Wall screen:**
> *TECHNICIAN ELIAS, RELAY HALL 7. REASSIGNMENT.*
> *DEPARTMENT 7-L (LANTERN ISLE). ANOMALY REPORT 7-L/0312: REPEATED TAMPERING WITH RELAY "MABEL", 03:05, NIGHTLY.*
> *IDENTIFY THE PERSON RESPONSIBLE. REPORT. A NEW KEEPER WILL ACCOMPANY YOU.*
> *TRAVEL: CENTRAL STATION, TRAIN TO SALTGATE (COAST). CROSSING ARRANGED FROM SALTGATE.*

> *Reported by: Technician Ines, departing keeper.*

> *He read it twice. The second time, slowly, the name at the bottom.*

> **Elias:** "...Ines."

> *He packed one bag.*

> *06:50 the next morning. Central Station.*

## Playable: The Journey (Central Station to Saltgate)

**Order in the game:** title → cold open (03:05) → Lantern Isle → the assignment → **playable: Central Station** → the train → **playable: Saltgate**, the small town on the coast → cards P2 to P4 (the crossing, the pier, the lantern) → the lighthouse. (The Chapter 0 day in the city now opens Story 2.)

P1 now ends with the travel order: *"TRAVEL: CENTRAL STATION, TRAIN TO SALTGATE (COAST). CROSSING ARRANGED FROM SALTGATE."* and a last card: *"06:50 the next morning. Central Station."*

**Rooms:** Concourse (departures board, ticket counter with a queue, kiosk, a bench, an officer) → Gate hall (three gates along the back wall, the departures on the big screen, an officer) → the train.

**Systems:**
- **Clock.** Starts 06:52. One game minute every 1.5 seconds, paused during dialogue and panels. The bench skips five minutes.
- **Departures.** Northgate, Relay District, Eastworks and Saltgate, through Gates 1 to 3. A gate boards for the 10 minutes before its train leaves; its queue only forms then. Elias's train: **07:20 to Saltgate, Gate 2** (later ones at 07:48 Gate 3, 08:20 Gate 2...).
- **Wallet (₡) and inventory (the bag, E).** Starts with ₡40. Tickets: Northgate ₡6, Relay District ₡5, Eastworks ₡8, Saltgate ₡22 (one way, valid today, any train). Kiosk: coffee ₡3, newspaper ₡2, cigarettes ₡6 (five), umbrella ₡12. The phone he already has (time, balance, the travel order).
- **Can't afford the ticket?** The clerk charges it to his department: *"Reassignment order. Department pays, then. You could have said."*

**The gate check** (the officer at the front of the line):
- Gate closed: *"Gate 2 is closed. Next boarding 07:10, the 07:20 to Saltgate. Read the board."*
- No ticket: *"No ticket, no gate. The counter is behind you, Technician. Out of my line."*
- Wrong gate: *"This is the 07:26 to Eastworks. Your ticket says Saltgate. Can you read a board?"* / *"Out of my line."*
- A ticket for the train at the gate, but the wrong place: *"Your order says Saltgate. Not Northgate. You don't get to choose where you go, Technician. Out."*
- Right: *"Ticket."* He tears it in half without looking. *"Platform 2. Go."*

**The ride:** *"The train pulls out. Concrete, then more concrete. Then fields nobody works. Then nothing at all."* / *"It stops at every town on the line, and some that aren't towns any more. The light goes. The rain starts."* / *"It's dark when it reaches the sea. A sign on the platform, half its letters gone: SALTGATE."*

### Playable: Saltgate, the night before the crossing

19:41, rain. The ferry is suspended; the crossing is at dawn (Bram). Rooms: Saltgate station → the street (the inn on one side, the alley on the other, an officer on patrol) → the alley → The Low Tide (the inn) → Room 3 upstairs → the pier at dawn. Rain is drawn over the outdoor rooms; without the umbrella open he gets wet (the innkeeper notices).

1. **The note.** On the platform an old woman presses a note into his hand: *"You dropped this."* He didn't. Pencil, no name, he knows the handwriting: *"The alley behind the fish market. Eight."*
2. **The inn first (The Low Tide).** He has carried one small leather suitcase since Central Station, and he can't go to the alley with it; he checks in first (*"Leave the bag. I'll take it up."*). He picks it up again at 05:40 and takes it to the pier.
   - **The register.** One night, six credits (or department business). His card is scanned: *GUEST LOGGED · ELIAS · 7-L/0312 · ROOM 3*. *"And the book. Paper. They like both."* He signs *"under a column of names nobody will ever read. Somebody will."* Even here, Brightline keeps count.
   - **The call.** His phone rings, no number. *"Technician. You've arrived."* The new keeper, Tobias, is already on the island. *"If anyone approaches you, about the island or the keeper, you report it. Tonight."* / *"Understood."* / *"Always on."* (So when Ines's first words are *"Is your phone off?"*, the player knows why.)
   - The old man and the dock worker barely look up yet.
3. **The street.** He has to slip into the alley while the officer's back is turned. If the officer is facing him: *"You. Card."* / *"Where are you going?"* / *"The inn."* / *"The inn is that way. Off the street by nine."* and he is sent back.
4. **The alley (Ines, a silhouette).** One lit window; a shape in front of it that wasn't there before. We never see her face (silhouette sprite, silhouette portrait).
   - *"Is your phone off?"* He switches it off and shows her. *"Good. Hello, Elias."*
   - *"They sent you. Of course they sent you. You were always the one who finished things."*
   - She gives him the **lighthouse keys** (*the big one is the lamp room; the small one, she never found the door*) and **her notebook**: *"The book is mine. Not the report. Mine."*
   - What she reported: *"Someone in the relay. Five past three, every night, half an hour, then gone. A login from a station that's been dead for years. Someone on that island knows exactly what they're doing. That's all I know. That's all I wrote."*
   - *"Elias. The island isn't—"* Boots at the end of the alley. They pass. She doesn't finish.
   - *"The new keeper. Tobias. Be kind to him. He thinks it's an honour."* / She leaves on the first train, Department 4-C. *"Nobody will tell me what 4-C does."*
   - *"Do you still do what they tell you, Elias?"* He doesn't answer. She nods, as if he had. *"Wait a minute before you go. Then walk the other way."* When he looks again, the alley is empty.
   - (Story 2: this is the last time anyone sees her.)
5. **Back to the inn.**
   - **The message.** He switches his phone back on. One message, waiting: *BRIGHTLINE · 7-L/0312: CONFIRM ARRIVAL: SALTGATE. ANY CONTACT TO REPORT?* The only answer is **"None."** The player heard the order an hour ago: his first lie to the Ministry. *"NOTED. CROSSING 06:00. ALWAYS ON."* (Esc puts the phone away; it asks again next time he walks in.)
   - **Small talk.** Now the regulars talk. The old man: the ferry's off, *"Only Bram goes across in this"*, *"Their clock stopped again, I hear. Third time this spring."* The dock worker: *"Nobody from over there comes across anymore. Not since the forms."*
   - **Room 3, 03:05.** He sleeps in his coat and wakes at 03:04, not knowing why. From the window: black water, the island, the lighthouse dark. Then a small white light on the far cliff, half a second, gone. *"The weather station. Dead for years, she wrote."* He's seen 03:05 with his own eyes before he's crossed. Back to bed; 05:40: *"Her train left ten minutes ago."*
6. **The pier** at dawn → the crossing (P2).

**Ines's notebook** (readable, her handwriting): 03:05 again, half an hour, then gone, *"a login from the weather station, which has been dead for years. Not weather. Not the cable."*; *"it only comes on the nights the passenger list goes in"*; *"someone on this island knows the relay better than I do"*; filed the anomaly report, *"kept this one"*; moved to 4-C; *"the lantern sticks in the cold, hit it twice, gently"*; *"the small key: I never found the door."* The last page is torn out.

**Art needed:** Saltgate platform at night, the street (inn window, alley mouth), the alley (one lit window), the inn common room, Room 3.

**The newspaper** (world-building, one clue): *CONSENT RATE AT 99.8%.* / *RELAY UPTIME: ANOTHER RECORD WEEK. RETRIEVAL UNITS "NEVER BUSIER."* / page six, small print: *coastal departments report minor signal irregularities.*

**Art still needed:** the concourse (ticket counter, kiosk, departures board, bench). The gate hall uses the gate hall painting; the train uses the train painting.

# Prologue: The Crossing

## Scene P2: The crossing

**Setting:** A small fishing boat on a black, rolling sea. Rain hammering the deck. A single hanging lamp swinging. Bram at the wheel in a mustard oilskin. Elias sits on a crate, lantern in his lap. Opposite him, Tobias, clutching his bag and a regulations booklet, trying not to be seasick.

**Summary:** The ferry didn't come, so Bram brings them over. Introduces Tobias, and Bram's distrust of anyone from the Ministry. Plants the "always late" ferry.

**Script:**

> *The ferry never came. A fisherman took them instead.*

> **Tobias:** "Tobias. The new keeper. I'm, um. I've read everything about Lantern Isle, Technician. All forty pages."
> **Elias:** "Then you know more than me."
> **Tobias:** "...I don't think that's true, sir."

> **Bram:** "Ferry's been late every week this month. Schedule says one thing, boat does another."
> **Elias:** "Has that always happened?"
> **Bram:** "Never. Not in thirty years."
> **Bram:** *(a look at Elias's armband)* "And now the Ministry sends a man. Two men."
> **Tobias:** "I'm just the keeper!"
> **Bram:** "Hmph."

> *The boat lurched. Elias steadied his lantern without looking at it.*

> **Bram:** "You've done this before. Boats."
> **Elias:** "A few times."
> **Bram:** "...You ask a lot of questions for someone who doesn't answer any, Ministry."

## Scene P3: The pier

**Setting:** The pier at night. Rain easing. Lanterns on poles, wet boards shining. The town's windows climb the hill behind. Marta waiting under an umbrella with a cloth-wrapped loaf; Rowan hurrying down the pier.

**Summary:** Elias and Tobias meet Marta (warmth, gossip, Ines "gone to another department") and Rowan (helpful, eager, says all the right things a little too brightly).

**Script:**

> **Marta:** "You must be the new keeper! Oh, you're soaked. Here, bread, still warm. Ines always forgot to eat."
> **Tobias:** "Oh! Thank you, ma'am. That's very kind."
> **Marta:** "Kind nothing, you're skin and bones. And you, love?"
> **Elias:** "Elias. From the Ministry."
> *A small silence on the pier.*
> **Marta:** "...Well. You look like you need bread too." *(she gives him the other half)*

> **Elias:** "Ines left recently?"
> **Marta:** "Transferred. Packed one bag and got on the boat. Didn't even say goodbye properly. Not like her."

> *(He saw her last night. He doesn't say so. The player knows he's keeping the alley to himself.)*

> **Rowan:** "Let me carry that! I'm Rowan, I help at the post office. If you need anything, *anything*, come find me."
> **Elias:** "I'll remember that."
> **Rowan:** "You're here about Mabel, then? She's been acting strange. Crashes, slow mail, the ferry schedule going wrong..."
> **Rowan:** "Honestly? Upgrade Day can't come soon enough. Brightline's new unit never fails!"
> **Marta:** "Rowan! He's been here two minutes."
> **Rowan (laughing):** "Just saying! Welcome to Lantern Isle!"

> *Elias watched him go. A nice young man, he thought. And then he thought nothing else about it, on purpose.*

> *At the top of the street, the screen in the square glowed: UPGRADE DAY: 30 DAYS. ALWAYS ON.*

## Scene P4: The lighthouse (playable)

**Setting:** The lighthouse ground floor, completely dark. Only the faint blink of Mabel's LEDs and the grey rectangle of the window. The hum of old fans. Rain on the glass. Tobias fumbling at the door behind.

**Summary:** The first gameplay on the island. The player walks in the dark, lights the lantern (I), and the room appears. Ines's handover note waits on the table, addressed to the next keeper. Tobias gives it to Elias.

**Script:**

> *The door was unlocked. Inside: dust, the hum of old fans, and darkness.*

> **Tobias:** "The regulations say the keeper lights the... oh. You've got it."

> **Prompt:** *[E] Light the lantern*

> *A match. A small flame. Warm light spilled across stone walls, a desk, an old monitor, and, humming like a sleeping animal, a tall rack of machines.*

> **Elias:** "So you're Mabel."
> *Her lights blinked, slowly.*

> *On the small table lay a folded note.*
> **Tobias:** "'To the next keeper.' That's me. But it's... it's probably for you, Technician. Isn't it."

---

# Chapter 1: The Lighthouse

**Tools:** `cat`, `ls -a`, `tail -n`, `find` (`-name`, `-mtime`), `grep -c`, `ls -l`, `cp -p`

**Chapter summary:** The investigation begins, and so does the **case file**. Elias reads Ines's handover note
and follows her trail through Mabel's files: a hidden folder, a long logbook, a journal hidden where Mabel keeps her
own things. The journal says someone logs in at night from the abandoned weather station. Then he does what an
investigator does first: asks what changed **last night**. One file did, at **03:05**: the ferry log. He copies the
evidence with its dates intact. Each thing he confirms writes itself onto the case. Tobias watches every command,
taking notes.

**What's new in this chapter (December decisions):**
- **The case file opens.** The report form from the shift becomes *Case 7-L/0312* in the Report tab, and stays
  there until the finale sends it. Chapter 1 fills its first section, *Findings — Chapter 1*.
- **It records, it doesn't quiz.** The player solves each puzzle in the terminal; the scene plays; then the
  confirmed finding **writes itself onto its case line** (like the shift's action lines ticking themselves). No
  blank form to fill in up front.
- **Triage starts here.** `find / -mtime -1 -type f`: *what changed last night?* The first of the real-world
  incident-triage commands that run through Story 1 (then `who`/`last -a` in 5, `ps`/`ss`/`crontab` in 6).
- **Evidence keeps its dates.** The safe copy is `cp -p`, the flag the shift taught: a copy that claims to be from
  today is worthless as evidence of last night.

## The case file (as it stands at the end of Chapter 1)

Shown in the Report tab, in the same paper style as the shift's form. Lines start empty (*— not yet established —*)
and fill as each puzzle is confirmed. The header is filled when the chapter opens.

> **BRIGHTLINE · INCIDENT CASE 7-L/0312**
> Relay: MABEL (Department 7-L, Lantern Isle) · Reported by: departing keeper (Ines) · Investigator: Relay
> lineman II, Hall 7 ("Forty-One") · Order: *identify the person responsible. Report.*
>
> **Findings — Chapter 1: the lighthouse**
>
> | Line | Filled by | Reads |
> |---|---|---|
> | Keeper's records | 1.2 + 1.3 | `~/.ines/logbook` (hidden). Last entries point to a journal "where Mabel keeps her own things". |
> | Keeper's journal | 1.4 | `/var/lib/mabel/.journal.txt` (older copies elsewhere are decoys) |
> | Night logins | 1.5 | about 03:00, every few days; source: the weather station (named 3 times) |
> | Changed last night | 1.6 | `/var/lib/mabel/ferry/runs.log`, modified **03:05** |
> | Evidence preserved | 1.7 | `~/journal.txt`, copied with original dates (`cp -p`) |
> | Open question | (auto, at 1.7) | *The weather station has been empty for years. Who logs in from it?* |

**Kept apart:** the case is what Elias tells the Ministry. The field notebook is what he keeps for himself. In
Chapter 1 the notebook gets one line the case never will: *"Her handwriting. 'Be kind to her.'"* (1.1).

## Scene 1.1: Ines's note

**Setting:** The lighthouse, night. Lantern light. The note on the table, folded once, written in neat handwriting.

**Summary:** The note sets the mystery and points to a file on Mabel. Then the case file opens.

**Script:**

> **Note (Ines):**
> *To the next keeper,*
> *Mabel isn't broken. She's being used.*
> *I've reported it. They'll send someone. Everything I found is where a keeper would look first: home.*
> *Be kind to her. Be careful.*
> *— I.*

> *He knew the handwriting before he'd read a word.*

> **Tobias:** "You know her handwriting, Lineman?"
> **Elias:** "We trained together. A long time ago."
> **Elias:** "Home. The keeper's home folder, then."

> **Puzzle 1.1**
> *The note points to a file she left on Mabel, in your home folder.*
> **Task:** Read Ines's note in your home folder. Where did she keep her records?
> **Solved:** *"A logbook... hidden at home." Of course she hid it.*

> *His phone buzzed once. A form he'd seen yesterday, at the end of the shift, with a new heading.*
> *INCIDENT CASE 7-L/0312. FINDINGS: —*
> **Tobias:** "Do you have to write all of it down?"
> **Elias:** "Only what's true."

> *The Report tab opens on the case. Empty lines, one per finding still to come. **Noted** (field notes): "Her
> handwriting. 'Be kind to her.'"*

## Scene 1.2: The hidden folder

**Setting:** Elias at the desk terminal, his back to the room. The green power LED, the white text on black.

**Summary:** Elias learns that some files hide themselves, and finds Ines's hidden folder.

**Script:**

> *`ls` showed one file. Nothing else. Too tidy.*

> **Puzzle 1.2**
> *Ines hated clutter. If she hid something at home, it's tucked out of sight.*
> **Task:** Find Ines's hidden folder. What is it called?
> **Solved:** *A dot in front of a name. An old keeper's trick: out of sight, still in reach.*

## Scene 1.3: The logbook

**Setting:** The terminal scrolling with hundreds of identical lines. Elias's face lit white.

**Summary:** A wall of routine entries; only the end matters. Ines left a keyword for "the next keeper".

**Script:**

> *Day 1: Checked the lamp. Oiled the gears. Mabel humming along.*
> *Day 2: Checked the lamp. Oiled the gears. Mabel humming along.*
> *...three hundred days of it.*

> **Elias:** "Nobody reads a logbook from the start."

> **Puzzle 1.3**
> *Three hundred days of "checked the lamp, oiled the gears". But the last few entries read differently.*
> **Task:** Read the end of the logbook. What's the keyword?
> **Solved:** *LANTERN. Mabel's fans spin up for a moment, as if she knows the word.*

> *Day 301: Something is off. I moved my journal somewhere safer.*
> *Day 302: Not under my name. Somewhere Mabel keeps her own things.*
> *Day 303: Look for the newest one. The old ones are decoys.*
> *Day 304: Keyword for the next keeper: LANTERN.*
> *Day 305: Leaving on the morning ferry. Good luck.*

> *Case line filled: **Keeper's records** — `~/.ines/logbook` (hidden).*

## Scene 1.4: The journal

**Setting:** The terminal. Search results scrolling past. Rain getting heavier against the window.

**Summary:** Elias searches the whole system, filters out decoys and system noise, and finds the real journal by
its recent date.

**Script:**

> **Elias:** "Somewhere Mabel keeps her own things... and the newest one."

> **Puzzle 1.4**
> *Ines moved her journal "somewhere Mabel keeps her own things". There are old copies lying around too.*
> **Task:** Find the real journal. It changed in the last few days. What's its full path?
> **Solved:** */var/lib/mabel: where a server keeps its own state. Clever, Ines.*

> *Case line filled: **Keeper's journal** — `/var/lib/mabel/.journal.txt`.*

## Scene 1.5: The weather station

**Setting:** The journal on screen. A short, worried text.

**Summary:** The first real clue: logins at night from the abandoned weather station, and the ferry logs looking
wrong the morning after.

**Script:**

> **Journal (Ines):**
> *Night logins again. 3am, every few days.*
> *The source address belongs to the weather station.*
> *Nobody has worked at the weather station in years.*
> *Ferry logs look wrong the morning after.*
> *Someone is copying everything that passes through Mabel. And changing some of it.*
> *I'm going up to the weather station tomorrow.*

> **Puzzle 1.5**
> *The journal is short and worried. One place keeps coming up.*
> **Task:** How many lines in the journal mention the weather station?
> **Solved:** *Three. Nobody has worked at the weather station in years. So who is logging in from there?*

> *Case line filled: **Night logins** — about 03:00, every few days; source: the weather station.*

## Scene 1.6: Last night (new: triage)

**Setting:** Elias pushes the journal aside and sits back. The lantern hisses. On the window, rain; past it, the
dark.

**Summary:** Ines's journal is days old. The investigator's first question is a fresh one: what changed on Mabel
*last night*? A whole-system search is mostly noise (logs, caches, his own new files). One file in Mabel's own
folder stands out, and its time is the cold open's minute.

**Script:**

> **Elias:** "She wrote this days ago. Whoever it is didn't stop when she left."
> **Tobias:** "How would you even know? There's... everything on there."
> **Elias:** "You don't read everything. You ask what changed."

> **Puzzle 1.6**
> *Ines's journal says the ferry logs "look wrong the morning after". If someone was on Mabel last night, they
> left something newer than everything around it.*
> **Task:** Find the file on Mabel that changed in the last day and isn't system noise. What is it, and when did it
> change?
> **Hint 1:** *`find / -mtime -1 -type f` lists files changed in the last day. The errors are folders you can't
> read: send them away with `2>/dev/null`.*
> **Hint 2:** *Most of it is the system writing its own logs, and your own files from today. Look where Mabel keeps
> her own things.*
> **Hint 3:** *Found it? `ls -l` shows the time.*
> **Solved:** *`/var/lib/mabel/ferry/runs.log`. Last changed: 03:05.*

> *03:05. Last night he'd been at the window of Room 3 in Saltgate, watching a light blink on the far cliff.*
> **Elias:** "The same minute."
> **Tobias:** "The same minute as what?"
> **Elias:** *(not looking up)* "Nothing. Write down 03:05."

> *Case line filled: **Changed last night** — `/var/lib/mabel/ferry/runs.log`, 03:05.* **Noted** (field notes):
> *"03:05 again. Saltgate window, last night. Same minute."*

*(The ferry log itself is Chapter 4's subject: here Elias only learns that it was touched, and when. He doesn't
open it yet; Ama's ferry office is where it makes sense.)*

## Scene 1.7: A safe copy

**Setting:** Elias glances at the window. Far up on the hill, through the rain, a dark shape: the weather station.
For a moment, a tiny light blinks there. Then nothing.

**Summary:** He makes a copy of the journal that keeps its original dates. A quiet moment of unease, and the first
sign that someone is watching.

**Script:**

> **Elias:** "If someone's been changing Mabel's files at night, they'll come for this too."

> **Puzzle 1.7**
> *If someone is tampering with Mabel, this journal might not stay where it is. And a copy that says it was made
> today proves nothing about last week.*
> **Task:** Make a safe copy of the journal in your home folder, named journal.txt, keeping its original dates.
> **Hint:** *The shift's lesson: a plain `cp` stamps the copy with now. `cp -p` keeps the original's time and
> owner.*
> **Check:** `~/journal.txt` exists, matches the journal, and its modify time equals the original's.
> **Solved:** *Copied, dates and all. Whatever happens to Mabel's files now, Ines's words are safe with you.*

> *Case line filled: **Evidence preserved** — `~/journal.txt` (`cp -p`). The case adds its last line for the
> chapter by itself: **Open question** — the weather station has been empty for years. Who logs in from it?*

*If the player copies without `-p`: the copy exists but the check fails gently. Hint: "The copy says it was made a
minute ago. Is that true of the journal?" (`ls -l` both and compare.)*

## Scene 1.8: Night falls

**Setting:** The room. Lantern turned low. Mabel's LEDs blinking. Rain.

**Summary:** Chapter close and hook to Chapter 2. The Ministry asks for progress; Elias sends the case as it is.

**Script:**

> *He sat with Mabel a while, listening to her fans.*

> *His phone, on the desk: BRIGHTLINE · 7-L/0312: STATUS?*
> *He looked at the case. Five lines, and a question.*
> *[Send: FINDINGS — CHAPTER 1]*
> *RECEIVED. CONTINUE. ALWAYS ON.*

> **Elias:** "Don't worry. Nobody's replacing you tonight."
> **Tobias:** *(from the cot by the stairs)* "Lineman? Whoever it is... what happens to them? When you find them?"
> **Elias:** "Get some sleep, Tobias."

> *Mabel's amber light flickered once.*

> *Chapter 1 complete.*
> *Tomorrow: the bakery. Marta says her orders have been coming out strange...*

*(The status message is the first time the player sends part of the case. It sets up the finale: the same button,
the full case, and a name in it.)*

### Chapter 1 puzzles

| # | Task | Answer / check | Lesson | Case line |
|---|---|---|---|---|
| 1.1 | Where did she keep her records? | `logbook` | `cat` reads a file | (opens the case) |
| 1.2 | Find her hidden folder. | `.ines` | `ls -a` shows dotfiles | |
| 1.3 | What's the keyword? | `LANTERN` | `tail -n` reads the end | Keeper's records |
| 1.4 | Find the real journal. | `/var/lib/mabel/.journal.txt` | `find -type f -name -mtime` | Keeper's journal |
| 1.5 | Lines mentioning the weather station? | `3` | `grep -c` counts matches | Night logins |
| 1.6 | What changed last night, and when? | `/var/lib/mabel/ferry/runs.log`, `03:05` | `find / -mtime -1 -type f 2>/dev/null`, `ls -l` (triage) | Changed last night |
| 1.7 | Copy it to `~/journal.txt`, dates kept. | state check: exists, same content, same mtime | `cp -p` | Evidence preserved |

**Setup notes (for when it's built):**
- `/var/lib/mabel/ferry/runs.log`: its mtime set to **yesterday 03:05** by the VM's own clock, when the chapter
  starts (`touch -d "yesterday 03:05"`), so `-mtime -1` always finds it.
- A little realistic noise that also changed in the last day (a system log, a cache file, Elias's own new files),
  so the player has to narrow down rather than read one line.
- The journal's mtime: a few days old (Day 303), so 1.4's `-mtime -7` finds it and 1.6's `-mtime -1` does not.
- 1.6 takes the answer as the path; the time is shown in the solved line and written onto the case.

---

# Chapter 2: The Bakery

**Tools:** `wc`, `cut`, `sort`, `uniq -c`, `tr`, `sed -E`, `awk` (fields, `NF`, `!seen[$0]++`, sums), pipes

**Chapter summary:** Marta's order system is scrambled, and she keeps baking the wrong bread. Her order file is huge (about 5,000 rows) and a mess: shouting names, stray spaces, three date formats, and every rye order sent twice. Far too big to fix by hand. Elias cleans it with commands, and only once it's clean does the truth show: people want sourdough, not rye, and one line doesn't fit at all. Hidden in the orders: 40 loaves of sourdough for a customer called `nobody`, typed by hand at 03:04, a test to see whether anyone is watching Mabel. Marta also mentions when Rowan arrived on the island. Elias doesn't put that on the case.

**What's new in this chapter (December decisions):**
- **The case's first troubleshooting section.** Chapter 1 added *findings*. Chapter 2 is a fault in someone's
  system, so its section has the troubleshooting shape that Chapters 4 and 6 will repeat: **the problem as
  reported · what was wrong · the evidence · the fix**, then **a finding** for the investigation (the order from
  `nobody`).
- **Not every puzzle is a case line.** Marta's takings and her baking list are hers, not Brightline's: those
  puzzles are solved and thanked for, but they don't go on the case. The player learns what the case is *for*.
- **The callback to the shift.** At the first look at the file, Elias: *"Same as the morning manifests. Columns,
  not contents."* The shift taught him to tidy the columns and never read what's in them. Here he does both:
  2.1 to 2.8 are columns; 2.9 is the first time he reads a line *for what it says*, and that's where the clue is.
- **Gentle first.** The manifest desk was a day and a journey ago: the first puzzles are the simplest moves
  (`wc -l`, `cut`, `sort -u`) before `sed -E` and `awk` arrays come back.
- **What he leaves off.** Rowan's arrival date (12 March, the number of the report) goes on neither the case nor
  his notebook. *"He didn't write it down. He didn't need to."* The first thing Elias knows that Brightline doesn't.
  (Story 2 comes back to it: he knew all along.)

## The case file: Chapter 2's section

Added below *Findings — Chapter 1* when the chapter opens (empty lines, filled as each one is confirmed):

> **Fault — Chapter 2: the bakery's orders**
>
> | Line | Filled by | Reads |
> |---|---|---|
> | Problem as reported | (when Marta explains, 2.2) | Bakery baking to the wrong orders. Orders arrive from MABEL "jumbled". |
> | Orders in the file | 2.1 | the count (header excluded) |
> | What was wrong | 2.3 + 2.4 | names in mixed case with stray spaces; dates in three formats |
> | Evidence | 2.5 | every rye order received twice: the count of duplicate lines removed. Not the baker's error. |
> | The fix | 2.5 | `~/bakery/orders_clean.csv`: one name style, one date format, no duplicates. Best seller: sourdough, not rye. |
> | Finding | 2.9 | one order not in the file's format: `nobody`, 40 sourdough, typed by hand at 03:04 |
>
> *(Not on the case: 2.7, the takings; 2.8, tomorrow's list. Marta's business.)*

## Scene 2.1: Morning in town

**Setting:** Grey morning. Elias walks down the crooked street, lantern unlit at his side. Gulls. Puddles. The bakery's windows glow orange.

**Summary:** A short walk that introduces the town.

**Script:**

> *In daylight, Lantern Isle looked smaller. Five buildings that mattered, and a lot of sea.*

> *The bakery smelled like the best thing that had happened to him in weeks.*

## Scene 2.2: Marta's problem

**Setting:** The bakery. Ovens glowing, shelves half empty, a pile of the wrong bread by the door. Marta, flour on her face, glaring at the order terminal.

**Summary:** Marta explains the problem: the orders come out jumbled. Elias offers to help, and opens a new section of the case.

**Script:**

> **Marta:** "There he is! Did you eat the bread? You didn't eat the bread."
> **Elias:** "I ate the bread."
> **Marta:** "Good. Because I've baked forty rye this morning and nobody on this island eats rye."
> **Marta:** "The orders come off Mabel all jumbled. Names in capitals, names in small letters, spaces everywhere. I can't make head or tail of it."
> **Elias:** "May I?"
> **Marta:** "Please. Ines used to do it. She was so quick with that thing."

> *Case: a new section, **Fault — Chapter 2**. First line filled: **Problem as reported** — bakery baking to the
> wrong orders; orders arrive from MABEL "jumbled".*
> **Marta:** "Are you writing me down? Write that the rye wasn't my idea."

## Scene 2.3: Sorting the orders

**Setting:** Elias at the counter terminal. Marta peering over his shoulder.

**Summary:** A sequence of CSV-cleaning puzzles on `~/bakery/orders.csv`, with Marta's running commentary. Each step makes the file a bit more honest, and the last steps reveal what the mess was hiding.

**The file:** `~/bakery/orders.csv`, about 5,000 rows plus a header:
`date,time,customer,bread,qty,price`
It's broken in every way a real export gets broken: names in random case with stray spaces (`  FERDINAND `, `ama`), dates as `2026-03-12`, `12/03/2026` and `12.03.26`, every rye order duplicated, and a handful of lines that don't have six fields at all.

**Script:**

> *Rows and rows. Date, time, customer, bread, how many, how much.*
> **Elias:** "Same as the morning manifests. Columns, not contents."
> **Marta:** "Is that a no?"
> **Elias:** "It's a yes."

> **Puzzle 2.1**
> **Marta:** "First things first, how many orders came in?"
> **Task:** Count the orders (not the header line).
> **Solved:** **Marta:** "That many? No wonder I'm tired."
> *Case line filled: **Orders in the file**.*

> **Puzzle 2.2**
> **Marta:** "And what kinds of bread are people even asking for?"
> **Task:** List the bread types, once each.
> **Solved:** **Marta:** "Look at that. Just the bread. Like magic."

> **Puzzle 2.3**
> **Marta:** "Half the names are shouting at me. FERDINAND. ama. AmA. And spaces everywhere."
> **Task:** Trim the spaces and make every name lowercase. Save as `~/bakery/orders_clean.csv` (keep the header).
> **Solved:** **Marta:** "Much better. Ferdinand never shouts in real life."

> **Puzzle 2.4**
> **Marta:** "And the dates! Some with dots, some with slashes. I don't know what day it is."
> **Task:** Change every date in `orders_clean.csv` to `YYYY-MM-DD`.
> **Solved:** **Marta:** "One kind of date. Like a civilised island."
> *Case line filled: **What was wrong** — names in mixed case, stray spaces; dates in three formats.*

> **Puzzle 2.5**
> **Marta:** "Some of these look the same. Twice. Am I seeing double?"
> **Task:** Remove the duplicate orders, keeping the header on top.
> **Solved:** *Over four hundred lines disappeared. Nearly all of them rye.*
> **Marta:** "So THAT'S why I baked forty rye! Mabel was saying everything twice."
> *Not Mabel, he thought. Something else on the line, getting in her way.*
> *Case lines filled: **Evidence** — every rye order received twice; **The fix** — `orders_clean.csv`.*

> **Puzzle 2.6**
> **Marta:** "Now. What sells best? Be honest."
> **Task:** Which bread is ordered most (by total quantity)?
> **Solved:** **Marta:** "Sourdough! I knew it. Rye is dead to me."
> *(The fix line adds: best seller sourdough, not rye.)*

> **Puzzle 2.7**
> **Marta:** "And what did all that bread earn me? Don't tell me it's sad."
> **Task:** Total the week's takings (quantity × price).
> **Solved:** **Marta:** "Not sad at all! I'm buying new flour. The good flour."
> **Marta:** "That's not going in your little form, is it?"
> **Elias:** "No. That's yours."

> **Puzzle 2.8**
> **Marta:** "Could you make me a list for tomorrow? How many of each, biggest first?"
> **Task:** Build tomorrow's baking list in `~/bakery/tomorrow.txt`.
> **Solved:** **Marta:** "A proper list! I could kiss you. I won't. But I could."

> **Puzzle 2.9**
> *One thing still bothered him. A few lines had refused to be cleaned.*
> *Columns, not contents. He read them anyway.*
> **Task:** Find the lines that don't have six fields.
> **Solved:** *Every one of them was the same order, written by hand in a hurry. Semicolons instead of commas. Forty sourdough. Customer: `nobody`.*
> *Case line filled: **Finding** — one order not in the file's format: `nobody`, 40 sourdough, typed by hand at 03:04.*

## Scene 2.4: The order from nobody

**Setting:** Elias scrolling the cleaned list. One line stands out.

**Summary:** The clue from puzzle 2.9: a bulk order under a fake name, typed by hand at 3:04 in the morning to test whether anyone is watching Mabel. It survived every clean-up because it was never in the right format to begin with. And Marta mentions when Rowan arrived, which Elias keeps to himself.

**Script:**

> **Elias:** "Marta. Who is 'nobody'?"
> **Marta:** "Nobody? Nobody's nobody."
> **Elias:** "Forty sourdough. Ordered at 3:04 in the morning."
> **Marta:** "Forty? I'd remember forty. Who orders bread at three in the morning?"
> **Elias:** "Someone who wanted to see if anyone would notice."

> **Marta:** "Strange things, since the spring. Ines noticed too. Ever since..."
> **Elias:** "Since?"
> **Marta:** "Oh, nothing. Since the spring ferry, I mean. Lots of new faces that day. The Brightline men. That nice Rowan boy, he came over the same day. March the twelfth, I remember, because it was my birthday and nobody bought cake."

> *The twelfth of March. 0312.*
> *Elias didn't write it down. He didn't need to.*

*(Design: this is the one beat in the chapter that writes nothing: no case line, no notebook line, no "Noted."
The player sees the number and the empty case side by side.)*

## Scene 2.5: A gift

**Setting:** Evening, the lighthouse. On the small table, beside where the note was, a fresh loaf wrapped in cloth.

**Summary:** Chapter close. The section goes to the Ministry, which only wants one line of it. A cozy moment; Marta's gift appears in the room.

**Script:**

> *His phone: BRIGHTLINE · 7-L/0312: STATUS?*
> *[Send: FAULT — CHAPTER 2]*
> *RECEIVED. BAKERY: CIVILIAN MATTER. FLAGGED: ORDER 'NOBODY', 03:04. CONTINUE. ALWAYS ON.*

> *Six lines about bread. They'd read one.*

> *There was a loaf on his table when he got back. A note tucked under the string: "For the mystery man. Eat it. — M."*

> **Elias:** "Yes, Marta."

> *Chapter 2 complete.*
> *Tomorrow: the post office. Ferdinand has lost a letter. Again.*

### Chapter 2 puzzles

`orders.csv` is generated by `setup.sh` (about 5,000 rows), so it can't be fixed by hand. File checks test properties of the result (no capitals, one date format, no duplicate lines, header still first), not one exact file, so any correct method passes.

| # | Task | Answer / check | Lesson | Case line |
|---|---|---|---|---|
| 2.1 | Count the orders. | the count | `tail -n +2`, `wc -l` | Orders in the file |
| 2.2 | List the bread types. | number of distinct breads | `cut -d, -f4`, `sort -u` | |
| 2.3 | Trim spaces, lowercase names → `orders_clean.csv`. | no capitals or stray spaces in names; header kept | `sed`, `tr`, `awk` with `OFS` | |
| 2.4 | All dates to `YYYY-MM-DD`. | no `/` or `.` dates left | `sed -E` capture groups | What was wrong |
| 2.5 | Remove duplicate orders, keep the header. | no repeated lines; header first | `awk '!seen[$0]++'` | Evidence · The fix |
| 2.6 | Best seller by quantity. | `sourdough` (before 2.5 it looks like rye) | `awk` arrays, `sort -rn` | (adds to The fix) |
| 2.7 | Week's takings. | the total | `awk '{t += $5*$6} END {print t}'` | — Marta's |
| 2.8 | Tomorrow's list → `~/bakery/tomorrow.txt`. | file contents | pipelines | — Marta's |
| 2.9 | Lines without six fields. | `nobody` | `awk -F, 'NF != 6'` | Finding |

**Setup notes (for when it's built):**
- `orders.csv` is generated in the VM by a small script (like Chapter 1's), from a fixed seed so the answers are the
  same every time: the order count, the number of breads, the duplicate count and the takings are worked out once and
  written into the puzzles.
- The `nobody` lines: three or four of them, semicolon-separated, `03:04` in the time field, dated this week.
- Everything else dated this week too (the file is "the week's orders").
- Where Elias works: the bakery's counter terminal is a window onto Mabel; the files are in his home folder
  (`~/bakery/`), so the same terminal and the same machine as Chapter 1.

---

# Chapter 3: The Post Office

**Tools:** `sed` (substitute, line ranges, delete, `-i`), `diff`, `grep -l`

**Chapter summary:** Ferdinand's mail is in chaos. Rowan helps Elias fix it, with genuinely good hints, and the player learns to like him. Then Elias finds Ines's official letter to the Mayor and compares it with a backup: one sentence has been deleted, the one that reported a neighbour, Fenna Lowe, as procedure requires. Rowan blames Mabel.

## Scene 3.1: Ferdinand's letters

**Setting:** The narrow post office. Pigeonholes overflowing. Ferdinand at the counter, eyebrows raised in despair. Rowan sorting envelopes at speed.

**Summary:** Introduces Ferdinand and Rowan at work. The mail problems become the puzzles.

**Script:**

> **Ferdinand:** "Ah! The gentleman from the Ministry. Welcome, welcome. Where was I? Ah yes. The letters."
> **Ferdinand:** "The Mayor has moved house. Up the hill. And now two hundred letters have the wrong address, and Mabel prints them all wrong, and..."
> **Rowan:** "I've got this, Mr Ferdinand. Technician! Perfect timing. Want to help?"
> **Elias:** "Of course."

## Scene 3.2: Fixing the mail

**Setting:** The post office terminal. Rowan leaning on the counter beside Elias.

**Summary:** Text editing puzzles. Rowan is helpful and knowledgeable, which is the point: the player should like him.

**Script:**

> **Puzzle 3.1**
> **Ferdinand:** "Twelve Harbour Road. He's not there anymore. Three Hill Lane, now."
> **Task:** Update the Mayor's address in every letter.
> **Hint (Rowan):** "There's a command that edits text without opening it. Starts with an s."
> **Solved:** **Rowan:** "Two hundred letters in one line! You're good at this."

> **Puzzle 3.2**
> **Ferdinand:** "And these advertisements. 'X-Promo' this, 'X-Promo' that. I don't want them."
> **Task:** Strip the spam headers from the mail spool.
> **Solved:** **Ferdinand:** "Wonderful. Clean letters. Like the old days."

> **Puzzle 3.3**
> **Rowan:** "Letter 42 is all header, no message. The actual words are lines six to twenty."
> **Task:** Print only the body of letter 42.
> **Solved:** **Rowan:** "Exactly. See? Easy when you know how."

> **Puzzle 3.4**
> **Elias:** "Ferdinand, did Ines send any letters before she left?"
> **Ferdinand:** "Ines? Oh, many. She liked writing. Very old-fashioned. Like me."
> **Task:** Find every letter from Ines.
> **Solved:** *One of them was addressed to the Mayor. Dated the day before she left.*

## Scene 3.3: The edited letter

**Setting:** The terminal. Ines's letter on screen; then the backup copy beside it. Rowan's smile still in place, a fraction too still.

**Summary:** The big clue of the chapter: someone deleted a sentence from Ines's letter. Rowan suggests Mabel corrupted it.

**Script:**

> **Letter (Ines to Mayor Doyle), as it reads now:**
> *Dear Harold,*
> *I'm worried about Mabel. Please be patient with her. She's older than both of us, and she's served this island well.*
> *Yours, Ines*

> **Elias:** "It's short. Ines wasn't short."
> **Ferdinand:** "There's a backup. Every letter gets a backup. My idea. Ines set it up."

> **Puzzle 3.5**
> *The letter in the spool and the copy in the backup should be identical.*
> **Task:** Compare Ines's letter with the backup. What sentence was removed?
> **Solved:** *"As procedure requires: Fenna Lowe has asked twice about passage to the mainland. Please forward to the Ministry." Someone deleted it before the Mayor could read it.*

> **Ferdinand:** "Deleted? But who would... nobody touches the letters but Rowan and me."
> **Rowan:** "It must be Mabel. Old disks do that, they corrupt things. That's exactly what Brightline said would happen."
> **Elias:** "Disks don't delete one sentence, Rowan. Not a sentence with a name in it."
> **Rowan (laughing):** "You'd be surprised what old machines do!"

> *He laughed. Nobody else did.*

## Scene 3.4: The walk home

**Setting:** Dusk, the crooked street. Elias walking back with his lantern lit. Behind him, the post office window: Rowan watching him go.

**Summary:** Chapter close. Quiet unease.

**Script:**

> *Someone on this island had cut a name out of an official letter. Tampering with Ministry correspondence.*
> *He wrote it down: date, file, line. Fenna Lowe. He didn't wonder who she was. That wasn't his job.*

> *Chapter 3 complete.*
> *Tomorrow: the ferry office. Ama wants answers. And she thinks she knows who to blame.*

### Chapter 3 puzzles

| # | Task | Answer / check | Lesson |
|---|---|---|---|
| 3.1 | Update the address in all letters. | no old address remains | `sed -i 's/.../.../g'` |
| 3.2 | Strip `X-Promo:` headers. | none remain | `sed '/pattern/d'` |
| 3.3 | Print lines 6–20 of letter 42. | keyword in body | `sed -n '6,20p'` |
| 3.4 | Find letters from Ines. | file names | `grep -l` |
| 3.5 | What sentence was removed? | the line naming Fenna Lowe | `diff` |

---

# Chapter 4: The Ferry Office

**Tools:** `cp` (backups first), `sed`, `awk` (fields, `-F`, conditions, sums, arrays, `printf`, writing to several files), `grep -c`

**Chapter summary:** Ama's ferries run late "at random", and the town is furious. Her log is nine years of runs (about 13,000 rows), and part of it is a mess. Elias backs it up, cleans it, analyses it, and finds the delays fall on the mornings after 3am logins. The logins belong to Bram, and the town turns on him. But when Elias talks to Bram, the truth is simple: he checks the weather before going out. The lesson: check the data before you accuse someone.

## Scene 4.1: Ama's office

**Setting:** The ferry office on the pier. Tide chart, a loud wall clock, an empty berth outside the window. Ama standing very straight, clipboard in hand.

**Summary:** Introduces Ama and the problem. She wants facts.

**Script:**

> **Ama:** "You're the Ministry man. Good. I have a complaint, and I have it in writing."
> **Ama:** "Seven late ferries this month. Never late before. Not once in nine years."
> **Elias:** "Do you have the logs?"
> **Ama:** "I have *every* log. Time, route, boat, passengers, minutes late. I want to know *why*."

## Scene 4.2: Reading the logs

**Setting:** Ama's terminal. The wall clock ticking. Ama reading every line over his shoulder.

**Summary:** First the log has to be made usable: backed up, then cleaned. Then `awk` puzzles turn it into answers. The backup matters later.

**The file:** `~/ferry/log.csv`, about 13,000 rows plus a header:
`date,time,route,boat,passengers,delay`
Most rows are fine. Some use `;` instead of `,`, and times are written both as `07:10` and `7.10`.

**Script:**

> **Puzzle 4.1**
> **Elias:** "Before I touch anything."
> **Task:** Make a backup of the log: `~/ferry/log.orig.csv`.
> **Solved:** **Ama:** "Careful. Good. I like careful."

> **Puzzle 4.2**
> **Ama:** "Some lines have semicolons. Some times have dots. Fix it. All of it."
> **Task:** Make every row use `,` and every time use `HH:MM`. Save as `~/ferry/log_clean.csv`.
> **Solved:** **Ama:** "Finally, a log that looks like a log."

> **Puzzle 4.3**
> **Ama:** "The 7:10 to the mainland on the fourteenth. How late?"
> **Task:** Print the route and delay of each run, and find that one.
> **Solved:** **Ama:** "Twenty-two minutes. Unacceptable."

> **Puzzle 4.4**
> **Ama:** "How many were more than fifteen minutes late this month? Fifteen is my limit."
> **Task:** Count this month's runs more than 15 minutes late.
> **Solved:** **Ama:** "Seven. As I said."

> **Puzzle 4.5**
> **Ama:** "Which route carries the most passengers? I need it for the council."
> **Task:** Total the passengers per route.
> **Solved:** **Ama:** "The mainland run. Of course. The one that's always late."

> **Puzzle 4.6**
> **Ama:** "And the worst route on average?"
> **Task:** Find the average delay per route.
> **Solved:** **Ama:** "Again the mainland run. Someone wants people stuck here. Or stuck there."

> **Puzzle 4.7**
> **Ama:** "The council wants one sheet per route. With the header on each."
> **Task:** Split the clean log into `~/ferry/routes/<route>.csv`, one file per route, each with the header.
> **Solved:** *Ama squares the printouts into a perfect stack.*

> **Puzzle 4.8**
> **Ama:** "Make me a report. Properly formatted. I'll pin it on the board."
> **Task:** Write the harbour report to `~/ferry/report.txt`.
> **Solved:** *Ama pins it to the notice board outside, squaring every corner.*

## Scene 4.3: The 3am logins

**Setting:** The terminal. Elias comparing delay dates with Mabel's login log.

**Summary:** The red herring. Logins on the nights before late ferries belong to Bram. Ama jumps to conclusions.

**Script:**

> **Elias:** "Every late ferry follows a night with a login. Around 3am."

> **Puzzle 4.9**
> **Task:** Who was logged in on the nights before the late runs?
> **Solved:** *`bram`. Every time.*

> **Ama:** "Bram. Of course. He hates the ferry. Says it scares the fish."
> **Ama:** "I'm telling the Mayor."
> **Elias:** "Ama. Let me talk to him first."
> **Ama:** "...You have until the evening ferry. Which will be late."

## Scene 4.4: Bram on the pier

**Setting:** The end of the pier at dusk. Bram mending a net under a swinging lamp. Elias sits on a crate beside him.

**Summary:** Elias asks instead of accusing. Bram is innocent: he can't sleep, so he checks the weather. The two quiet men understand each other.

**Script:**

> **Elias:** "Bram. You log into Mabel at night."
> **Bram:** "So?"
> **Elias:** "At 3am."
> **Bram:** "I can't sleep before a trip. Never could. I check the wind. The weather feed's on Mabel. Ines set it up for me."
> **Bram:** "Is that a crime now, Ministry?"
> **Elias:** "No. It's what I'd do."

> **Bram:** "The whole town thinks it's me, don't they."
> **Elias:** "Not the whole town."

> *Bram looked at him for a long moment.*

> **Bram:** "You and I are alike. People want answers from us we don't owe them."
> **Bram:** "...I'll tell you one thing I never told anyone. Years back, night fishing, I saw lights under the water. A ring of them. White. Not a boat."
> **Elias:** "What did you do?"
> **Bram:** "Went home. Didn't fish there again."
> **Elias (smiling):** "Then let's give them the right ones."

## Scene 4.5: Clearing Bram

**Setting:** The ferry office, night. Ama, arms crossed.

**Summary:** The backup from puzzle 4.1 pays off. In the original log, the messy rows weren't random: the semicolon rows are exactly the seven late runs. Someone typed them in by hand, and Mabel stamped each edit at 3:05, after Bram had logged out. The passenger lists on those runs are each one name short. Elias doesn't ask which names. Ama apologises to Bram, in her own way. Hook to the archive.

**Script:**

> **Elias:** "Ama. The rows with semicolons. The ones we cleaned."
> **Ama:** "What about them?"

> **Puzzle 4.10**
> **Task:** In the backup (`log.orig.csv`), which runs were written with `;`?
> **Solved:** *Seven rows. The seven late runs. Every one edited at 3:05.*

> **Elias:** "They weren't late. Someone changed them. By hand, in a hurry, with the wrong separator."
> **Ama:** *(reading the original rows)* "And the passenger lists on those runs don't match the tickets. One name short, every time."
> **Elias:** "Which names?"
> **Ama:** "Does it matter?"
> *He thought about it.*
> **Elias:** "No."
> **Elias:** "Bram logs in at 2:50 and out at 2:55. The ferry log changes at 3:05. He's already gone."
> **Ama:** "Then who changes it?"
> **Elias:** "Someone who isn't in these logs. Mabel only keeps a week of logins here. The older logs are archived."
> **Ama:** "The town hall basement. Where everything goes to be forgotten."

> **Ama (to Bram, the next morning):** "...I was wrong. The 7:10 will leave on time tomorrow. I'll make sure of it."
> **Bram:** "Hmph."

> *Chapter 4 complete.*
> *Tomorrow: the archive. Whatever happened at 3:05, it's buried in old logs.*

### Chapter 4 puzzles

`log.csv` is generated by `setup.sh` (about 13,000 rows). The seven tampered rows use `;`, which is why cleaning it first (4.2) hides the evidence, and why the backup (4.1) matters.

| # | Task | Answer / check | Lesson |
|---|---|---|---|
| 4.1 | Back up the log → `log.orig.csv`. | file identical to the original | `cp` before editing |
| 4.2 | Fix separators and times → `log_clean.csv`. | no `;`, all times `HH:MM` | `sed 's/;/,/g'`, `sed -E` |
| 4.3 | Route and delay of each run. | delay of a named run | `awk -F, '{print $3, $6}'` |
| 4.4 | Runs over 15 minutes late this month. | `7` | `awk` conditions |
| 4.5 | Passengers per route. | busiest route | `awk` arrays and sums |
| 4.6 | Average delay per route. | worst route | arrays for sum and count |
| 4.7 | One file per route, header on each. | files exist with header + right rows | `awk '{print > ($3".csv")}'` |
| 4.8 | Harbour report → `~/ferry/report.txt`. | file contents | `printf` |
| 4.9 | Who was logged in before late runs? | `bram` (red herring) | correlating logs |
| 4.10 | Which runs used `;` in the original? | the seven late runs, edited at 3:05 | `grep ';'` on the backup |

---

# Chapter 5: The Archive

**Tools:** `tar`, `gzip`, `zip` / `unzip`, `zcat`, `zgrep`, `file`

**Chapter summary:** Mayor Doyle lets Elias into the town hall basement. The old logs are buried in nested, mislabelled archives. In the rotated login logs, Elias finds the real 3:05 logins: user `rpost`. An account belonging to the post office. Rowan drops by, curious about what he found. Elias packs the evidence and says nothing yet.

## Scene 5.1: The Mayor's office

**Setting:** Mayor Doyle's office upstairs in the town hall. Cold tea. An official Brightline notice with the government seal, and the Upgrade Day readiness report on the desk, a pen resting on the signature line.

**Summary:** Introduces the Mayor in person and shows how close he is to signing. He grants access to the archive.

**Script:**

> **Mayor Doyle:** "Ah! Technician. Well, you see, I'd hoped to visit, but Upgrade Day, the forms, the... well. How is our Mabel?"
> **Elias:** "Better than people think."
> **Mayor Doyle:** "Now, now. The Brightline inspectors say she's on her last legs. Very thorough inspectors. Very polite. One must be polite back, you see."
> **Elias:** "Did Ines ever send you a letter about Mabel?"
> **Mayor Doyle:** "Ines? Yes, a short one. Asking me to be patient with Mabel. Very sweet."
> **Elias:** "May I see the old logs? In the archive?"
> **Mayor Doyle:** "The basement? Goodness. Nobody's been down there since... well. Here's the key. Mind the third step."

## Scene 5.2: The basement

**Setting:** The archive. Shelves of boxes, an old tape drive, a single bare bulb swinging. Elias's lantern makes the only warm light.

**Summary:** Archive puzzles: unwrapping a mislabelled, nested archive and searching compressed logs without unpacking them.

**Script:**

> *Everything the island forgot was down here. Including, he hoped, a few nights in March.*

> **Puzzle 5.1**
> *A box marked "LOGS, DO NOT LOSE". Inside, one file: `box.dat`.*
> **Task:** What kind of file is `box.dat`, really?
> **Solved:** *A zip file, wearing the wrong name.*

> **Puzzle 5.2**
> *Archives inside archives inside archives.*
> **Task:** Unpack the nested archive until you reach the logs.
> **Solved:** *Three layers deep: a zip, a tar, a compressed tar. Somebody didn't want these found.*

> **Puzzle 5.3**
> **Task:** List what's inside the old archive without extracting it. How many files?
> **Solved:** *Six months of rotated login logs.*

## Scene 5.3: The real 3:05

**Setting:** The terminal in the basement. The bulb flickers.

**Summary:** The key clue: the 3:05 logins belong to `rpost`, the post office.

**Script:**

> **Elias:** "Bram leaves at 2:55. Someone arrives at 3:05. Who?"

> **Puzzle 5.4**
> **Task:** Search the rotated logs, without unpacking them, for logins around 3:05. What is the username?
> **Solved:** *`rpost`. An account for the post office.*

> **Elias:** "Ferdinand can barely find the power button."

## Scene 5.4: A visitor

**Setting:** Footsteps on the stairs. Rowan appears at the bottom, holding two cups of tea.

**Summary:** Rowan checks what Elias has found. Elias reveals nothing. Tension under the friendliness.

**Script:**

> **Rowan:** "The Mayor said you were down here! Thought you might want tea. It's freezing."
> **Elias:** "That's kind of you."
> **Rowan:** "So... find anything interesting? In all this junk?"
> **Elias:** "Old logs. Mostly the weather."
> **Rowan:** "Ha. Of course. Bram's weather."
> **Rowan:** "You know, after Upgrade Day, Brightline does all this automatically. No basements. No boxes."
> **Elias (smiling):** "I like basements."

> *Rowan laughed, a little too long, and went back upstairs.*

> **Puzzle 5.5**
> *Evidence has a way of disappearing on this island.*
> **Task:** Pack the evidence into a dated archive.
> **Solved:** *Packed, dated, and copied to his home folder. Twice.*

> *Chapter 5 complete.*
> *Tomorrow: the weather station. Whatever is up there, it's still running.*

### Chapter 5 puzzles

| # | Task | Answer / check | Lesson |
|---|---|---|---|
| 5.1 | What kind of file is `box.dat`? | `zip` | `file` |
| 5.2 | Unpack the nested archive. | logs extracted | `unzip`, `tar -xf`, `tar -xzf` |
| 5.3 | Count files without extracting. | the count | `tar -tzf` |
| 5.4 | Who logs in at 3:05? | `rpost` | `zgrep` |
| 5.5 | Pack the evidence, dated. | archive holds 3 files | `tar -czf` |

---

# Chapter 6: The Weather Station

**Tools:** `ps`, `top`, `kill`, `crontab`, `/etc/passwd`, `passwd -l`, `chmod`, `chown`, `df`, `du`, `rc-service`, `ss`, `iptables`

**Chapter summary:** Elias climbs to the abandoned weather station in a storm, just as Ines meant to, carrying the fire axe from the lighthouse wall. The door is bolted from inside, so he breaks it down. The hut holds the Ministry's **relay monitor** for the island, and someone has been jamming it: a homemade program, `fogd`, flooding it with noise every night at 3:05, a disk stuffed with junk, the town clock broken, a hidden user, and a connection to an address that isn't on the Grid. The first puzzles are a **live incident**: `fogd` is running now, and Mabel is choking. He shuts it all down, restores the monitor, and Mabel recovers. The hidden user was created on March the twelfth, the day Rowan arrived. The monitor comes back online. The Ministry says thank you.

## Scene 6.1: The cliff path

**Setting:** Night, storm. A muddy path along the cliff edge, the dark forest on the inland side. Wind tearing at Elias's coat, the lantern swinging. Far below, the sea smashing on rocks. Above: the concrete hut, its anemometer spinning, and one small light in the window.

**Summary:** The most atmospheric scene in the game. Retracing Ines's steps. (The same path, and the forest beside it, are where Rowan runs in the finale.)

**Script:**

> *"I'm going up to the weather station tomorrow," Ines had written.*
> *Then her transfer came, and she never went.*

> **Elias:** "Let's finish your report, Ines."

> *The hut door was bolted. From the inside. Elias looked at the axe in his hand.*

> **Action:** Press **I** a few times to break the door. Wood splinters; lightning shows the room inside for a moment.

## Scene 6.2: The station

**Setting:** Inside the hut. Dust, rusted instruments, rain hammering the tin roof. In the corner, a rack with a Brightline seal: the relay monitor, its screen full of errors. Beside it, an old machine that shouldn't be there, fans screaming. Fresh footprints in the dust. Clean shoe prints.

**Summary:** The source of the tampering. The first two puzzles are a **live incident**: `fogd` is running *now*, and back at the lighthouse Mabel's lights go red one by one while he works (a small meter in the corner). If it runs out, Mabel stalls and he tries again from the start of the incident. The rest is calm sysadmin work.

**Script:**

> *Someone had been here recently. Someone with clean shoes.*

> **Puzzle 6.1**
> *The machine is so busy it can barely answer.*
> **Task:** Find the process eating the CPU.
> **Solved:** *`fogd`. A program to make fog. Homemade, and clever: it floods the monitor with so much noise that nothing gets through.*

> **Puzzle 6.2**
> **Task:** Stop it.
> **Solved:** *The fans slow. The hut goes quiet, except for the rain.*

> **Puzzle 6.3**
> *It'll be back at 3:05 unless he finds what starts it.*
> **Task:** Find the scheduled job that starts `fogd`.
> **Solved:** *A cron job. Every night at 3:05, five minutes before the monitor sends its report.*

> **Puzzle 6.4**
> **Task:** Remove the job.
> **Solved:** *No more fog at 3:05.*

## Scene 6.3: The hidden user

**Setting:** The terminal. A list of user accounts.

**Summary:** Elias finds the hidden account and locks it. Its creation date matches the day Rowan arrived.

**Script:**

> **Puzzle 6.5**
> **Task:** Find the account that shouldn't exist.
> **Solved:** *`rpost`. Created March 12th.*

> *March the twelfth. Marta's birthday. Nobody bought cake.*
> *The day the spring ferry brought the inspectors. And Rowan.*

> **Puzzle 6.6**
> **Task:** Lock the account.
> **Solved:** *Whoever `rpost` is, they're not getting back in.*

## Scene 6.4: Restoring the monitor

**Setting:** The terminal. Warnings scrolling: disk full, services stopped. Back at the lighthouse, in a quick cutaway, Mabel's LEDs flicker red; Tobias watching them, worried.

**Summary:** Cleaning up the damage and putting the monitor back. Mabel recovers. The player is proud of this.

**Script:**

> **Puzzle 6.7**
> *The disk is full. Something has been stuffing it with junk.*
> **Task:** Find what's filling the disk.
> **Solved:** *`/var/cache/fog`. Gigabytes of random noise, written every night over whatever the monitor had collected.*

> **Puzzle 6.8**
> **Task:** Free the space.
> **Solved:** *Room to breathe.*

> **Puzzle 6.9**
> *The town clock stopped at 3:05 every night. Its permissions were changed so it couldn't restart.*
> **Task:** Fix the town clock's permissions and restart it.
> **Solved:** *Far below, faintly through the storm, the town clock chimes.*

> **Puzzle 6.10**
> **Task:** Start the relay monitor again.
> **Solved:** *`mirrord`: running. The Brightline seal on the rack lights up white.*

> *Cutaway: the lighthouse. Mabel's red lights turn green, one by one. Tobias lets out a breath he's been holding for an hour.*

## Scene 6.5: Where the fog went

**Setting:** The terminal. One last question. The light in the hut flickers.

**Summary:** `fogd` wasn't only jamming; it was talking to someone. An address that isn't on the Grid. Elias blocks it, and doesn't look further.

**Script:**

> **Puzzle 6.11**
> *One question left. Who was this machine talking to?*
> **Task:** Find where `fogd` was connecting.
> **Solved:** *An address that isn't on the Grid. Not the island. Not the Ministry. Nowhere.*

> **Puzzle 6.12**
> **Task:** Block it.
> **Solved:** *Refused.*

> *He looked at the address for a moment longer than he needed to. Then he closed the window.*

> **Monitor screen:** *RELAY MONITOR 7-L: ONLINE. NIGHTLY REPORT RESUMED. THANK YOU, TECHNICIAN. ALWAYS ON.*

> *On the way out, he noticed something scratched into the doorframe, low down, where only a keeper with a lantern would look:*
> *"I. was here. Get proof. Get help. Trust the keeper."*

> *For Tobias, then, he thought. Not for him.*

*(Writer's note: this echoes the alley, "Be kind to him." In Story 1 both lines read as Ines looking after the new keeper. In Story 2 they read as one warning: she knew who the Ministry would send, and told Tobias to rely on himself, not on Elias.)*

> *Chapter 6 complete.*
> *Tomorrow: the report.*

### Chapter 6 puzzles

| # | Task | Answer / check | Lesson |
|---|---|---|---|
| 6.1 | Find the CPU-hogging process. | `fogd` | `top`, `ps aux --sort` |
| 6.2 | Stop it. | process gone | `kill` |
| 6.3 | Find what starts it. | the cron file | `crontab -l`, `/etc/cron.d` |
| 6.4 | Remove the job. | no cron runs `fogd` | editing cron |
| 6.5 | Find the hidden account. | `rpost` | `/etc/passwd` |
| 6.6 | Lock the account. | account locked | `passwd -l` |
| 6.7 | Find what's filling the disk. | `/var/cache/fog` | `df -h`, `du -sh` |
| 6.8 | Free the space. | usage under 70% | `rm` |
| 6.9 | Fix and restart the town clock. | service running | `chown`, `chmod`, `rc-service` |
| 6.10 | Start the relay monitor. | `mirrord` running | `rc-service ... start` |
| 6.11 | Where was `fogd` connecting? | an off-Grid address | `ss -tnp` |
| 6.12 | Block it. | rule in place | `iptables -A OUTPUT -d ... -j DROP` |

---

# Finale: The Report

**Tools:** `zgrep`, `awk`, `grep`, `sort`, `mail` (or `scp`)

**Finale summary:** Elias builds the case: a timeline from three logs. Every 3:05, every edited letter, every hand-edited ferry run, all `rpost`, all Rowan. He sends it to the Ministry. At dawn the officers come on the ferry, with the machines. **The player becomes Rowan** and runs, from the post office up through the town and into the forest, chased by the machines. He is caught. Elias watches the ferry take him from the lighthouse window. Rowan never comes back.

## Scene F.1: Building the case

**Setting:** The lighthouse, before dawn. Elias at the desk, lantern burning low. Mabel humming, healthy, all lights green. Tobias asleep on the cot by the stairs, a regulations booklet open on his chest.

**Summary:** The final puzzle sequence: combining everything into one timeline, then sending it.

**Script:**

> **Elias:** "They'll want a timeline. They always want a timeline."

> **Puzzle F.1**
> **Task:** List every `rpost` login from the archived logs, with times, into `~/case/logins.txt`.
> **Solved:** *Every one at 3:05. Every one on a ferry night.*

> **Puzzle F.2**
> **Task:** Find when Ines's letter was edited, and by which user.
> **Solved:** *`rpost`. The night before the Mayor received it.*

> **Puzzle F.3**
> **Task:** List the hand-edited ferry runs on the mornings after `rpost` logins, into `~/case/ferry.txt`.
> **Solved:** *Seven logins. Seven edited runs.*

> **Puzzle F.4**
> **Task:** Merge and sort everything into `~/case/timeline.txt`.
> **Solved:** *One page. Every night, in order. One name at the top.*

> **Puzzle F.5**
> **Task:** Send the report to the Ministry.
> **Solved:** *Sent.*

> **Wall screen (the lighthouse's own, which nobody ever turns off):**
> *REPORT 7-L/0312 RECEIVED. PERSON RESPONSIBLE: ROWAN ASHBY, POST OFFICE. OFFICERS DISPATCHED: 06:00 FERRY. THANK YOU, TECHNICIAN. ALWAYS ON.*

> *Behind him, Tobias was awake. He had been for a while.*
> **Tobias:** "Rowan? But Rowan's... he fixed my boots. On my first day. He..."
> **Tobias:** "Technician. What happens to him now?"

> *Elias turned the lantern down.*
> *He didn't answer.*

## Scene F.2: Dawn (switch to Rowan)

**Setting:** The pier at dawn, grey and still. The 06:00 ferry, on time for once. Officers in military-green coats step off, scanners in hand. Behind them, from the open cargo hold, something unfolds: two dark machines, many-armed, a ring of small white lights each, dragging themselves onto the boards. Then: the back room of the post office. Rowan at the window, watching them come up the street.

**Summary:** The point of view changes. For the only time in Story 1, the player controls someone else.

**Script:**

> *At 06:04, Rowan saw the green coats on the street. And the things behind them.*
> **Rowan:** "...So he found it."
> *He didn't sound angry. He sounded tired.*

> **Prompt:** *You are Rowan. Run.*

## Scene F.3: The run (playable as Rowan)

**Setting:** Side view, continuous: the post office's back door, the alley behind the bakery, the crooked street (officers turning at the top), the hill path, then **the forest**: tall dark pines in fog, roots and fallen trunks, the weather station's light far above. The machines come through the trees after him, arms tearing branches, white lights sweeping between the trunks.

**Summary:** Story 1's one big action scene, and it can't be won. Run (Shift) and jump (Space) over roots, trunks and gaps while the machines close in; arms slam down behind and ahead; the white lights find him and lose him. About a minute. Falling or getting caught early restarts a few seconds back, until the end of the forest, where the scene always ends the same way.

**Script:**

> *Up the alley. Past the bakery's back door, Marta's light just coming on.*
> *Up the hill. Into the trees.*

> *Behind him, the sound of something very heavy moving very carefully.*

> **Rowan (breathless, to himself):** "A month. I bought them a month. That's... that's something."

> *At the edge of the forest the ground ran out. Cliff. Sea. Nowhere left.*
> *The white lights came out of the fog, one ring, then the other.*

> *Far below, in the lighthouse window, a lantern was lit.*
> *Rowan looked at it for a long moment.*

> *Then the arms closed.*

## Scene F.4: The ferry

**Setting:** The lighthouse window, from inside. Elias standing, Tobias beside him. Below, the pier: the officers walking Rowan onto the ferry, his hands behind him. Ferdinand on the pier in his slippers. Marta in her doorway with no bread. The machines folding themselves back into the hold.

**Summary:** Story 1's ending, seen from where Elias stands. Quiet. Nobody explains.

**Script:**

> **Ferdinand (far below, to anyone):** "Where are they taking him? He's only a boy. Where are they taking him?"
> *Nobody answered him.*

> *The ferry left at 06:40. On time.*

> **Tobias:** "He'll come back, though. After they've asked him. Won't he?"
> **Elias:** "Your shift starts at seven, keeper."
> *Tobias looked at him for a long time. Then he picked up the lantern and went out to do his rounds.*

> *That afternoon, the screen in the square changed: UPGRADE DAY: 6 DAYS. READINESS REPORT: SIGNED.*

> *Elias took the evening boat. Bram didn't say a word the whole way across.*

> *Story 1, finale complete.*

### Finale puzzles

| # | Task | Answer / check | Lesson |
|---|---|---|---|
| F.1 | `rpost` logins → `~/case/logins.txt` | file contents | `zgrep` over rotated logs |
| F.2 | When and by whom was the letter edited? | `rpost` | log correlation |
| F.3 | Edited ferry runs → `~/case/ferry.txt` | file contents | `awk` join on dates |
| F.4 | Merge and sort → `~/case/timeline.txt` | file contents | `sort -m`, `sort -k` |
| F.5 | Send the report. | report sent | `mail` / `scp` |

---

# Epilogue: Day 2,240

**Setting:** The city. Elias's flat, 06:00. The wall screen. The coffee queue, the underground, the gates, Relay Hall 7. All exactly as before.

**Summary:** Elias goes back to his life. It's Chapter 0 again, shorter, and nothing has changed except one line on a screen, and one thing the player now knows.

**Script:**

> *Day 2,240. 06:00. Wake.*

> **Wall screen:** "Good morning, Technician. Commendation on file: Anomaly 7-L resolved. Always on."

> *Coat. Shirt. Tie. Armband.*
> *Coffee. Standard.*
> *Tap. Card. Proceed.*
> *Scan in. Forty faults. Don't read what passes through.*

> *He didn't.*

> *Rowan Ashby never came back to Lantern Isle.*

> **END OF STORY 1**

---

# Story 2: The Reveal

*Outline only. Story 2 is written after Story 1 is built.*

**Premise:** Story 1 played straight. Story 2 turns it over: the player learns what Brightline is, what the listening post was for, what Rowan was doing, and that Elias knew all along. Elias, who never fought anything, finally does, because Ines disappears.

**Beats:**
1. **The same day again.** The city loop, Day 2,3xx, playable. Small wrong things: a worker missing from the coffee queue; a name greyed out on the roster; an officer at the gate who checks Elias for too long.
2. **Ines disappears.** A message from Department 4-C: *"No technician of that name is registered."* Her personnel file, erased. The handwriting Elias knows, gone from every record.
3. **Reading what passes through.** Elias breaks his one rule. In Relay Hall 7 he opens the intercepts. The player learns what the listening posts copy, sees the **watch lists**, and finds Lantern Isle's: Ines. Fenna Lowe and old Pell, crossed out. Rowan Ashby, crossed out.
4. **The other reading.** Everything from Story 1 again, now true: `fogd` was flooding the listening post so the copies of his neighbours' letters never arrived. The edited ferry runs kept watched islanders off the lists. The line he cut from Ines's letter was Fenna's name. Rowan bought them a month.
5. **Elias knew.** A scene that makes it plain, without him saying it: his own report on the screen, and his hand not shaking.
6. **Back to Lantern Isle.** Elias returns. Tobias is the keeper now, and he hasn't forgotten. Marta still gives Elias bread, smaller. Ferdinand's letters to his sister have stopped. Ama has worked out the passenger lists.
7. **The ending (draft below):** the island meets in secret in the bakery; they choose to cut the cable; the storm; the **cable-layer** rises from the sea; the run; the fight at Mabel's terminal; the quiet afterwards, and the open questions.

**Open questions to keep open:** Is Rowan alive? Where is Ines? What is "the address that isn't on the Grid" that `fogd` was talking to, and that Mabel still calls at 3:05? Who is Elias, really?

---

# Story 2 opening: The City

*Moved here from the start of Story 1.* Story 2 begins after the epilogue: Elias is back in the city. **Now** the player sees the world (the machines, consent, the coats) and lives the repeating days. The same cards read completely differently after the island. (Day numbers below are from the old opening; set them after Day 2,240.)

## Scene P0.1: The world

**Setting:** The city, at dawn that never quite gets bright. Concrete towers in drizzle. Cables strung between every roof. On the towers, huge many-armed Brightline machines crawl slowly, laying new lines, tightening old ones, rings of small white lights where faces should be. Screens on every wall, all showing the same word.

**Summary:** The dystopia, before anything else. The octopus machines are everyday here: nobody looks up at them. (That's why, on the storm night, Elias recognises the one that rises from the sea.)

**Script:**

> *After the dark years, Brightline brought the light back.*
> *Light, and order, and safety. And the Grid, to keep it all connected.*

> *Every door. Every letter. Every step. Recorded.*
> *The machines keep the Grid growing. Nobody looks up at them anymore.*

> **ALWAYS ON.**

## Scene P0.2: The workers

**Setting:** A gate hall at shift change. Thousands of people in the same long black coat, white shirt, black tie, white armband, queueing at rows of turnstiles under harsh white light. Heads down. Tired, unhappy faces. Each gate beeps as a card is scanned. Above them, a screen: a date, a shift number, *ALWAYS ON.*

**Summary:** Everyone is Brightline staff, and every day is the same. The player should feel the repetition before they meet Elias inside it.

**Script:**

> *Everyone works for Brightline. Everyone wears the coat.*
> *Scan in. Work. Scan out. Sleep.*
> *Scan in. Work. Scan out. Sleep.*

> *Nobody complains. Complaints are recorded too.*


# Chapter 0: Day 2,191

**Tools:** `pwd`, `ls`, `cd`, `cat`, `head`, `wc -l`, `cut`, `sort`, `>`, simple `sed`, `ip a`, `ping`

**Chapter summary:** The player lives one ordinary day as Elias, start to finish: the alarm, the coat, the coffee queue, the underground train, the bus, officers checking cards at every turn, scanning in at Relay Hall 7, a queue of fault tickets in a real shell, a patch-room work order, and the long way home. Nothing happens. That's the point. It teaches the controls, the first commands and the first networking, and it lets the player feel the world before they're told anything about it. Then the days repeat, until one evening there's an envelope on the table.

**Design notes:**
- About 15–20 minutes. No failure states. Puzzles are the easiest in the game.
- **Officers** (Brightline officers: black coats, white armbands, black caps, a handheld scanner) appear at the station, on the platform, at the bus stop and at the Relay Hall gate. When one says "Card.", the player presses **I** to hold out Elias's card. A scan beep, a short wait, "Proceed." Sometimes they wave him through; sometimes they make him wait. It's never explained.
- **Queues** are real: at the coffee kiosk and at the fare gates, the player stands in line and steps forward when the person ahead moves. Walking past the line isn't allowed: an officer turns to look, and Elias steps back himself.
- Every worker NPC wears the same uniform. Faces are tired, heads down. Nobody speaks unless they have to.

## Scene 0.1: 06:00

**Setting:** Elias's flat. One room, grey light through a tall window, the city's screens glowing outside. A bed, a table, a chair, a wardrobe, a door. A wall screen showing the date and *ALWAYS ON.*

**Summary:** The first controls. Wake, dress, leave.

**Script:**

> *06:00. The wall screen lights up before the alarm finishes.*
> **Wall screen:** "Good morning, Technician. Day 2,191. Shift begins 07:00. Always on."

> **Prompt:** *[E] Wardrobe*
> *Coat. Shirt. Tie. Armband. The same as yesterday. The same as everyone.*

> **Prompt:** *[E] Door*

## Scene 0.2: The coffee queue

**Setting:** A narrow street between towers, drizzle, cables overhead. A coffee kiosk with one window and a queue of identical black coats. A screen on the kiosk: *STANDARD COFFEE. 1 CREDIT.* An officer at the corner, watching.

**Summary:** The first queue. The player steps forward as the line moves. One choice, which isn't one.

**Script:**

> *Eleven people ahead. Nobody talks.*

> **Kiosk worker:** "Card."
> **Elias:** *(holds it out)*
> **Kiosk worker:** "Standard coffee."
> **Elias:** "Is there anything else?"
> **Kiosk worker:** *(a long look)* "Standard coffee."

> *Above the roofs, one of the machines adjusted a cable, slowly, like a hand smoothing a sheet.*

## Scene 0.3: The underground

**Setting:** The station, deep underground. Escalators, tiled walls, harsh white light. A long queue at the fare gates; each gate beeps as a card taps. On the platform, glass screen doors, a countdown sign, a crowd in black coats standing exactly behind the yellow line. Two officers walking the platform.

**Summary:** Tap in (queue at the gates), a random card check, the silent ride.

**Script:**

> **Prompt:** *[E] Tap card*
> *Beep. The gate opens. Behind him, the next card is already tapping.*

> **Officer:** "Card."
> *Beep. A pause, longer than it should be.*
> **Officer:** "Proceed."

> *The train came exactly on time. It always did. The doors opened, the crowd stepped in, the doors closed. Nobody looked at anybody.*

> *Through the window, between stations, the tunnel walls were lined with cables. Every so often, something moved along them in the dark.*

## Scene 0.4: The bus

**Setting:** Street level again, a bus stop in the rain. A queue, an officer with a scanner checking every card before boarding. Inside: rows of identical seats, a screen showing the next stop and *ALWAYS ON.*

**Summary:** A short scene. One more scan, one more queue.

**Script:**

> **Officer:** "Card. Destination."
> **Elias:** "Relay Hall 7."
> **Officer:** "Proceed."

## Scene 0.5: Scan in

**Setting:** The gate hall at Relay Hall 7. Rows of turnstiles, the crowd from the opening scene, a giant screen. Officers at both ends.

**Script:**

> **Prompt:** *[E] Scan in*
> *Beep.*
> **Screen:** "TECHNICIAN ELIAS. 06:58. ON TIME. ALWAYS ON."

## Scene 0.6: The fault queue

**Setting:** Relay Hall 7. A long dim hall of identical relay racks, cold light, rows of technicians in black coats, one terminal each, nobody talking. Elias's desk: a terminal, a stack of printed tickets, a coffee going cold.

**Summary:** The first terminal puzzles, the easiest in the game, presented as work tickets. Plus one optional temptation.

**Script:**

> **Supervisor (on the screen):** "Technician. Forty faults in the queue. Fix them. Do not read what passes through."
> **Elias:** "Yes, supervisor."

> **Ticket 0.1**
> **Task:** Where are you? Print your working folder.
> **Solved:** *`/home/elias/shift`. Same as yesterday.*

> **Ticket 0.2**
> **Task:** List today's tickets, then read the first one.
> **Solved:** *"Relay 7-B dropping packets. Check last night's log."*

> **Ticket 0.3**
> **Task:** How many errors are in `relay.log`?
> **Solved:** *Two hundred and twelve. A quiet night.*

> **Ticket 0.4**
> **Task:** `roster.csv` lists today's shift. Show only the names column.
> **Solved:** *Forty names. He knew three of them to nod to.*

> **Ticket 0.5**
> **Task:** Sort the names and save them as `roster_sorted.txt`.
> **Solved:** *Alphabetical. The supervisor likes alphabetical.*

> **Ticket 0.6**
> **Task:** In `districts.csv`, the district code `D7` should be `D07`. Fix every line.
> **Solved:** *Two thousand lines, one command. The kind of work nobody notices.*

> **The folder that says "Do not open"** *(optional)*
> *In the ticket folder there's also `intercepts/`. A note on Ticket 0.6: "Ignore intercepts/. Do not open."*
> *If the player opens a file in it anyway:*
> *A few lines of a stranger's letter. "...tell Mother I'm fine. Don't write about the meeting. They read everything now..."*
> *Elias closes it. Nobody says anything. (Tracked: next day, the supervisor adds "Your curiosity rate is also noted.")*

## Scene 0.7: The patch room

**Setting:** A cold narrow room off the hall. A rack with a switch and a router, a patch panel, bundles of numbered cables. A printed work order on a clipboard.

**Summary:** Physical networking. The player patches cables in a small minigame, then checks the link from the terminal.

**Script:**

> **Work order:** *"Relay 7-B. Connect SW2 port 3 → R1 eth1. SW2 port 4 → R1 eth2. Verify link. Do not improvise."*

> **Minigame:** click a port on the switch, then a port on the router. Right ports click in and a small green LED lights; wrong ports spark and pop back out.

> **Ticket 0.7**
> **Task:** Check the router's links are up.
> **Solved:** *`eth1` and `eth2`: UP.*

> **Ticket 0.8**
> **Task:** Ping relay 7-B at `10.7.0.1`.
> **Solved:** *Four replies. Zero loss. The hall's lights didn't change. Nothing ever did.*

## Scene 0.8: Scan out

**Setting:** The same gates, the same bus, the same underground, now in reverse and at night. Faster: the player walks, scans, sits, and the scenes cut quickly.

**Script:**

> **Screen:** "TECHNICIAN ELIAS. 19:00. SHIFT COMPLETE. ALWAYS ON."
> *Scan. Bus. Card. Proceed. Tap. Train. Tap. Street.*
> *The kiosk was closed. The queue was already forming for the morning.*

## Scene 0.9: Sleep

**Setting:** The flat. Night. The wall screen dims.

**Script:**

> *19:40. Soup. The same soup.*
> **Wall screen:** "Rest well, Technician. Day 2,192 begins at 06:00."
> **Prompt:** *[E] Sleep*

## Scene 0.10: The same

**Setting:** Story cards over the flat, the gates and the hall, faster each time.

**Script:**

> **DAY 2,192**
> *Wake. Coat. Coffee. Tap. Card. Proceed. Scan. Faults. Don't read. Scan. Soup. Sleep.*

> **DAY 2,193**
> *Wake. Scan. Work. Scan. Sleep.*

> **DAY 2,194**
> *The same.*

> *And then, on a Tuesday, something came that wasn't the same.*

### Chapter 0 puzzles

| # | Task | Answer / check | Lesson |
|---|---|---|---|
| 0.1 | Print your working folder. | `/home/elias/shift` | `pwd` |
| 0.2 | List the tickets and read the first. | keyword in ticket 1 | `ls`, `cat` |
| 0.3 | Count errors in `relay.log`. | `212` | `grep -c` or `grep \| wc -l` |
| 0.4 | Names column of `roster.csv`. | number of names | `cut -d, -f2` |
| 0.5 | Sorted names → `roster_sorted.txt`. | file contents | `sort`, `>` |
| 0.6 | `D7` → `D07` in `districts.csv`. | no `,D7,` left | `sed 's/,D7,/,D07,/'` |
| — | *(optional)* Open `intercepts/`. | sets `curious` flag | `cat` |
| 0.7 | Check the links are up. | `eth1`, `eth2` UP | `ip a` / `ip link` |
| 0.8 | Ping relay 7-B. | ping succeeds | `ping -c 4 10.7.0.1` |

**How the network part works (implementation):** the patch panel is a game minigame. When it's finished, the hidden checker (on the second serial port) creates two `dummy` interfaces named `eth1` and `eth2` inside Linux, gives one the address `10.7.0.1`, and brings them up. So `ip a` really shows them UP, and `ping 10.7.0.1` really answers. Before the cables are patched, both commands show nothing and fail. (Check that the Alpine kernel includes the `dummy` module; if not, use a second address on `lo` instead.)

**New art for Chapter 0** (side-view playable rooms, like the lighthouse rooms; plus NPC sprites):
- Rooms: the flat, the coffee kiosk street, the station (gates and platform), the train carriage, the bus, the Relay Hall gate hall, Relay Hall 7 (desk), the patch room.
- NPCs: **worker** (the uniform, tired face, head down; 2–3 small variations) and **officer** (the uniform plus a black peaked cap, a handheld scanner, standing straight). Prompts below.

**Worker NPC** (PixelLab, same settings as the cast):
> very small head, head is one-eighth of total body height, average-height adult, realistic adult proportions, long legs, long black coat worn open over a white shirt and black tie, white armband, dark trousers, black shoes, tired unhappy expression, head slightly down, shoulders slumped, standing still, dark muted palette, low light, moody, subtle rim light, pixel art

**Officer NPC:**
> very small head, head is one-eighth of total body height, tall adult, realistic adult proportions, long legs, long black coat buttoned closed, white armband, black peaked cap, black leather gloves, holding a small handheld scanner, cold expressionless face, standing very straight, dark muted palette, low light, moody, subtle rim light, pixel art

---

# Story 2: draft scenes carried over

*These were written for an earlier version of the story and will be reworked for Story 2: Rowan is gone (his confession scenes are removed), Elias returns as the man who reported him, and Tobias is the keeper. Kept here so nothing is lost.*

## Draft: The Meeting in the Bakery

**Tools:** `zgrep`, `awk`, `grep`, `sort`

**Finale summary:** Upgrade Day is three days away. The keeper builds a timeline from three logs, then asks Marta to gather the town where Mabel can't hear: the bakery, after dark, terminal unplugged, ovens roaring. He presents the evidence. Rowan confesses. Then the keeper tells them what Ines found: Mabel can run the island alone, if the cable is cut. It would mean no ferry, no supplies, no word from the mainland, and Brightline would know exactly who did it. The town decides together. They choose to cut it.

### Scene F.2: After dark

**Setting:** The bakery at night. Shutters closed. The order terminal unplugged, its cable coiled on the counter. Ovens roaring to cover voices. The whole town squeezed between the shelves: Marta, Ferdinand, Ama, Bram, the Mayor with his teacup, Rowan near the back. Outside, the screen in the square: UPGRADE DAY: 3 DAYS.

**Summary:** Not a vote. Nobody gave them one. A town choosing, in secret, whether to ask permission at all.

**Script:**

> **Marta:** "Everyone's here, love. Terminal's unplugged. Ovens are loud. Say what you came to say."
> **Mayor Doyle:** "Now, now. Well, you see, I'm not sure this is... Brightline doesn't like meetings it doesn't know about."
> **Elias:** "That's why we're having it here."

> **Elias:** "Mabel isn't failing. She's been used to listen to you. Every letter, every order, every ferry ticket. Copied at 3:05 and sent to the Ministry."

### Scene F.3: The evidence

**Setting:** The keeper by the ovens, holding a few printed pages. The timeline. Faces lit orange.

**Summary:** The player chooses the three pieces of evidence that prove the case. The right three trigger the confession.

**Script:**

> **Elias:** "Every late ferry, every lost letter, every stopped clock happened at 3:05 in the morning."

> **Choose three pieces of evidence:**
> - *The `rpost` logins at 3:05.* ✔
> - *Ines's letter, edited by `rpost`.* ✔
> - *The hidden account, created on March the twelfth.* ✔
> - *Bram's logins at 2:50.* (Wrong; **Bram:** "Not me again, Ministry.")
> - *The order from `nobody`.* (Not enough on its own.)

> **Elias:** "The account is called `rpost`. It was created on March the twelfth."
> **Marta:** "My birthday... the spring ferry..."
> **Elias:** "It logged in from the weather station every night at 3:05, and reported to Brightline."
> **Elias:** "And it deleted three words from a letter Ines wrote to you, Mayor. 'Don't sign anything.'"

> *The Mayor slowly put down his teacup.*

### Scene F.5: What Ines found

**Setting:** The bakery. The ovens ticking down. Rain on the shutters.

**Summary:** The real choice. The keeper explains what Mabel is, and what cutting the cable would cost. The town decides. The keeper doesn't push.

**Script:**

> **Elias:** "There's one more thing. Ines didn't only find the listening post. She found what Mabel is."
> **Elias:** "Under everything Brightline put on her, she's the island's old machine. From before the Grid. She can run the ferry, the mail, the clock, the bakery, on her own. With the cable cut."
> **Mayor Doyle:** "...Cut? From the mainland?"
> **Ama:** "The ferry runs on Brightline's schedule. Supplies, fuel, medicine. If we cut the cable, nothing comes."
> **Ferdinand:** "My sister writes to me from the mainland. Every month. For forty years."
> **Bram:** "And if we don't cut it, in three days a ship takes Mabel away, puts a box in her place that nobody can open, and they listen to us forever."
> **Ama:** "Cutting a Grid line is treason. You all know that. I want it said out loud before anyone raises a hand."

> **Marta:** "Keeper. What do *you* think we should do?"
> **Elias:** "I think it isn't mine to decide. I'm the one who'd cut it. You're the ones who'd live with it."

> *For a long time, the only sound was the rain.*

> **Mayor Doyle:** "Well. You see." *He took the readiness report out of his coat. His hands were shaking.* "I don't think I want to sign anything."

> *He tore it in half. Then Marta took the halves and fed them to the oven, and one by one, every hand in the bakery went up. Bram's first. Ferdinand's last.*

> **Elias:** "Tonight, then."

---

## Draft: The Storm Night

**Tools:** `ip link`, `iptables` (or `nft`), `ss`, `ps`, `kill`

**Summary:** The same night, in the worst storm of the year, the keeper cuts the island off the Grid: first from Mabel's terminal, then for real, with the fire axe, at the shore junction where the sea cable comes ashore. Brightline answers within the hour. The **cable-layer** rises out of the sea below the cliff to wire the island back in by force. The keeper runs for the lighthouse and fights it from Mabel's terminal while it tears at the walls.

### Scene S.1: Cutting the cable

**Setting:** The console room, midnight. Rain on the window. Then the shore junction: a concrete hut at the foot of the cliff, waves smashing over the step, a thick black cable running out of the floor into the sea.

**Script:**

> **Puzzle S.1**
> **Task:** Take the island's sea-cable link down on Mabel.
> **Solved:** *Every light on the desk blinked once. Then, for the first time in forty years, nothing was passing through.*

> **Puzzle S.2**
> **Task:** Make sure nothing from the mainland address range can reach Mabel again.
> **Solved:** *Refused. All of it.*

> **Elias:** "Software can be undone. Let's make it the other kind."

> *At the shore junction, he lifted the axe.*
> **Action:** Press **I** to cut the cable. Three strokes. Sparks, then dark.

> *The island went quiet in a way it had never been quiet before.*

### Scene S.2: Something in the water

**Setting:** The foot of the cliff. Rain sideways. The lighthouse beam sweeping. Below, the sea is wrong: it's rising in a dome.

**Script:**

> *The sea rose up like something taking a breath.*
> *Arms came out of it first. Long, black, jointed. Then a body, streaming water, and a ring of cold white lights.*

> **Elias:** "...Always on."

### Scene S.3: The run

**Setting:** The cliff path, side view. The keeper running right, up toward the lighthouse. Behind him, the cable-layer's arms slam onto the path and drag it into the sea.

**Summary:** The game's one big action scene. Run (Shift) and jump (Space) along the crumbling path; arms crash down behind and ahead; lightning shows the gaps. About 40 seconds. Falling or getting caught restarts a few seconds back. No game over.

**Script:**

> *Halfway, a torch light came through the rain toward him. Someone running the other way, toward the danger.*
> **Bram:** "MINISTRY! This way! I saw it from the pier!"
> **Elias:** "Bram, get inside!"
> **Bram:** "After you!"

> *They reached the lighthouse door together. Something huge hit the cliff below, and the whole tower shook.*

### Scene S.4: Mabel under attack (live incident)

**Setting:** The console room. Emergency lighting. The cable-layer's arms clamp onto the tower outside, visible through the barred window. Bram holding the door shut. On Mabel's screen: the machine has spliced a new line straight into the lighthouse and is trying to take her over.

**Summary:** The final live incident, and the hardest. A meter shows how much of Mabel the machine has taken.

**Script:**

> **Bram:** "Whatever you're going to do, lighthouse, do it now!"

> **Puzzle S.3**
> **Task:** Find the new connection to Mabel that shouldn't be there.
> **Solved:** *A link from the machine itself, on a line that didn't exist an hour ago.*

> **Puzzle S.4**
> **Task:** Find and kill the process it started on Mabel.
> **Solved:** *`gridlink`. Gone. The meter stops climbing.*

> **Puzzle S.5**
> **Task:** Block it and take its new link down, so it can't reconnect.
> **Solved:** *The machine tries again. And again. Refused.*

> *Outside, the ring of white lights flickered. The arms loosened. The cable-layer, cut off from both ends, slid slowly back down the rocks and into the sea.*

> **Bram:** "...Is it gone?"
> **Elias:** "It's disconnected."
> **Bram:** "That's not what I asked."

> *The keeper didn't answer.*

### Storm night puzzles

| # | Task | Answer / check | Lesson |
|---|---|---|---|
| S.1 | Take the sea-cable link down. | interface down | `ip link set ... down` |
| S.2 | Block the mainland range. | rule in place | `iptables -A INPUT -s ... -j DROP` |
| S.3 | Find the connection that shouldn't be there. | the machine's address | `ss -tnp` |
| S.4 | Kill the process it started. | `gridlink` gone | `ps`, `kill` |
| S.5 | Block it and take its link down. | rule + interface down | `iptables`, `ip link` |

---

## Draft: Epilogue, The Quiet

**Setting:** The weeks after the storm. Grey, still days. The screen in the square is dark. The sea is very calm.

**Summary:** The case is closed, and the island is free, or seems to be. Then the questions start, one by one, and none of them is answered. No festival. No celebration. Just a town learning what quiet costs, and a keeper who knows more than he says.

### Scene E.1: No ferry

**Setting:** The empty pier, morning. Ama on the end of it with her clipboard, looking at the empty berth.

**Script:**

> **Ama:** "Day nineteen. No ferry."
> **Elias:** "Are you writing it down?"
> **Ama:** "Someone should."

> *At the bakery, Marta still gave him a loaf every morning. A little smaller each week. She never mentioned it, so neither did he.*

> *Rowan was at the post office every day, fixing the mail system line by line. Ferdinand let him. They didn't talk much. Nobody knew if that meant he'd been forgiven.*

### Scene E.2: A letter from Ines

**Setting:** The post office. Ferdinand holding an envelope, frowning at it.

**Script:**

> **Ferdinand:** "This was in the box this morning. No stamp. No ferry. Where was I? Ah yes. It's for you."

> **Note (Ines):**
> *Elias,*
> *I heard what you did. Stay disconnected. Whatever they offer, whatever they send, don't plug her back in.*
> *I'm safe. Don't come looking for me.*
> *Tell Marta the bread was always too good for me.*
> *— I.*

> *Her handwriting. Every loop of it.*
> *Dated the day after the storm. On an island no boat had reached in weeks.*
> *And Marta's bread: Ines had left before Marta ever baked for the keeper. How would she know?*

> *He read it three times. Then he folded it carefully and put it in his coat.*

### Scene E.3: 3:05

**Setting:** The console room, night. Mabel's lights green. The keeper at the desk, the screen the only light.

**Script:**

> *He checked every night. Old habit.*

> **Puzzle E.1**
> **Task:** At 3:05, list Mabel's open connections.
> **Solved:** *One. Outgoing. To an address that wasn't on the island, and wasn't on the Grid either. Ines's logbook had mentioned "the other address" once. Only once.*

> *It lasted eleven seconds. Then it closed.*

> *His hand rested on the keyboard for a long time.*
> *He didn't cut it.*

### Scene E.4: The file

**Setting:** The same night. A folder on Mabel he hasn't opened before, in a corner of the disk Brightline's software used to own.

**Script:**

> **Puzzle E.2**
> **Task:** Recover the deleted file in Brightline's old maintenance folder.
> **Solved:** *A Brightline personnel record. Field technician. First name: ELIAS. Status: ACTIVE. Every other field was blank. No surname. No photo.*

> *The keeper looked at it for a while.*
> *Then he closed the terminal, turned the lantern down, and never mentioned it to anyone.*

### Scene E.5: The last question

**Setting:** Dusk, outside the lighthouse door. Marta with a basket. The beam starting to turn. The sea flat and grey.

**Script:**

> **Marta:** "Bread. Smaller again, sorry, love."
> **Elias:** "It's perfect, Marta."
> **Marta:** "Now. Once and for all. Where are you from, keeper?"

> *He looked out at the water.*
> *He didn't answer.*

> *The beam swept across the sea. And far out, under the surface, for a moment, a ring of small white lights blinked back.*

> *Then the beam moved on, and the sea was dark again.*

> **THE END**

---

## The clue trail: two readings

Every clue in Story 1 is real, and every one means something else in Story 2. The player should be able to replay Story 1 and see both.

| Where | Clue | Story 1 reading | What it really was (Story 2) |
|---|---|---|---|
| Ch. 0 | "Don't read what passes through." | A dull rule for a dull job | Elias's whole life, and the thing he finally breaks |
| Ch. 0 | The optional `intercepts/` folder | A curiosity, best left alone | What the listening posts are for |
| Prologue | Ines reports the 3:05 activity, then is transferred | A good technician doing her job | Her report is what got Rowan caught, and her transfer was the start of her disappearing |
| Ch. 1 | *"Mabel isn't broken. She's being used."* | By a saboteur | By Brightline |
| Ch. 2 | Every rye order sent twice | Something interfering with Mabel | Rowan's fog colliding with the listening post's copies |
| Ch. 2 | 40 sourdough for `nobody` at 3:04 | A saboteur testing the system | Rowan testing whether anyone audits the records |
| Ch. 3 | A sentence cut from Ines's letter | Tampering with official correspondence | Rowan cutting Fenna Lowe's name out of a report |
| Ch. 4 | Hand-edited ferry runs, one name short each | Sabotage of the ferry | Rowan keeping watched islanders off the passenger lists |
| Ch. 4 | Elias: "Which names?" / "No." | A professional staying on task | A man choosing not to know |
| Ch. 5 | `rpost` logins at 3:05 | The culprit's account | The protector's account |
| Ch. 6 | `fogd` flooding the monitor; `/var/cache/fog` | Sabotage of a Ministry relay monitor | Noise written over everyone's copied letters |
| Ch. 6 | `mirrord` restored, "Thank you, Technician" | The job done well | The player rebuilt the listening post |
| Ch. 6 | `fogd` talking to an address not on the Grid | A loose end, blocked | Someone outside Brightline. Unanswered. |
| Ch. 6 | "Trust the keeper." | Advice for Tobias | Ines warning her successor about the man the Ministry would send |
| Finale | Rowan: "I bought them a month." | Nonsense from a cornered man | Exactly what he did |
| Finale | Tobias: "What happens to him now?" | A nervous question | The only question that mattered. Elias doesn't answer. |

## What really happened

The truth behind Story 1, for the writer. The player learns most of it in Story 2.

1. **Lantern Isle is a Brightline department.** Every night at 3:05, the relay monitor at the weather station (`mirrord`, a listening post) copies the island's mail, orders and logs to the Ministry, with a short **watch list** of names.
2. **March 12th:** inspectors arrive to present Upgrade Day: a sealed unit to replace Mabel, so the listening can never be interfered with. Rowan arrives the same day. The inspectors recruit him to inform, for a mainland permit. He agrees, and does the opposite.
3. **Spring:** Rowan creates `rpost`, revives the old machine in the weather station, and installs `fogd`: every night at 3:05, five minutes before the monitor sends, it floods the copies with noise. Mabel chokes on it; the clock stops; orders double. Everyone blames her age.
4. **The list:** when Fenna Lowe and old Pell appear on the watch list, Rowan edits them off the ferry passenger lists, so the officers waiting on the mainland don't find them, and cuts Fenna's name out of Ines's routine report. He's buying time.
5. **Ines,** a good technician, sees the 3:05 activity and reports it, as procedure says, before she understands what it is. She has also found Mabel's old core, and noticed the login only comes on passenger-list nights; she keeps that out of the report and in her notebook. A week later she is transferred to 4-C. On her last night she meets Elias in the Saltgate alley, gives him the keys and the notebook, and starts to warn him ("The island isn't—") but is interrupted. She leaves on the 05:30 train.
6. **The Ministry sends Elias,** who knows exactly what Brightline is and what reports lead to. He finds Rowan, restores the listening post, and sends the report. Rowan is taken. He never comes back.
7. **Six days later,** the readiness report is signed. Story 2 begins months later, when Ines disappears.

## The open questions

Left unanswered on purpose, across both stories. The writer should privately decide each answer so the hints stay consistent.

| Question | Clues the player gets |
|---|---|
| **Who is Elias, really?** | He knows what reports lead to and files them anyway. He trained with Ines. He never says where he's from. In Story 2: an ACTIVE technician record with no surname. |
| **Is Rowan alive?** | "Never came back." Nothing else, ever. |
| **Where is Ines?** | Transferred to 4-C in Story 1; last seen in the Saltgate alley, leaving on the first train; erased in Story 2. |
| **What is the address that isn't on the Grid?** | `fogd` talked to it (Ch. 6). Mabel still calls it at 3:05 in Story 2's ending. |
| **What is Mabel?** | Older than the Grid. She can run the island alone. Her lights "blink back". |
| **Was it worth it?** | Nobody on the island says. |


# Cut scenes

*Kept for reference, not in the game.*

## Scene P0.5: Ines's report

**Setting:** The console room in the lighthouse, 3:05 in the morning. Ines at the desk, a dark silhouette against the monitor and the rainy window. Mabel's LEDs flicker red.

**Summary:** A short cold open. Ines sees the 3:05 activity, does what a good technician does, and reports it. A week later her transfer comes through, and she leaves on the ferry like anyone changing departments. Nothing mysterious. It's why Elias is sent.

**Script:**

> *3:05 a.m. Again.*

> *A line scrolls up the screen: a login from the weather station. A machine that has been dead for years.*

> **Ines:** "There you are."
> **Ines:** "Someone's in you, Mabel."

> *She opened the anomaly form. Location. Time. Suspected tampering.*
> *Her cursor rested on SEND for a long time.*

> *She sent it.*

> *A week later, the transfer order came, as they do. Department 4-C, effective Monday.*
> *She wrote a note for the next keeper, left her logbook where a keeper would look, and walked down to the morning ferry with one bag.*
