// Rooms other than the lighthouse. Each room is data: how wide it is, what can be used (things),
// and doors to other rooms (exits). Placeholder drawing until each room has its art.
//
//   things: { name: { x, label } }             E here -> main.js onInteract(name)
//   exits:  { name: { x, to, at, label } }     E here -> fade to room `to`, arriving at x = `at`
//   spawn:  x where Elias appears if no door was used
//   lane:   [up, down] px he can walk up the screen (into the room) / down it (towards us) from the floor line,
//           fitted to the painted floor (game.js LANE is the default)
//   lantern: does he carry the lantern here? (only on the island)
//   people (see npcs.js):
//     queue:   { thing, side, size, spawnX, leaveX }   a line in front of a thing; newcomers come from spawnX,
//                                                     the served walk off to leaveX
//     npcs:    [{ type, x, view, face, patrol, check, z }]  view: east | se | sw | back | backl
//                                                     z: 0 front line ... 1 as far up the lane as it goes
//                                                     check: an officer who stops Elias ("Card.")
//     walkers: n                                     commuters crossing between the doors
//     sway:    the floor moves (train, bus)
//   bg: true  painted background in public/rooms/<room>.png (420-542 x 180, feet on FLOOR); else placeholder boxes
//       "name" uses public/rooms/<name>.png (two rooms can share art)
//   journey: the opening (clock + money HUD, time runs)    screen: { x, y, w, rows } a departures board drawn there
//   thing.platform: n  a train gate: an officer checks the ticket   ride: ms on the train before it arrives

