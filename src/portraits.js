// Small faces for the dialogue boxes, cropped from each character's sprite (public/portraits/).
const FACES = ["keeper", "ines", "bram", "mayor", "marta", "rowan", "ferdinand", "ama", "worker", "officer", "tobias"];

// "Keeper (smiling)" -> "/portraits/keeper.png"; narration or unknown names -> null.
// overrides: e.g. { ines: "ines_silhouette" } to hide who she is.
// Faces swapped for the whole game, e.g. Ines stays a silhouette in Story 1.
export const FACE_OVERRIDES = { ines: "ines_silhouette" };

export function faceFor(name, overrides = {}) {
  overrides = { ...FACE_OVERRIDES, ...overrides };
  const key = String(name || "").toLowerCase().split(/[\s(]/)[0];
  const ALIAS = { elias: "keeper" };               // Elias is the keeper
  const k = ALIAS[key] || key;
  const file = overrides[key] || overrides[k] || (FACES.includes(k) ? k : null);
  return file ? `/portraits/${file}.png` : null;
}
