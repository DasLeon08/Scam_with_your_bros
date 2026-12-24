/**
 * After work: on two evenings a week something absurd happens at the office. The team decides together what to do, nobody
 * knows exactly how it ends, and the next shift feels it.
 */
import type { DayId } from "./calendar";
import type { Lang } from "./lang";

export const EVENING = {
  /** After these days of a week (the finale comes after the fifth). */
  days: [2, 4],
  /** Seconds to decide: together, and alone (nobody to wait for). */
  vote: 35,
  solo: 75,
  /** The ending stays that long, if the host doesn't go on. */
  result: 25,
};

type T = Record<Lang, string>;
/** What it brings: money right away, the rest for the next shift only. */
export interface Effect {
  wallet?: number;
  /** Trust every caller starts with. */
  trust?: number;
  /** Times the quota, the deals, and how long callers wait. */
  quota?: number;
  pay?: number;
  wait?: number;
  /** Seconds more in every minigame, and for the shift. */
  hack?: number;
  seconds?: number;
  /** What kind of day it will be (see calendar.ts). */
  day?: DayId;
  /** A surprise for the cabinet, or a thing that leaves it. */
  curio?: true;
  loses?: string;
}
export interface EveningEnding {
  text: T;
  effect: Effect;
}
export interface EveningChoice {
  label: T;
  /** The first ending comes with this chance, otherwise the second one. */
  chance: number;
  endings: [EveningEnding] | [EveningEnding, EveningEnding];
}
export interface Evening {
  id: string;
  emoji: string;
  /** Who is in the picture. */
  who: "boss" | "intern" | "pigeon" | "krims" | "drache" | "paragraf" | "";
  title: T;
  text: T;
  choices: EveningChoice[];
  /** Only in the house (not on the moon, the ship or the volcano), or only with this thing. */
  office?: true;
  curio?: string;
  item?: string;
}

const end = (de: string, en: string, effect: Effect = {}): EveningEnding => ({ text: { de, en }, effect });
const sure = (de: string, en: string, ending: EveningEnding): EveningChoice => ({ label: { de, en }, chance: 1, endings: [ending] });
const maybe = (de: string, en: string, chance: number, good: EveningEnding, bad: EveningEnding): EveningChoice => ({ label: { de, en }, chance, endings: [good, bad] });

