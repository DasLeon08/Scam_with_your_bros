/** The team photo: everybody picks a pose and a prop, somebody presses the button, and not everything goes to plan. */
import type { Lang } from "./lang";

type T = Record<Lang, string>;
export interface Pose {
  id: string;
  emoji: string;
  name: T;
  /** Where they are compared with their place: shifted, turned, and how large. front: before everybody else, back: behind. */
  x?: number;
  y?: number;
  turn?: number;
  size?: number;
  depth?: number;
}
const t = (de: string, en: string): T => ({ de, en });
export const POSES: Pose[] = [
  { id: "stand", emoji: "🧍", name: t("Ganz normal", "Just normal") },
  { id: "jump", emoji: "🤸", name: t("Luftsprung", "Jump"), y: -150, turn: -8 },
  { id: "lean", emoji: "🗼", name: t("Schief", "Lopsided"), x: 26, turn: 17 },
  { id: "head", emoji: "🙃", name: t("Kopfstand", "Headstand"), turn: 180, y: -20 },
  { id: "near", emoji: "🤳", name: t("Zu nah dran", "Too close"), size: 1.75, y: 110, depth: 2 },
  { id: "far", emoji: "🔭", name: t("Weit weg", "Far away"), size: 0.45, y: -190, depth: -1 },
  { id: "duck", emoji: "🫣", name: t("Geduckt", "Ducking"), y: 125 },
  { id: "fly", emoji: "🦸", name: t("Superbro", "Super Bro"), turn: -78, y: -170, depth: 1 },
];
/** at: where the thing goes, seen from a Bro of 100 x 100. */
export interface Prop {
  id: string;
  emoji: string;
  name: T;
  at: [x: number, y: number, size: number];
}
export const PROPS: Prop[] = [
  { id: "none", emoji: "✋", name: t("Nichts", "Nothing"), at: [0, 0, 0] },
  { id: "cup", emoji: "🏆", name: t("Pokal", "Trophy"), at: [88, 70, 34] },
  { id: "phone", emoji: "📞", name: t("Hörer", "Receiver"), at: [84, 54, 28] },
  { id: "bread", emoji: "🍞", name: t("Toast", "Toast"), at: [16, 78, 34] },
  { id: "duck", emoji: "🦆", name: t("Ente auf dem Kopf", "Duck on the head"), at: [50, 6, 32] },
  { id: "balloon", emoji: "🎈", name: t("Ballon", "Balloon"), at: [92, 6, 42] },
  { id: "money", emoji: "💰", name: t("Geldsack", "Money bag"), at: [14, 82, 36] },
  { id: "disguise", emoji: "🥸", name: t("Tarnung", "Disguise"), at: [50, 48, 46] },
  { id: "cone", emoji: "🍦", name: t("Glace", "Ice cream"), at: [86, 68, 32] },
];
export const poseOf = (id: unknown) => POSES.find((p) => p.id === id);
export const propOf = (id: unknown) => PROPS.find((p) => p.id === id);

/** What goes wrong. "" = a perfect picture, which is rare. */
export type BombId = "" | "gudrun" | "thumb" | "boss" | "caller" | "toast" | "tilt";
export const BOMBS: { id: BombId; says: T }[] = [
  { id: "", says: t("Ein perfektes Foto. Das glaubt uns niemand.", "A perfect photo. Nobody will believe us.") },
  { id: "gudrun", says: t("Gudrun wollte auch aufs Bild.", "Gudrun wanted to be in the picture, too.") },
  { id: "thumb", says: t("Bruno hat fotografiert. Mit dem Daumen.", "Bruno took the picture. With his thumb.") },
  { id: "boss", says: t("«ICH stehe vorne!» (Chef Bruno)", "“I'M standing at the front!” (Boss Bruno)") },
  { id: "caller", says: t("Wer hat die Tür offen gelassen?", "Who left the door open?") },
  { id: "toast", says: t("Der Toaster war auch aufgeregt.", "The toaster was excited, too.") },
  { id: "tilt", says: t("Paul hielt die Kamera. Fast gerade.", "Paul held the camera. Almost straight.") },
];
export const PHOTO = { countdown: 3, pause: 6 };