export const CITY_ROOMS = {
  // The training drill, the day before the journey: Relay Hall 7 after hours (the same hall Story 2 shows full).
  training: { lane: [8, 4],
    title: "Relay Hall 7", width: 542, spawn: 34, bg: "relayhall", journey: true, noBag: true, wall: 0x262a30, floor: 0x17181b,
    things: { supervisor: { x: 120, label: "Supervisor", reach: 44 }, locker: { x: 505, label: "Equipment locker" },
              rack: { x: 432, label: "Rack 7: the tag" }, console: { x: 300, label: "Relay console" } },
    npcs: [{ type: "supervisor", x: 120, face: -1 }],                 // in the floor coveralls
    exits: { office: { x: 16, to: "office", at: 40, label: "Office floor", gate: true } },   // once the tag's read (main.js canExit)
    triggers: [{ id: "tr_brief", x: 92 }],
  },
  // The office floor (the city act): rows of cubicles, his desk (41) with the day's ticket in the tray, colleagues
  // at theirs, the supervisor's glass office at the far end. Placeholder art until the painting comes.
  office: { lane: [10, 4],
    title: "Relay Hall 7 · office floor", width: 540, spawn: 40, wall: 0x2a2e33, floor: 0x191b1e,
    things: { home: { x: 62, label: "Coat rack: home" }, hale: { x: 160, label: "Hale", reach: 36 },
              desk: { x: 262, label: "Desk 41" }, supervisor: { x: 462, label: "Supervisor", reach: 44 } },
    exits: { hall: { x: 16, to: "relayhall", at: 500, label: "Relay hall" }, canteen: { x: 524, to: "canteen", at: 60, label: "Canteen" } },
    npcs: [{ type: "worker", x: 160, view: "back" }, { type: "worker_woman", x: 330, view: "backl" },
           { type: "worker_oldman", x: 392, view: "back" }, { type: "supervisor", x: 462, face: -1 }],
    walkers: 1,
  },
  // Lunch: the canteen coffee queue (a breather between the two desks; no shell).
  // A real line forms at the counter (queue): people join, shuffle up, are served and leave by the door, so it
  // moves. Elias must wait his turn to tap his card. Voss is the regular the player will miss in Story 2.
  canteen: { lane: [16, 4],
    title: "Canteen", width: 420, spawn: 72, bg: true, journey: true, noBag: true, wall: 0x2b2f35, floor: 0x191b1f,
    things: { voss: { x: 130, label: "Voss", reach: 40 }, counter: { x: 396, label: "Coffee counter", reach: 48 } },
    exits: { floor: { x: 42, to: "office", at: 500, label: "Back to the floor" } },
    queue: { thing: "counter", side: "left", size: 4, spawnX: 54, leaveX: 20 },   // the line runs left from the counter
    npcs: [{ type: "worker", x: 130, view: "se" }, { type: "worker_woman", x: 166, view: "se" },
           { type: "officer", x: 250, patrol: [210, 345] }],
    wallscreen: { x: 283, y: 64, size: "9px", color: "#0a1712", shadow: { x: 1, y: 1, color: "rgba(190,230,215,0.55)", blur: 1 },
                  lines: ["CONSENT\n99.8%", "UPGRADE\nDAY", "ALWAYS\nON"], period: 2000 },   // two lines on the panel (centre x283 y40-77); light glow shadow lifts the dark text
    triggers: [{ id: "lunch_a", x: 100 }, { id: "lunch_b", x: 205 }, { id: "lunch_c", x: 300 }],
  },
  // The manifest desk (W2): the same relay hall, the sorting desk with the CRT at its centre.
  manifest: { lane: [6, 3],
    title: "Relay Hall 7", width: 545, spawn: 40, bg: true, journey: true, noBag: true, wall: 0x262a30, floor: 0x17181b,
    things: { supervisor: { x: 72, label: "Supervisor", reach: 44 }, desk: { x: 288, label: "Manifest desk" } },
    npcs: [{ type: "supervisor", x: 72, face: -1 }, { type: "worker", x: 430, view: "back" }],
  },
  // --- the journey (opening): Central Station -> gates -> the train to the coast -------------------
  concourse: { lane: [12, 4],
    title: "Central Station", width: 420, spawn: 120, bg: true, journey: true, luggage: true, wall: 0x2c3036, floor: 0x1a1c1f,
    things: { counter: { x: 55, label: "Ticket counter" }, kiosk: { x: 160, label: "Kiosk: coffee, papers" },
              board: { x: 278, label: "Departures" }, bench: { x: 380, label: "Sit and wait" } },
    exits: { gates: { x: 410, to: "gates", at: 30, label: "Gates" } },
    queue: { thing: "counter", side: "right", size: 2, spawnX: 410, leaveX: 410 },   // the line runs right from the windows
    walkers: 3,
    npcs: [{ type: "officer", x: 320, patrol: [300, 345], check: true }],
    screen: { x: 239, y: 60, w: 82, rows: 3, painted: { x: 236, y: 57, w: 87, h: 27, color: 0x16130e }, compact: true },   // live rows over the painted board
  },
  gates: { lane: [8, 3],
    title: "Gates", width: 511, spawn: 40, bg: "gatehall", journey: true, luggage: true, wall: 0x2c3036, floor: 0x1a1c1f,
    things: { gate1: { x: 242, label: "Gate 1", platform: 1 }, gate2: { x: 323, label: "Gate 2", platform: 2 },
              gate3: { x: 403, label: "Gate 3", platform: 3 } },
    exits: { concourse: { x: 30, to: "concourse", at: 410, label: "Concourse" } },
    queues: [1, 2, 3].map((n) => ({ thing: `gate${n}`, gate: n, side: "left", size: 3, spawnX: 30, through: true })),
    npcs: [{ type: "officer", x: 482, face: -1 }],
    screen: { x: 262, y: 49, w: 128, rows: 3, light: true, noTitle: true },   // a short screen: no heading, three trains   // drawn on the big screen in the art
  },
  express: { lane: [0, 3],
    title: "Train", width: 420, spawn: 150, bg: "train", journey: true, luggage: true, sway: true, ride: 9000,
    npcs: [{ type: "worker_oldman", x: 70, view: "se" }, { type: "worker_woman", x: 260, view: "sw" }, { type: "worker", x: 372, face: -1 }],
  },

  // --- Saltgate, the night before the crossing ---------------------------------------------------------
  // rain: rain falls over the room   night: everything darker
  // triggers: [{ id, x }] fire once when he walks past x   figures: [{ id, x, ... }] people drawn by hand (Ines)
  // exit.sneak: an officer facing him stops him going through   exit.gate: main decides if he may go (canExit)
  saltgate: { lane: [8, 4], fx: { mist: { y: [130, 176], amount: 1.8, strength: 2, wind: 2.4, gust: 2.6, roll: 2.2 } },   // off the sea: blown
    title: "Saltgate station", width: 420, spawn: 70, bg: true, journey: true, rain: true, night: true,
    wall: 0x23272c, floor: 0x15171a,
    exits: { town: { x: 405, to: "saltgate_street", at: 30, label: "Town" } },
    umbrellas: true,                                               // the rain: everyone here holds an open umbrella
    // the old woman walks up to him, hands him the note, then walks on down the platform (main.js); gone on later visits
    locals: true,                                                  // Saltgate's own people, not the city's office workers
    npcs: [{ type: "oldwoman_town", x: 262, view: "sw", id: "notewoman", unless: "note" },
           { type: "youth", x: 118, view: "se", z: 1 },            // waiting in the shelter, hood up
           { type: "fishwife", x: 300, view: "back", z: 1 },       // at the rail, looking at the sea
           { type: "officer", x: 372, face: -1 },                  // by the gate to town, watching the platform
           // the crowd waiting for the same last train: at the rail, under the shelter, along the platform
           { type: "docker", x: 34, view: "se", z: 0.5 },           // by the platform's end, collar up
           { type: "fisherman", x: 96, view: "back", z: 1 },        // at the rail, watching the water
           { type: "sailor", x: 150, view: "sw", z: 0.6 },          // at the shelter's edge, out of the worst of it
           { type: "oldwoman_town", x: 196, view: "back", z: 0.9 }, // at the rail
           { type: "fishwife", x: 228, view: "se", z: 0.2 },        // waiting, basket on her arm
           { type: "docker", x: 332, view: "sw", z: 0.7 },          // stamping his feet against the cold
           { type: "youth", x: 352, view: "back", z: 1 }],          // at the rail, near the gate
    walkers: 3,                                                    // people coming in from town and walking the platform
  },
  saltgate_street: { lane: [12, 6], fx: { mist: { y: [148, 182], height: 0.55, amount: 2, strength: 2, wind: 3, gust: 0.3, roll: 0.4, oneWay: true }   /* a fog bank sliding past */, lamps: [{ x: 299, y: 95, r: 34, pulse: { period: 3.4 } }, { x: 366, y: 50, r: 26, color: 0xffb070, pulse: { period: 4.1 } }] },
    title: "Saltgate", width: 420, spawn: 40, bg: true, journey: true, rain: true, night: true,
    wall: 0x22262b, floor: 0x141619,
    exits: { station: { x: 12, to: "saltgate", at: 405, label: "Station" },
             alley: { x: 90, to: "alley", at: 30, label: "Alley", sneak: true, gate: true },
             pier: { x: 272, to: "pier", label: "Pier", gate: true },
             inn: { x: 368, to: "inn", at: 30, label: "The Low Tide" } },
    umbrellas: true,                                               // the rain: everyone out here under an umbrella
    npcs: [{ type: "officer", x: 220, patrol: [150, 330] },
           { type: "sailor", x: 140, view: "se", z: 0.8 },         // under the market awning, his pipe out of the rain
           { type: "fishwife", x: 332, view: "sw", z: 0.5 },       // by The Low Tide's door, waiting for someone
           { type: "fisherman", x: 404, view: "back", z: 0.2 }],   // at the end of the street, looking down at the harbour
    locals: true,
    walkers: 2,                                                    // people hurrying home before nine
  },
  alley: { lane: [4, 6], fx: { mist: { y: [146, 178], amount: 1.2, strength: 1.4 } },
    title: "The alley", width: 420, spawn: 30, bg: true, journey: true, rain: true, night: true, dim: 0.12,
    light: { x: 336, y: 112, w: 62, h: 86 },                // the window's light on the wall: her silhouette reads against it
    wall: 0x15171a, floor: 0x0c0d0f,
    exits: { street: { x: 15, to: "saltgate_street", at: 90, label: "Street" } },
    figures: [{ id: "ines", tex: "fig_ines", x: 336, face: -1, silhouette: true, hidden: true }],   // under the lit window
    triggers: [{ id: "ines", x: 250 }],
  },
  inn: { lane: [12, 4],
    title: "The Low Tide", width: 420, spawn: 40, bg: true, journey: true, wall: 0x2e2a25, floor: 0x1b1916,
    fx: { mist: { y: [146, 180], height: 0.6, amount: 1.6, strength: 1.4, wind: 2.6, gust: 0.3, roll: 0.4, oneWay: true },   /* a fog bank sliding past */ fires: [{ x: 142, y: 114, w: 14, h: 9, floor: 142 }],   // the stove
          lamps: [{ x: 100, y: 44, r: 44 }, { x: 281, y: 44, r: 44 }] },                                    // the two lanterns
    things: { innkeeper: { x: 48, label: "Innkeeper" }, oldman: { x: 90, label: "Old man" }, worker: { x: 262, label: "Dock worker" } },
    triggers: [{ id: "checkin", x: 60 }],
    exits: { street: { x: 14, to: "saltgate_street", at: 368, label: "Out" },
             stairs: { x: 372, to: "inn_landing", at: 30, label: "Upstairs", gate: true } },
    npcs: [{ type: "sailor", x: 86, face: -1 }, { type: "docker", x: 262, view: "back", z: 0.6 }],   // the old man, the dock worker
  },
  // Upstairs: a narrow landing of guest rooms, numbered in no order anyone can explain. He has to find 3.
  // Wrong doors are locked (main.js: what's behind each). Placeholder drawing until it has its art (inn_landing.png).
  inn_landing: { lane: [3, 2],
    title: "The Low Tide, upstairs", width: 420, spawn: 30, journey: true, night: true, wall: 0x2e2a25, floor: 0x1b1916,
    things: { d5: { x: 92, label: "Room 5" }, d1: { x: 158, label: "Room 1" }, d4: { x: 224, label: "Room 4" },
              d2: { x: 356, label: "Room 2" } },
    exits: { down: { x: 14, to: "inn", at: 372, label: "Downstairs" },
             room3: { x: 290, to: "inn_room", at: 296, label: "Room 3" } },
  },
  inn_room: { lane: [12, 4],
    title: "Room 3", width: 328, spawn: 296, bg: true, dayArt: "inn_room_day", journey: true, night: true, wall: 0x2a2622, floor: 0x181613,
    things: { bed: { x: 66, label: "Sleep" }, window: { x: 218, label: "Window" } },
    triggers: [{ id: "checkin", x: 280 }],
    exits: { down: { x: 302, to: "inn_landing", at: 290, label: "Landing" } },
  },

  // --- a day in the city (Chapter 0 rooms, not in the opening for now) ------------------------------
  flat: { lane: [8, 4],
    title: "Elias's flat", width: 436, spawn: 95, bg: true, wall: 0x2a2d31, floor: 0x18191c,
    things: { bed: { x: 60, label: "Bed" }, wardrobe: { x: 148, label: "Wardrobe" }, table: { x: 262, label: "Table" },
              work: { x: 350, label: "Go to work" } },
    exits: { door: { x: 397, to: "street", at: 52, label: "Out" } },
  },
  street: { lane: [6, 4],
    title: "Street", width: 420, spawn: 90, bg: true, wall: 0x30343a, floor: 0x1c1e22,
    things: { kiosk: { x: 178, label: "Coffee" } },
    exits: { flat: { x: 52, to: "flat", at: 397, label: "Home" }, station: { x: 370, to: "station", at: 40, label: "Station" } },
    queue: { thing: "kiosk", side: "left", size: 3, spawnX: 4, leaveX: 370 },
    walkers: 2,
    npcs: [{ type: "officer", x: 280, patrol: [245, 320], check: true }],
  },
  station: { lane: [12, 4],
    title: "Station", width: 420, spawn: 40, bg: true, wall: 0x2b2f36, floor: 0x1a1c20,
    things: { gates: { x: 215, label: "Tap card", gate: true, beep: "BEEP" } },
    exits: { street: { x: 40, to: "street", at: 370, label: "Street" }, train: { x: 395, to: "train", at: 22, label: "Train" } },
    queue: { thing: "gates", side: "left", size: 4, spawnX: 40, leaveX: 395 },
    npcs: [{ type: "officer", x: 300, face: -1, check: true }],
  },
  train: { lane: [0, 3],
    title: "Train", width: 420, spawn: 60, bg: true, wall: 0x33373e, floor: 0x1e2024, sway: true,
    npcs: [{ type: "worker", x: 130, view: "se" }, { type: "worker_woman", x: 215, view: "sw" },
           { type: "worker_oldman", x: 300, face: -1 }, { type: "worker_oldwoman", x: 360, view: "sw" }],
    exits: { station: { x: 22, to: "station", at: 395, label: "Station" }, bus: { x: 400, to: "bus", at: 40, label: "Get off" } },
  },
  bus: { lane: [0, 3],
    title: "Bus", width: 360, spawn: 40, wall: 0x2f3338, floor: 0x1c1d21, sway: true,
    npcs: [{ type: "worker_oldwoman", x: 120, view: "se" }, { type: "worker", x: 205 }, { type: "worker_woman", x: 268, view: "sw" }],
    exits: { train: { x: 24, to: "train", at: 400, label: "Back" }, gatehall: { x: 330, to: "gatehall", at: 30, label: "Get off" } },
  },
  gatehall: { lane: [8, 3],
    title: "Gate hall", width: 511, spawn: 40, bg: true, wall: 0x2c3036, floor: 0x1a1c1f,
    things: { gates: { x: 323, label: "Scan in", gate: true, beep: "SCANNED" } },
    exits: { bus: { x: 30, to: "bus", at: 330, label: "Out" }, relayhall: { x: 495, to: "relayhall", at: 30, label: "Relay Hall 7" } },
    queue: { thing: "gates", side: "left", size: 3, spawnX: 30, leaveX: 395 },
    npcs: [{ type: "officer", x: 420, face: -1, check: true }],
  },
  relayhall: { lane: [8, 4],
    title: "Relay Hall 7", width: 542, spawn: 40, bg: true, wall: 0x262a30, floor: 0x17181b,
    things: { terminal: { x: 300, label: "Terminal" } },
    exits: { gatehall: { x: 30, to: "gatehall", at: 495, label: "Gates" }, office: { x: 512, to: "office", at: 30, label: "Office floor" } },
    npcs: [{ type: "worker", x: 120, view: "back" }, { type: "worker_woman", x: 190, view: "backl" },
           { type: "worker_oldman", x: 410, view: "back" }, { type: "officer", x: 430, patrol: [370, 470] }],
  },
  patchroom: { lane: [14, 4],
    title: "Patch room", width: 451, spawn: 80, bg: true, wall: 0x24272c, floor: 0x16171a,
    things: { panel: { x: 260, label: "Patch panel" } },
    exits: { relayhall: { x: 35, to: "relayhall", at: 512, label: "Hall" } },
  },
};