export const EVENINGS: Evening[] = [
  {
    id: "pizza", emoji: "🍕", who: "intern", office: true,
    title: { de: "Die Pizza für den dritten Stock", en: "The Pizza for the Third Floor" },
    text: { de: "22 Uhr. Eine Pizza wird geliefert, die niemand bestellt hat. Auf dem Karton steht: «Buchhaltung, dritter Stock». Das Haus hat zwei Stockwerke.", en: "10 pm. A pizza arrives that nobody ordered. The box says: “Accounting, third floor”. The building has two floors." },
    choices: [
      maybe("Essen. Was soll schon passieren?", "Eat it. What could go wrong?", 0.6, end("Käserand! Ihr seid satt, glücklich und klingt morgen auch so.", "Stuffed crust! You are full, happy, and tomorrow you'll sound like it.", { trust: 5 }), end("Belag: Ananas, Lakritz und eine Büroklammer. Alle reden morgen etwas gequält.", "Topping: pineapple, liquorice and a paper clip. Tomorrow everybody sounds a little tortured.", { trust: -3 })),
      sure("Paul bringt sie in den dritten Stock", "Paul takes it to the third floor", end("Nach einer Stunde kommt Paul zurück. Sehr blass, mit 260 Bro-Bucks Trinkgeld. «Die sind nett da oben», sagt er. Mehr sagt er nicht.", "An hour later Paul is back. Very pale, with a tip of 260 Bro-Bucks. “They're nice up there,” he says. He says no more.", { wallet: 260 })),
    ],
  },
  {
    id: "boss", emoji: "😴", who: "boss",
    title: { de: "Bruno schläft", en: "Bruno Is Asleep" },
    text: { de: "Chef Bruno ist am Schreibtisch eingenickt. Er murmelt: «Die Quote … ist sie nicht … ein bisschen … hoch?»", en: "Boss Bruno has nodded off at his desk. He mumbles: “The quota … isn't it … a little … high?”" },
    choices: [
      maybe("Ganz leise «Jaaaa» flüstern", "Whisper a very quiet “Yeeees”", 0.6, end("Am Morgen hat er die Quote gesenkt. Er weiss nicht, warum. Er ist stolz auf sich.", "In the morning he has lowered the quota. He doesn't know why. He is proud of himself.", { quota: 0.82 }), end("Er schlägt ein Auge auf. Nur eines. Das reicht.", "He opens one eye. Just one. That's enough.", { quota: 1.1 })),
      sure("Mit einer Decke zudecken", "Put a blanket over him", end("Er schnurrt. Niemand wird je darüber sprechen. Die Quote ist morgen ein bisschen kleiner.", "He purrs. Nobody will ever talk about it. The quota is a little smaller tomorrow.", { quota: 0.93 })),
    ],
  },
  {
    id: "printer", emoji: "🖨️", who: "",
    title: { de: "Der Drucker hat Hunger", en: "The Printer Is Hungry" },
    text: { de: "Der Drucker druckt seit zehn Minuten von allein. Auf jedem Blatt steht dasselbe: «ICH HABE HUNGER.»", en: "For ten minutes the printer has been printing by itself. Every page says the same: “I AM HUNGRY.”" },
    choices: [
      sure("Füttern: das gute Papier für 80 Bro-Bucks", "Feed it: the good paper for 80 Bro-Bucks", end("Er rülpst Konfetti und ist euer Freund. Morgen hilft er allen beim Hacken.", "It burps confetti and is your friend now. Tomorrow it helps everybody with the hacking.", { wallet: -80, hack: 6 })),
      maybe("Stecker ziehen", "Pull the plug", 0.5, end("Stille. Ihr hört zum ersten Mal, wie schön das Büro ohne Drucker ist.", "Silence. For the first time you hear how lovely the office is without a printer.", { trust: 4 }), end("Er druckt weiter. Ohne Strom. Heute Nacht schläft niemand gut.", "It goes on printing. Without power. Nobody sleeps well tonight.", { trust: -3 })),
    ],
  },
  {
    id: "sack", emoji: "👒", who: "krims", office: true,
    title: { de: "Klopfen am Fenster", en: "A Knock at the Window" },
    text: { de: "Es klopft am Fenster. Im zweiten Stock. Draussen steht Frau Krimskrams auf einer sehr langen Leiter: «Blindes Tauschgeschäft! 150 Bro-Bucks, und ihr bekommt, was in diesem Sack ist!»", en: "There's a knock at the window. On the second floor. Mrs Knickknack is outside, on a very long ladder: “Blind trade! 150 Bro-Bucks, and you get whatever is in this sack!”" },
    choices: [
      sure("Her mit dem Sack!", "Give us the sack!", end("Im Sack ist noch ein Sack. Und darin liegt wirklich etwas für die Vitrine!", "In the sack there's another sack. And in that one there really is something for the cabinet!", { wallet: -150, curio: true })),
      sure("Lieber die Leiter festhalten", "Better hold the ladder", end("«Endlich denkt mal jemand mit!» Sie drückt euch 90 Bro-Bucks in die Hand und klettert ins Nachbarhaus.", "“Finally somebody who thinks!” She puts 90 Bro-Bucks in your hand and climbs into the house next door.", { wallet: 90 })),
    ],
  },
  {
    id: "karaoke", emoji: "🎤", who: "intern",
    title: { de: "Nur ein Lied", en: "Just One Song" },
    text: { de: "Praktikant Paul hat eine Karaoke-Maschine gemietet. «Nur ein Lied», sagt er. Er trägt schon den Glitzeranzug.", en: "Paul the Intern has rented a karaoke machine. “Just one song,” he says. He's already wearing the glitter suit." },
    choices: [
      maybe("Na gut. EIN Lied!", "All right. ONE song!", 0.55, end("Es wird ein Duett, dann ein Chor. Eure Stimmen klingen morgen wie Honig.", "It turns into a duet, then into a choir. Tomorrow your voices sound like honey.", { trust: 5 }), end("Vier Uhr früh, Lied Nummer 31. Ihr seid heiser, aber die Nachbarn zahlen 200 Bro-Bucks, damit ihr aufhört.", "Four in the morning, song number 31. You are hoarse, but the neighbours pay 200 Bro-Bucks to make you stop.", { trust: -3, wallet: 200 })),
      sure("Alle nach Hause, Paul auch", "Everybody go home, Paul too", end("Paul singt auf dem Heimweg. Der Rest ist so ausgeschlafen, dass die Schicht morgen länger wirkt.", "Paul sings on his way home. The others are so well rested that tomorrow's shift feels longer.", { seconds: 30 })),
    ],
  },
  {
    id: "button", emoji: "🔴", who: "",
    title: { de: "Die Taste «NICHT»", en: "The Button “DON'T”" },
    text: { de: "Der Getränkeautomat hat seit heute eine neue Taste. Sie blinkt. Darauf steht nur ein Wort: «NICHT».", en: "Since today the vending machine has had a new button. It's blinking. There's only one word on it: “DON'T”." },
    choices: [
      maybe("Drücken", "Press it", 0.5, end("Es rumpelt. Es klimpert. 350 Bro-Bucks in Kleingeld rollen durchs ganze Büro!", "It rumbles. It jingles. 350 Bro-Bucks in small change roll all over the office!", { wallet: 350 }), end("Es kommt kalte Suppe. Aus der Decke. Die Tastaturen kleben morgen noch.", "Cold soup comes out. Of the ceiling. The keyboards are still sticky tomorrow.", { hack: -4 })),
      sure("Nicht drücken", "Don't press it", end("Die Taste blinkt enttäuscht. Am Morgen steht «DANKE» darauf. Das beruhigt irgendwie alle.", "The button blinks in disappointment. In the morning it says “THANKS”. Somehow that calms everybody.", { trust: 3 })),
    ],
  },
  {
    id: "phone", emoji: "☎️", who: "",
    title: { de: "Die Leitung von 1994", en: "The Line from 1994" },
    text: { de: "Drei Uhr früh. Das alte Telefon im Keller klingelt. Es ist seit 1994 nicht mehr angeschlossen.", en: "Three in the morning. The old phone in the basement is ringing. It hasn't been connected since 1994." },
    choices: [
      maybe("Abnehmen", "Answer it", 0.6, end("«Endlich! Ich bin seit 1994 in der Warteschleife!» Der Mann zahlt 280 Bro-Bucks und weint vor Glück.", "“Finally! I've been on hold since 1994!” The man pays 280 Bro-Bucks and cries with joy.", { wallet: 280 }), end("Es ist Bruno. Er wollte testen, ob ihr schlaft. Ihr schlaft nicht. Er schreibt etwas auf.", "It's Bruno. He wanted to test if you're asleep. You're not. He writes something down.", { quota: 1.08 })),
      sure("Klingeln lassen", "Let it ring", end("Es klingelt sehr höflich weiter. Offenbar überträgt sich das: Morgen warten alle Anrufer geduldiger.", "It goes on ringing very politely. It seems to be catching: tomorrow all callers wait more patiently.", { wait: 1.4 })),
    ],
  },
  {
    id: "strike", emoji: "🪧", who: "pigeon",
    title: { de: "Gudrun streikt", en: "Gudrun Is on Strike" },
    text: { de: "Taube Gudrun steht auf dem Fensterbrett und hält ein winziges Schild hoch: «MEHR BRÖSEL!» Dahinter warten vierzig Kolleginnen.", en: "Gudrun the pigeon is standing on the windowsill, holding up a tiny sign: “MORE CRUMBS!” Forty colleagues are waiting behind her." },
    choices: [
      sure("Verhandeln: Brösel für 100 Bro-Bucks", "Negotiate: crumbs for 100 Bro-Bucks", end("Der Tarifvertrag steht. Zum Dank machen vierzig Tauben auf allen Dächern Werbung für euch.", "The wage agreement is signed. To say thank you, forty pigeons advertise for you on every roof.", { wallet: -100, pay: 1.15 })),
      maybe("Hart bleiben", "Stand firm", 0.65, end("Nach einer Stunde gibt sie auf und schläft auf dem Schild ein. Alle finden das rührend.", "After an hour she gives up and falls asleep on the sign. Everybody finds that touching.", { trust: 4 }), end("Am Morgen fehlt an jedem Telefon die Taste 5. Ihr wisst, wer es war. Sie weiss, dass ihr es wisst.", "In the morning the 5 is missing on every phone. You know who it was. She knows that you know.", { trust: -4 })),
    ],
  },
  {
    id: "lift", emoji: "🛗", who: "", office: true,
    title: { de: "Kuchen zwischen den Stockwerken", en: "Cake Between Floors" },
    text: { de: "Der Lift steckt zwischen dem ersten und dem zweiten Stock. Drin sitzt die Nachbarin aus dem Erdgeschoss. Mit einem dreistöckigen Kuchen.", en: "The lift is stuck between the first and the second floor. The neighbour from the ground floor is in it. With a three-tier cake." },
    choices: [
      sure("Sofort befreien", "Free her right away", end("Gemeinsam zieht ihr sie heraus. Zuerst den Kuchen. Es gibt für jeden ein Stockwerk davon.", "Together you pull her out. The cake first. There's a tier for everyone.", { trust: 4 })),
      maybe("Durch den Spalt um ein Stück bitten", "Ask for a slice through the gap", 0.5, end("Sie lacht so laut, dass der Lift wieder fährt. Kuchen für alle, und 120 Bro-Bucks vom Hausmeister!", "She laughs so loudly that the lift starts again. Cake for everybody, and 120 Bro-Bucks from the caretaker!", { trust: 4, wallet: 120 }), end("Sie isst ihn ganz langsam auf. Und schaut euch dabei an.", "She eats it up, very slowly. And looks at you while she does.", { trust: -2 })),
    ],
  },
  {
    id: "museum", emoji: "📸", who: "",
    title: { de: "Führung durchs Museum", en: "A Guided Tour" },
    text: { de: "Eine Reisegruppe steht im Büro. Sie hält es für ein Museum. «Und das hier», flüstert die Leiterin, «sind lebensechte Büromenschen.»", en: "A group of tourists is standing in the office. They think it's a museum. “And these,” whispers the guide, “are lifelike office people.”" },
    choices: [
      maybe("Stillhalten wie Wachsfiguren", "Stand still like waxworks", 0.6, end("Vier Stunden ohne Blinzeln. So viel Selbstbeherrschung hört man euch morgen an.", "Four hours without blinking. Tomorrow people can hear all that self-control.", { trust: 6 }), end("Paul muss niesen. Drei Leute fallen in Ohnmacht, eine Frau wirft vor Schreck 60 Bro-Bucks.", "Paul has to sneeze. Three people faint, and one is so shocked that they throw 60 Bro-Bucks.", { wallet: 60 })),
      sure("Eintritt verlangen", "Charge admission", end("«Zur Linken sehen Sie einen Locher, um 2009.» 220 Bro-Bucks und eine Bewertung mit drei Sternen.", "“On your left you see a hole punch, circa 2009.” 220 Bro-Bucks and a three-star review.", { wallet: 220 })),
    ],
  },
  {
    id: "letter", emoji: "✉️", who: "",
    title: { de: "Der anonyme Brief", en: "The Anonymous Letter" },
    text: { de: "Unter der Tür liegt ein Brief: «ICH WEISS, WAS IHR LETZTEN DIENSTAG GETAN HABT.» Letzten Dienstag habt ihr Büroklammern sortiert.", en: "There's a letter under the door: “I KNOW WHAT YOU DID LAST TUESDAY.” Last Tuesday you sorted paper clips." },
    choices: [
      sure("Zurückschreiben: «Nach Farbe oder nach Grösse?»", "Write back: “By colour or by size?”", end("Es beginnt ein langer, schöner Briefwechsel. Ihr schreibt jetzt viel netter. Ihr redet auch so.", "It's the start of a long and lovely correspondence. You write much more nicely now. You talk like that, too.", { trust: 4 })),
      maybe("Ermitteln! Fingerabdrücke! Lupe!", "Investigate! Fingerprints! Magnifying glass!", 0.6, end("Es war der Aktenschrank. Fragt nicht. Ihr seid jetzt sehr gut im Suchen.", "It was the filing cabinet. Don't ask. You're very good at searching now.", { hack: 6 }), end("Alle Spuren führen zu Bruno. Bruno war letzten Dienstag eifersüchtig auf die Büroklammern.", "All the clues lead to Bruno. Last Tuesday Bruno was jealous of the paper clips.", { quota: 1.06 })),
    ],
  },
  {
    id: "dream", emoji: "📺", who: "intern",
    title: { de: "Paul hat geträumt", en: "Paul Had a Dream" },
    text: { de: "Paul ruft mitten in der Nacht an: «Morgen kommt das Fernsehen! Ich hab's geträumt!» Letzte Woche hat er von einem Riesenpfannkuchen geträumt. Der kam auch.", en: "Paul calls in the middle of the night: “TV is coming tomorrow! I dreamed it!” Last week he dreamed of a giant pancake. That came, too." },
    choices: [
      maybe("Das ganze Büro putzen", "Clean the whole office", 0.5, end("Um acht steht ein Kamerateam da. Alle sehen euch, alle wollen euch: Deals zahlen morgen mehr!", "At eight there's a camera crew. Everybody sees you, everybody wants you: deals pay more tomorrow!", { pay: 1.2 }), end("Es kommt nur der Mann, der den Strom abliest. Aber unter dem Sofa lagen 130 Bro-Bucks!", "Only the man who reads the meter comes. But there were 130 Bro-Bucks under the sofa!", { wallet: 130 })),
      sure("Weiterschlafen", "Go back to sleep", end("Ihr schlaft wie Steine. Glückliche Steine mit dreissig Sekunden mehr Zeit.", "You sleep like stones. Happy stones with thirty seconds more time.", { seconds: 30 })),
    ],
  },
  {
    id: "egg", emoji: "🐣", who: "drache", curio: "drache",
    title: { de: "Das Ei knackt. Richtig.", en: "The Egg Is Cracking. Really." },
    text: { de: "In der Vitrine wird es hell. Das warme Ei wackelt, knackt und sagt sehr leise: «Hicks.»", en: "It's getting bright in the cabinet. The warm egg wobbles, cracks and says very quietly: “Hic.”" },
    choices: [
      sure("Funk und Flamm anrufen", "Call Flicker and Flame", end("Beide Köpfe weinen. Sie nehmen das Kleine mit, zahlen 600 Bro-Bucks und nennen es nach euch.", "Both heads are crying. They take the little one with them, pay 600 Bro-Bucks and name it after you.", { wallet: 600, loses: "drache" })),
      sure("Warm halten und Schlaflieder singen", "Keep it warm and sing lullabies", end("Ein winziger Drache! Er schläft auf dem Router. Das Internet war noch nie so schnell. Die Schale bleibt in der Vitrine.", "A tiny dragon! It sleeps on the router. The internet has never been so fast. The shell stays in the cabinet.", { hack: 8, trust: 3 })),
    ],
  },
  {
    id: "stamp", emoji: "📮", who: "paragraf", curio: "paragraf",
    title: { de: "Der Stempel war wach", en: "The Stamp Was Awake" },
    text: { de: "Der Stempel aus der Vitrine war heute Nacht fleissig. Auf Brunos Zettel mit der neuen Quote steht jetzt gross: «ABGELEHNT».", en: "The stamp from the cabinet has been busy tonight. Bruno's note with the new quota now says in big letters: “REJECTED”." },
    choices: [
      maybe("Liegen lassen und unschuldig pfeifen", "Leave it there and whistle innocently", 0.65, end("Bruno hat Angst vor Stempeln. Er senkt die Quote um ein Viertel und verbeugt sich vor der Vitrine.", "Bruno is afraid of stamps. He lowers the quota by a quarter and bows to the cabinet.", { quota: 0.75 }), end("Bruno stempelt zurück: «ABGELEHNT ABGELEHNT». Das hebt sich auf. Und dann noch etwas obendrauf.", "Bruno stamps back: “REJECTED REJECTED”. That cancels out. And then a little extra.", { quota: 1.08 })),
      sure("Den Stempel um einen Gefallen bitten", "Ask the stamp for a favour", end("Er stempelt eine Runde Gratis-Gutscheine: «GENEHMIGT». Ihr verkauft sie für 240 Bro-Bucks.", "It stamps a round of free vouchers: “APPROVED”. You sell them for 240 Bro-Bucks.", { wallet: 240 })),
    ],
  },
  {
    id: "bloom", emoji: "🌵", who: "", item: "cactus",
    title: { de: "Kurt blüht", en: "Kurt Is in Bloom" },
    text: { de: "Bürokaktus Kurt hat eine Blüte bekommen. Eine einzige, knallpink. Er wirkt verlegen.", en: "Kurt the office cactus has a flower. A single one, bright pink. He seems embarrassed." },
    choices: [
      sure("Komplimente machen", "Pay him compliments", end("Er wird noch pinker. Das ganze Büro duftet nach Zuversicht.", "He turns even pinker. The whole office smells of confidence.", { trust: 6 })),
      sure("Blüte an Frau Krimskrams verkaufen", "Sell the flower to Mrs Knickknack", end("320 Bro-Bucks! Kurt redet nicht mehr mit euch. Er hat auch vorher nicht geredet, aber jetzt merkt man es.", "320 Bro-Bucks! Kurt isn't speaking to you any more. He didn't speak before, but now you notice.", { wallet: 320, trust: -3 })),
    ],
  },
];
export const eveningOf = (id: unknown): Evening | undefined => EVENINGS.find((x) => x.id === id);

