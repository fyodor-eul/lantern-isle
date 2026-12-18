// The city act: Elias's working days at Brightline, Relay Hall 7. One ticket a day, worked at his desk on the office
// floor (docs/story.md, "The office floor"). Each ticket is a short shift log of its own; the lines come from
// drill.js. Tickets 1-4 share the drill folder (/tmp/drill): each one starts from the state the ones before it
// left behind (their `redo` commands), so a reload, or a new day, finds the folder as he left it.
import { DIR, STATE, CMD, ROOT_PW, DRILL, FILES, SETUP, askOf, hintOf,
         M_DIR, M_STATE, MANIFEST, M_FILES } from "./drill.js";

const redo = (lines) => lines.map((d) => d.redo).filter(Boolean);
// a line borrowed from the old one-long-shift drill, with a new first sentence where the ticket needs one
const line = (d, ask) => (ask ? { ...d, ask: `${ask} ${d.ask}` } : d);

function relayTicket({ n, day, from, to, firstAsk, ...rest }) {
  const lines = DRILL.slice(from, to).map((d, i) => line(d, i === 0 ? firstAsk : null));
  return {
    key: `t${n}`, flag: `t${n}`, startFlag: `t${n}_start`, day,
    DIR, STATE, CMD, ROOT_PW,
    PARTS: [{ at: 0, title: rest.title }], DRILL: lines, TOTAL: lines.length, FILES, PART_DONE: [],
    SETUP: [...SETUP, ...redo(DRILL.slice(0, from))],          // what the earlier tickets left in the folder
    askOf, hintOf, questions: (root) => lines.map((d) => askOf(d, root).replace(/`/g, "")).join("\n"),
    sub: "Relay Hall 7 · office floor", code: `RH-7 · ${rest.id}`,
    meta: [["Lineman", "Elias"], ["Desk", "41"], ["Ticket", rest.id.replace("RH7-", "")]],
    ...rest,
  };
}

export const TICKETS = [
  relayTicket({ n: 1, day: 1, from: 0, to: 5, id: "RH7-0101", title: "First shift",
    brief: [["", "A slip in his tray, in a careful hand: “Find your feet. The drill folder is on rack 7's tag. — Hale”"],
            ["", "Hale, two desks down, doesn't look up."]],
    end: [["Hale", "Done? Good. Tomorrow you file."], ["", "He doesn't look up for that either."]] }),
  relayTicket({ n: 2, day: 2, from: 5, to: 12, id: "RH7-0102", title: "Filing before the audit",
    firstAsk: "Everything here happens in the drill folder (cd /tmp/drill).",
    brief: [["", "TICKET RH7-0102. Last night's logs into the archive before the morning audit. Owners and dates intact."]],
    end: [["", "The auditor takes the ticket, reads it, signs it. Not a word."]] }),
  relayTicket({ n: 3, day: 3, from: 12, to: 16, id: "RH7-0103", title: "Night audit",
    brief: [["Supervisor", "The night's failures, counted. On my desk before dawn."]],
    end: [["Elias", "One line isn't a relay. 03:05."], ["", "Nobody on the floor answers. Somebody's keyboard stops, and starts again."]] }),
  relayTicket({ n: 4, day: 4, from: 16, to: 21, id: "RH7-0104", title: "The locked cabinet",
    brief: [["", "Voss, the night clerk, has left a mess: a script that won't run, a token lost in the vault, a notice that's out of date."]],
    end: [["Voss", "You did my job."], ["Voss", "Don't tell anyone."]] }),
  {
    key: "t5", flag: "t5", startFlag: "t5_start", day: 5, id: "RH7-0105", title: "The manifest desk",
    DIR: M_DIR, STATE: M_STATE, CMD, ROOT_PW: null,
    PARTS: [{ at: 0, title: "The manifest desk" }], DRILL: MANIFEST, TOTAL: MANIFEST.length, FILES: M_FILES, SETUP: [], PART_DONE: [],
    askOf: (d) => d.ask, hintOf: (d) => d.hint,
    questions: () => MANIFEST.map((d) => d.ask.replace(/`/g, "")).join("\n"),
    sub: "Relay Hall 7 · office floor", code: "RH-7 · RH7-0105",
    meta: [["Lineman", "Elias"], ["Desk", "41"], ["Ticket", "0105"]],
    brief: [["", "TICKET RH7-0105. The day's shipping lists are a mess. Count them, then tidy them for the next desk."]],
    end: [["Supervisor", "Lists tidy. Good."], ["Supervisor", "There's something for you. Sealed. From upstairs. Don't open it here."]],
  },
];
export const ticketOfDay = (day) => TICKETS.find((t) => t.day === day) || null;
export const LAST_DAY = TICKETS[TICKETS.length - 1].day;   // for now: after it, the letter and the journey