// Simple placeholder art: a wall, a floor, doors as dark openings, things as labelled boxes.
export function drawPlaceholder(scene, room, FLOOR, VIEW_H) {
  const g = scene.add.graphics();
  const W = room.width;
  g.fillStyle(room.wall).fillRect(0, 0, W, FLOOR);
  g.fillStyle(room.floor).fillRect(0, FLOOR, W, VIEW_H - FLOOR);
  g.fillStyle(0x000000, 0.25);
  for (let x = 0; x < W; x += 40) g.fillRect(x, 0, 1, FLOOR);          // wall panels
  g.fillStyle(0xffffff, 0.06).fillRect(0, FLOOR, W, 1);

  const label = (x, y, text, color = "#9aa3ab") =>
    scene.add.text(x, y, text, { fontFamily: "monospace", fontSize: "8px", color }).setOrigin(0.5, 1).setDepth(1);

  for (const t of Object.values(room.things || {})) {
    g.fillStyle(0x5a6068).fillRect(t.x - 10, FLOOR - 22, 20, 22);
    label(t.x, FLOOR - 24, t.label);
  }
  for (const e of Object.values(room.exits || {})) {
    g.fillStyle(0x0a0b0d).fillRect(e.x - 9, FLOOR - 44, 18, 44);
    label(e.x, FLOOR - 46, e.label, "#c9a46a");
  }
  scene.add.text(6, room.journey ? 16 : 6, `${room.title}  (placeholder)`, { fontFamily: "monospace", fontSize: "8px", color: "#6f7881" }).setScrollFactor(0);
}
