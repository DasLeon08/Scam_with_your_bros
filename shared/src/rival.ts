/**
 * The competition across the street: Schwipp & Schwager copy everything the Bros do. The game plays them. They are always about
 * as good as the team, so every shift is a race, even for somebody who plays alone.
 */
import type { Lang } from "./lang";

export const RIVAL = {
  /** The first two shifts belong to the Bros; then there are three races in the first week, so somebody wins the cup. */
  fromDay: 3,
  /** Their aim: what the team has earned lately, times something in between, but at least this share of the quota. */
  low: 0.3,
  tempo: [0.72, 1.18],
  usual: 0.8,
  /** Deals per shift. */
  deals: 7,
  /** They try to lure somebody away: when (shares of the shift), and how long there is to pick up. */
  poach: [0.22, 0.58],
  seconds: 16,
  /** So long somebody must have been ringing before. */
  after: 3,
  /** Whoever is snatched back pays more, but has just been told a lot of nonsense. */
  pay: 1.25,
  doubt: 6,
  /** What a stolen caller is worth to them (share of the quota). */
  loot: 0.2,
  /** Whoever loses the day pays for lunch; with the cup on the shelf, callers start with more trust. */
  lunch: 90,
  cupTrust: 3,
};
type T = Record<Lang, string>;
const t = (de: string, en: string): T => ({ de, en });
export const RIVAL_NAME = t("Schwipp & Schwager", "Cuz & Cousin");
export const RIVAL_BOSS = t("Siggi Schwipp", "Cyril Cuz");

/** How the week stands, and where the cup is. */
export interface Duel { us: number; them: number; cup: "" | "us" | "them" }
export const noDuel = (): Duel => ({ us: 0, them: 0, cup: "" });
export function cleanDuel(raw: unknown): Duel {
  const d = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const n = (x: unknown) => (typeof x === "number" && Number.isFinite(x) ? Math.min(5, Math.max(0, Math.floor(x))) : 0);
  return { us: n(d.us), them: n(d.them), cup: d.cup === "us" || d.cup === "them" ? d.cup : "" };
}
/** What is in the review about it. */
export interface RivalResult { bucks: number; won: boolean; lunch: number; duel: Duel; cup: "" | "us" | "them" | "tie"; fax: number }

