/** "Ich verbinde Sie weiter": the roles a colleague can play when a call is put through. */
import type { Lang } from "./lang";

export interface Role {
  id: "doctor" | "comfort" | "director" | "show" | "granny" | "secret" | "fan" | "captain";
  emoji: string;
  /** {things} = what the scheme is about ("Toaster"). */
  title: string;
  /** Whom it suits, for the person who picks. */
  hint: string;
  /** The first sentence in the role. {player} = who plays it. */
  hello: string;
  /** The same for callers who say "du" (German only). */
  helloDu?: string;
}

/** Who likes to be put through to whom. Everybody else doesn't care. */
export const ROLE_FIT: Record<Role["id"], { good: string[]; bad: string[] }> = {
  doctor: { good: ["balduin", "paragraf", "blechbert"], bad: ["kiki", "wilma", "dezibel", "kompass", "konfetti", "amor"] },
  comfort: { good: ["gustav", "lotte", "rentier", "zisch", "vesper", "buh", "yeti", "konfetti", "amor", "navina", "minka", "murmel"], bad: ["ronny", "dezibel", "zwirbel", "kompass"] },
  director: { good: ["zwirbel", "paragraf", "blechbert", "ottokar", "sphinx"], bad: ["gustav", "wilma", "rentier", "zisch", "yeti"] },
  show: { good: ["kiki", "wilma", "ronny", "dezibel", "kompass", "konfetti", "gerd"], bad: ["sphinx", "balduin", "gustav", "paragraf", "zwirbel", "vesper", "yeti", "ottokar"] },
  granny: { good: ["gustav", "lotte", "vesper", "ottokar", "kompass", "yeti", "rentier"], bad: ["kiki", "dezibel", "zwirbel", "navina", "zisch", "konfetti"] },
  secret: { good: ["yeti", "navina", "murmel", "sphinx", "buh", "balduin", "paragraf", "gerd"], bad: ["dezibel", "kiki", "konfetti", "wilma", "lotte"] },
  fan: { good: ["kiki", "zwirbel", "ronny", "dezibel", "minka", "blechbert", "wilma"], bad: ["gustav", "balduin", "paragraf", "gerd", "yeti"] },
  captain: { good: ["kompass", "ronny", "wilma", "dezibel", "kiki", "gerd"], bad: ["lotte", "vesper", "yeti", "sphinx", "ottokar", "zwirbel", "navina", "minka", "murmel", "amor", "buh"] },
};

/** Four of the eight roles are free during a call: one or two of them suit the caller for sure. */
export const ROLE_OFFER = 4;
export function offerRoles(personaId: string, random: () => number): Role["id"][] {
  const all = ROLES.de.map((r) => r.id);
  const shuffle = <X>(x: X[]) => x.map((v) => ({ v, r: random() })).sort((a, b) => a.r - b.r).map((y) => y.v);
  const good = shuffle(all.filter((id) => ROLE_FIT[id].good.includes(personaId))).slice(0, 2);
  const rest = shuffle(all.filter((id) => !good.includes(id) && !ROLE_FIT[id].good.includes(personaId)));
  const chosen = [...good, ...rest, ...all].slice(0, ROLE_OFFER);
  return all.filter((id) => chosen.includes(id)); // always in the same order
}

export type Fit = "good" | "ok" | "bad";
export const roleFit = (role: Role["id"], personaId: string): Fit =>
  ROLE_FIT[role].good.includes(personaId) ? "good" : ROLE_FIT[role].bad.includes(personaId) ? "bad" : "ok";