/** What the ending means for the next shift, in short. */
export function effectChips(e: Effect, lang: Lang): { text: string; good: boolean }[] {
  const L = (de: string, en: string) => (lang === "de" ? de : en);
  const out: { text: string; good: boolean }[] = [];
  const signed = (n: number) => `${n > 0 ? "+" : "−"}${Math.abs(n)}`;
  const pct = (f: number) => `${signed(Math.round((f - 1) * 100))} %`;
  if (e.wallet) out.push({ text: `💰 ${signed(e.wallet)} Bro-Bucks`, good: e.wallet > 0 });
  if (e.curio) out.push({ text: `🏺 ${L("Ein Stück für die Vitrine", "A piece for the cabinet")}`, good: true });
  if (e.quota) out.push({ text: `🎯 ${L("Quote morgen", "Quota tomorrow")} ${pct(e.quota)}`, good: e.quota < 1 });
  if (e.trust) out.push({ text: `💗 ${L("Vertrauen zu Beginn", "Trust at the start")} ${signed(e.trust)}`, good: e.trust > 0 });
  if (e.pay) out.push({ text: `💸 ${L("Deals zahlen", "Deals pay")} ${pct(e.pay)}`, good: e.pay > 1 });
  if (e.wait) out.push({ text: `⏳ ${L("Anrufer warten", "Callers wait")} ${pct(e.wait)} ${L("länger", "longer")}`, good: true });
  if (e.hack) out.push({ text: `💻 ${L("Minispiele", "Minigames")} ${signed(e.hack)} s`, good: e.hack > 0 });
  if (e.seconds) out.push({ text: `🕑 ${L("Schicht", "Shift")} ${signed(e.seconds)} s`, good: e.seconds > 0 });
  return out;
}

