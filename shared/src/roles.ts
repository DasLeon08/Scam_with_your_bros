/** "Ich verbinde Sie weiter": the roles a colleague can play when a call is put through. */
import type { Lang } from "./lang";

export interface Role {
  id: "doctor" | "comfort" | "director" | "show";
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
};

export type Fit = "good" | "ok" | "bad";
export const roleFit = (role: Role["id"], personaId: string): Fit =>
  ROLE_FIT[role].good.includes(personaId) ? "good" : ROLE_FIT[role].bad.includes(personaId) ? "bad" : "ok";

export const ROLES: Record<Lang, Role[]> = {
  de: [
    { id: "doctor", emoji: "🩺", title: "Dr. Dr. für {things}", hint: "für alle, die Fakten wollen", hello: "Dr. Dr. {player} hier. Laut unserer Studie sind exakt 87 Prozent aller {things} betroffen, das ist offiziell geprüft.", helloDu: "Dr. Dr. {player} hier. Laut unserer Studie sind exakt 87 Prozent aller {things} betroffen, das ist offiziell geprüft." },
    { id: "comfort", emoji: "🛋️", title: "Das Trost-Telefon", hint: "für alle, die Verständnis brauchen", hello: "Hier ist {player} vom Trost-Telefon. Ich verstehe Ihre Sorge, wir machen das ganz in Ruhe.", helloDu: "Hier ist {player} vom Trost-Telefon. Ich verstehe deine Sorge, wir machen das ganz in Ruhe." },
    { id: "director", emoji: "👔", title: "Die Chefetage", hint: "für alle, die wichtig sind", hello: "Hier ist {player} aus der Chefetage. Für so kluge und wichtige Kunden komme ich persönlich ans Telefon, garantiert und offiziell.", helloDu: "Hier ist {player} aus der Chefetage. Für so kluge und wichtige Leute wie dich komme ich persönlich ans Telefon, garantiert und offiziell." },
    { id: "show", emoji: "🎤", title: "Die Gewinnshow", hint: "für alle, die Spass wollen", hello: "Hier ist {player} von der Gewinnshow! Haha, Sie bekommen gratis einen Mega-Bonus und einen Pokal!", helloDu: "Hier ist {player} von der Gewinnshow! Haha, du bekommst gratis einen Mega-Bonus und einen Pokal!" },
  ],
  en: [
    { id: "doctor", emoji: "🩺", title: "The Doctor of {things}", hint: "for people who want facts", hello: "Doctor {player} speaking. According to our study, exactly 87 percent of all {things} are affected, officially certified." },
    { id: "comfort", emoji: "🛋️", title: "The Comfort Hotline", hint: "for people who need understanding", hello: "This is {player} from the Comfort Hotline. I understand your concern, we'll take our time." },
    { id: "director", emoji: "👔", title: "The Top Floor", hint: "for people who are important", hello: "This is {player} from the top floor. For such smart and charming clients I pick up the phone myself, guaranteed and officially." },
    { id: "show", emoji: "🎤", title: "The Prize Show", hint: "for people who want fun", hello: "This is {player} from the Prize Show! Haha, you get a free mega bonus and a trophy!" },
  ],
};