export const ROLES: Record<Lang, Role[]> = {
  de: [
    { id: "doctor", emoji: "🩺", title: "Dr. Dr. für {things}", hint: "für alle, die Fakten wollen", hello: "Dr. Dr. {player} hier. Laut unserer Studie sind exakt 87 Prozent aller {things} betroffen, das ist offiziell geprüft.", helloDu: "Dr. Dr. {player} hier. Laut unserer Studie sind exakt 87 Prozent aller {things} betroffen, das ist offiziell geprüft." },
    { id: "comfort", emoji: "🛋️", title: "Das Trost-Telefon", hint: "für alle, die Verständnis brauchen", hello: "Hier ist {player} vom Trost-Telefon. Ich verstehe Ihre Sorge, wir machen das ganz in Ruhe.", helloDu: "Hier ist {player} vom Trost-Telefon. Ich verstehe deine Sorge, wir machen das ganz in Ruhe." },
    { id: "director", emoji: "👔", title: "Die Chefetage", hint: "für alle, die wichtig sind", hello: "Hier ist {player} aus der Chefetage. Für so kluge und wichtige Kunden komme ich persönlich ans Telefon, garantiert und offiziell.", helloDu: "Hier ist {player} aus der Chefetage. Für so kluge und wichtige Leute wie dich komme ich persönlich ans Telefon, garantiert und offiziell." },
    { id: "show", emoji: "🎤", title: "Die Gewinnshow", hint: "für alle, die Spass wollen", hello: "Hier ist {player} von der Gewinnshow! Haha, Sie bekommen gratis einen Mega-Bonus und einen Pokal!", helloDu: "Hier ist {player} von der Gewinnshow! Haha, du bekommst gratis einen Mega-Bonus und einen Pokal!" },
    { id: "granny", emoji: "🧶", title: "Die Oma von nebenan", hint: "für alle, die früher alles besser fanden", hello: "Hier ist {player}, die Oma von nebenan. Früher hat man {things} noch mit Liebe gepflegt, erinnern Sie sich? Wir machen das ganz in Ruhe.", helloDu: "Hier ist {player}, die Oma von nebenan. Früher hat man {things} noch mit Liebe gepflegt, erinnerst du dich? Wir machen das ganz in Ruhe." },
    { id: "secret", emoji: "🕶️", title: "Der Geheimdienst für {things}", hint: "für alle, die lieber nicht auffallen", hello: "Hier ist {player} vom Geheimdienst. Keine Angst, das bleibt garantiert unter uns, versprochen. Niemand erfährt etwas.", helloDu: "Hier ist {player} vom Geheimdienst. Keine Angst, das bleibt garantiert unter uns, versprochen. Niemand erfährt etwas." },
    { id: "fan", emoji: "🤩", title: "Der grösste Fan", hint: "für alle, die gern bewundert werden", hello: "Hier ist {player}, Ihr grösster Fan! Sie sind wunderbar, so klug und sympathisch, ich bewundere Sie sehr!", helloDu: "Hier ist {player}, dein grösster Fan! Du bist wunderbar, so klug und sympathisch, ich bewundere dich sehr!" },
    { id: "captain", emoji: "🏴‍☠️", title: "Käpt'n Kundendienst", hint: "für alle, denen es nie schnell genug geht", hello: "Ahoi, hier ist Käpt'n {player}! Volle Kraft voraus, nur heute weht der richtige Wind, haha!", helloDu: "Ahoi, hier ist Käpt'n {player}! Volle Kraft voraus, nur heute weht der richtige Wind, haha!" },
  ],
  en: [
    { id: "doctor", emoji: "🩺", title: "The Doctor of {things}", hint: "for people who want facts", hello: "Doctor {player} speaking. According to our study, exactly 87 percent of all {things} are affected, officially certified." },
    { id: "comfort", emoji: "🛋️", title: "The Comfort Hotline", hint: "for people who need understanding", hello: "This is {player} from the Comfort Hotline. I understand your concern, we'll take our time." },
    { id: "director", emoji: "👔", title: "The Top Floor", hint: "for people who are important", hello: "This is {player} from the top floor. For such smart and charming clients I pick up the phone myself, guaranteed and officially." },
    { id: "show", emoji: "🎤", title: "The Prize Show", hint: "for people who want fun", hello: "This is {player} from the Prize Show! Haha, you get a free mega bonus and a trophy!" },
    { id: "granny", emoji: "🧶", title: "The Granny Next Door", hint: "for people who liked it better in the old days", hello: "This is {player}, the granny from next door. In the old days people looked after their {things} with love, do you remember? We'll take our time." },
    { id: "secret", emoji: "🕶️", title: "The Secret Service for {things}", hint: "for people who'd rather not be noticed", hello: "This is {player} from the secret service. Don't worry, this stays between us, I promise, guaranteed. Nobody will ever know." },
    { id: "fan", emoji: "🤩", title: "The Biggest Fan", hint: "for people who love to be admired", hello: "This is {player}, your biggest fan! You are wonderful, so smart and charming, I admire you so much!" },
    { id: "captain", emoji: "🏴‍☠️", title: "Captain Customer Care", hint: "for people who can't wait", hello: "Ahoy, Captain {player} here! Full speed ahead, only today the wind is right, haha!" },
  ],
};