/** Money in proportion to the size of the team, like the prices in the shop. */
export const eveningMoney = (n: number, factor: number) => Math.sign(n) * Math.max(10, Math.round((Math.abs(n) * factor) / 10) * 10);
/** The text with the amount that is really meant. */
export const eveningText = (text: string, wallet: number | undefined, factor: number) => (wallet ? text.replace(String(Math.abs(wallet)), String(Math.abs(eveningMoney(wallet, factor)))) : text);
/** What a choice costs for sure (0 = nothing). */
export const choiceCost = (c: EveningChoice, factor: number) => (c.endings.every((e) => (e.effect.wallet ?? 0) < 0) ? -eveningMoney(c.endings[0].effect.wallet!, factor) : 0);

/** Which evenings can happen here and now, the new ones first. */
export function possibleEvenings(o: { branch: string; cabinet: { id: string }[]; owned: string[]; wallet: number; factor: number; seen: string[] }): Evening[] {
  const fits = EVENINGS.filter((x) => (!x.office || o.branch === "office") && (!x.curio || o.cabinet.some((c) => c.id === x.curio)) && (!x.item || o.owned.includes(x.item)));
  const fresh = fits.filter((x) => !o.seen.includes(x.id));
  // something that belongs to a thing of yours comes first
  const special = fresh.filter((x) => x.curio || x.item);
  return special.length ? special : fresh.length ? fresh : fits;
}