/** The faxes from across the street: after a defeat, after a victory, and about the cup. */
export const FAXES: Record<"lost" | "won" | "cupUs" | "cupThem" | "cupTie", T[]> = {
  // they have lost
  lost: [
    t("Das zählt nicht. Unser Hamster war krank.", "That doesn't count. Our hamster was ill."),
    t("Wir haben euch gewinnen lassen. Aus Mitleid. Siebenmal nachgerechnet.", "We let you win. Out of pity. We checked the sums seven times."),
    t("Wo habt ihr die Taube her? Unsere arbeitet nur vormittags.", "Where did you get that pigeon? Ours only works mornings."),
    t("Bitte schickt uns eure Ausreden-Liste. Wir haben nur drei.", "Please send us your list of excuses. We only have three."),
    t("Das Mittagessen ist unterwegs. Der Salat ist mit Absicht welk.", "Lunch is on its way. The salad is wilted on purpose."),
    t("Ich brülle hier seit einer Stunde. Es hilft nichts. Wie macht Bruno das?", "I've been yelling for an hour. It doesn't help. How does Bruno do it?"),
    t("Unser Praktikant heisst Saul und weint. Seid ihr jetzt zufrieden?", "Our intern is called Saul and he is crying. Are you happy now?"),
    t("Glückwunsch. Dieses Wort hat mich ein ganzes Faxgerät gekostet.", "Congratulations. That word cost me a whole fax machine."),
  ],
  // they have won
  won: [
    t("Ha! Haha! HAHA! Entschuldigung, das Fax druckt jedes Ha einzeln.", "Ha! Haha! HAHA! Sorry, the fax prints every ha separately."),
    t("Wir haben eure Sprüche benutzt. Sie sind super. Danke.", "We used your lines. They're great. Thank you."),
    t("Zum Mittagessen hätten wir gern zweimal Pommes. Und eine Entschuldigung.", "For lunch we'd like chips, twice. And an apology."),
    t("Unser Drucker druckt gerade eine Urkunde. Für uns. Von uns.", "Our printer is printing a certificate. For us. From us."),
    t("Winkt mal aus dem Fenster! Wir winken zurück. Mit Geld.", "Do wave from the window! We'll wave back. With money."),
    t("Ihr macht das toll. So toll, dass wir alles genau gleich machen.", "You're doing great. So great that we do everything exactly the same."),
    t("Bruno soll sich nicht ärgern. Doch, soll er. Bitte ein Foto davon.", "Tell Bruno not to be angry. Actually, do let him. A photo, please."),
    t("Wir haben jetzt auch einen Kaktus. Er heisst Gurt.", "We have a cactus now, too. His name is Kirt."),
  ],
  cupUs: [t("Der Pokal gehört euch. Er ist innen aus Schokolade. War. Er WAR innen aus Schokolade.", "The cup is yours. It's chocolate inside. Was. It WAS chocolate inside."), t("Nehmt ihn. Wir haben ihn nie gemocht. *schnief* Vorsicht mit dem linken Henkel.", "Take it. We never liked it. *sniff* Careful with the left handle.")],
  cupThem: [t("DER POKAL! Wir haben ihm schon einen Schal gestrickt.", "THE CUP! We've already knitted a scarf for it."), t("Der Pokal steht jetzt im Fenster. Mit Scheinwerfer. Die Rechnung geht an euch.", "The cup is in our window now. With a spotlight. The bill goes to you.")],
  cupTie: [t("Unentschieden! Der Pokal bleibt, wo er ist. Er hat auch keine Lust auf Umzug.", "A tie! The cup stays where it is. It doesn't feel like moving, either.")],
};
export const faxOf = (r: RivalResult, lang: Lang) => {
  const list = FAXES[r.cup === "us" ? "cupUs" : r.cup === "them" ? "cupThem" : r.cup === "tie" ? "cupTie" : r.won ? "lost" : "won"];
  return list[r.fax % list.length][lang];
};
/** What a caller says who has just been on the phone with them. */
export const CONFUSED: Record<Lang, string[]> = {
  de: [
    "Moment! Da war gerade ein Herr Schwipp in der Leitung. Er sagt, IHR seid die Kopie!",
    "Schon wieder jemand? Eben wollte mir ein Schwager dasselbe erzählen, nur schlechter.",
    "Der Herr vorhin hat gebrüllt, dass er nicht brüllt. Sind Sie netter?",
  ],
  en: [
    "Wait! There was a Mr Cuz on the line just now. He says YOU are the copy!",
    "Somebody again? A cousin was just about to tell me the same thing, only worse.",
    "The gentleman before you yelled that he wasn't yelling. Are you nicer?",
  ],
};
/** Bruno, when the lead changes. */
export const LEAD: Record<"ahead" | "behind", T[]> = {
  ahead: [t("Wir liegen vor Schwipp & Schwager! Winkt aus dem Fenster!", "We're ahead of Cuz & Cousin! Wave from the window!"), t("Überholt! Drüben geht das Licht aus vor Scham!", "Overtaken! They're switching off the lights in shame!")],
  behind: [t("Schwipp & Schwager liegen vorne! DIE HABEN NICHT MAL EINE TAUBE!", "Cuz & Cousin are ahead! THEY DON'T EVEN HAVE A PIGEON!"), t("Die drüben jubeln! Ich höre sie jubeln! ANS TELEFON!", "They're cheering over there! I can hear them cheer! GET ON THE PHONES!")],
};
/** What they want to earn today, by what the team has earned on the last days. */
export const rivalGoal = (quota: number, last: number[], random: number) => {
  const usual = last.length ? last.reduce((a, b) => a + b, 0) / last.length : quota * RIVAL.usual;
  return Math.round((Math.max(quota * RIVAL.low, usual) * (RIVAL.tempo[0] + random * (RIVAL.tempo[1] - RIVAL.tempo[0]))) / 10) * 10;
};
