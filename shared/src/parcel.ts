/**
 * The parcel without a sender: one evening a week something stands at the door. Everybody may examine it in their own way
 * and is the only one who knows the result. The team crosses out together what it can't be, and then somebody has to open it.
 */
import type { Effect } from "./evenings";
import type { Lang } from "./lang";

export const PARCEL = {
  /** Weekday (1 to 5) on which it comes: in odd weeks, and in even ones. It takes the place of the usual evening. */
  days: [4, 2],
  /** Seconds to find out, together and alone. */
  time: 100,
  solo: 90,
  /** Things on the list. */
  list: 8,
};
/** Everybody may examine it once, whoever is alone twice. (Measured: good questions find it 94 times out of 100, blind ones 74.) */
export const testsEach = (bros: number) => (bros <= 1 ? 2 : 1);

type T = Record<Lang, string>;
const t = (de: string, en: string): T => ({ de, en });

export type Sense = "shake" | "knock" | "smell" | "listen" | "lift" | "lamp";
/** Every result has a picture of its own, so that it can be found again on the list at a glance. */
export interface SenseDef { id: Sense; emoji: string; name: T; did: T; signs: Record<string, { emoji: string; text: T }> }
export const SENSES: SenseDef[] = [
  { id: "shake", emoji: "📳", name: t("Schütteln", "Shake"), did: t("hat es geschüttelt", "has shaken it"), signs: {
    rattle: { emoji: "🎲", text: t("Es klappert.", "It rattles.") }, slosh: { emoji: "💧", text: t("Es gluckert.", "It gurgles.") },
    dull: { emoji: "🧸", text: t("Da rührt sich nichts.", "Nothing moves in there.") }, moan: { emoji: "😠", text: t("Jemand beschwert sich!", "Somebody complains!") } } },
  { id: "knock", emoji: "✊", name: t("Anklopfen", "Knock"), did: t("hat angeklopft", "has knocked on it"), signs: {
    back: { emoji: "🚪", text: t("Es klopft zurück.", "It knocks back.") }, hollow: { emoji: "🥁", text: t("Es klingt hohl.", "It sounds hollow.") },
    ping: { emoji: "🔔", text: t("Es macht pling.", "It goes ping.") }, soft: { emoji: "☁️", text: t("Es macht pfff.", "It goes pfff.") } } },
  { id: "smell", emoji: "👃", name: t("Riechen", "Smell"), did: t("hat daran gerochen", "has smelled it"), signs: {
    sweet: { emoji: "🍬", text: t("Es riecht süss.", "It smells sweet.") }, cellar: { emoji: "🕸️", text: t("Es riecht nach Keller.", "It smells of cellar.") },
    sea: { emoji: "🐟", text: t("Es riecht nach Meer.", "It smells of the sea.") }, none: { emoji: "❔", text: t("Es riecht nach gar nichts. Verdächtig.", "It smells of nothing at all. Suspicious.") } } },
  { id: "listen", emoji: "👂", name: t("Horchen", "Listen"), did: t("hat das Ohr angelegt", "has put an ear to it"), signs: {
    sings: { emoji: "🎵", text: t("Es summt ein Lied.", "It hums a tune.") }, snores: { emoji: "💤", text: t("Es schnarcht.", "It snores.") },
    buzz: { emoji: "🐝", text: t("Es rauscht und brummt.", "It whooshes and buzzes.") }, quiet: { emoji: "🤫", text: t("Totenstille.", "Dead silence.") } } },
  { id: "lift", emoji: "💪", name: t("Heben", "Lift"), did: t("hat es hochgehoben", "has lifted it"), signs: {
    feather: { emoji: "🎈", text: t("Leicht wie ein Ballon.", "As light as a balloon.") }, heavy: { emoji: "🐘", text: t("Uff! Schwer wie ein Elefant.", "Oof! As heavy as an elephant.") },
    changes: { emoji: "🎢", text: t("Mal leicht, mal schwer. Seltsam.", "Light, then heavy, then light. Strange.") } } },
  { id: "lamp", emoji: "🔦", name: t("Leuchten", "Light"), did: t("hat es durchleuchtet", "has shone a light through it"), signs: {
    round: { emoji: "⚪", text: t("Der Schatten ist rund.", "The shadow is round.") }, square: { emoji: "⬛", text: t("Der Schatten ist eckig.", "The shadow is square.") },
    long: { emoji: "📏", text: t("Der Schatten ist lang und dünn.", "The shadow is long and thin.") }, moves: { emoji: "👋", text: t("Der Schatten winkt.", "The shadow is waving.") } } },
];
export const senseOf = (id: unknown) => SENSES.find((x) => x.id === id);

export interface Content {
  id: string;
  emoji: string;
  name: T;
  /** What each way of examining it brings, in the order of SENSES. */
  signs: [string, string, string, string, string, string];
  /** They knew what it was; or it was a surprise. */
  right: { text: T; effect: Effect };
  wrong: { text: T; effect: Effect };
}
const c = (id: string, emoji: string, name: [string, string], signs: Content["signs"], right: [string, string, Effect], wrong: [string, string, Effect]): Content => ({
  id, emoji, name: t(...name), signs, right: { text: t(right[0], right[1]), effect: right[2] }, wrong: { text: t(wrong[0], wrong[1]), effect: wrong[2] },
});

export const CONTENTS: Content[] = [
  c("cake", "🎂", ["Eine Torte von gestern", "Yesterday's cake"], ["dull", "soft", "sweet", "quiet", "heavy", "round"],
    ["Teller, Gabeln und eine Kerze liegen schon bereit. Auf der Torte steht «Alles Gute, Unbekannt!». Sie schmeckt grossartig.", "Plates, forks and a candle are ready. The cake says “Best wishes, stranger!”. It tastes wonderful.", { trust: 6 }],
    ["Ihr habt das Paket verkehrt herum geöffnet. Jetzt ist die Torte auf der Tastatur. Der Buchstabe K schmeckt nach Kirsche.", "You opened the parcel upside down. Now the cake is on the keyboard. The letter K tastes of cherry.", { hack: -2 }]),
  c("disco", "🕺", ["Brunos alte Discokugel", "Bruno's old disco ball"], ["rattle", "ping", "cellar", "sings", "heavy", "round"],
    ["Ihr hängt sie auf, bevor Bruno kommt. Er tanzt. Er weint ein wenig. Die Quote ist ihm heute nicht so wichtig.", "You hang it up before Bruno arrives. He dances. He cries a little. The quota isn't so important to him today.", { quota: 0.85 }],
    ["Sie rollt aus dem Paket, die Treppe hinunter und singt dabei. Bruno sucht jetzt den Schuldigen.", "It rolls out of the parcel and down the stairs, singing. Bruno is now looking for the culprit.", { quota: 1.06 }]),
  c("chicken", "🐔", ["Ein beleidigtes Huhn", "An offended chicken"], ["moan", "back", "cellar", "snores", "feather", "moves"],
    ["Ihr entschuldigt euch, noch bevor der Deckel aufgeht. Das Huhn nimmt an und legt euch ein Trinkgeld von 220 Bro-Bucks.", "You apologise before the lid is even open. The chicken accepts and lays you a tip of 220 Bro-Bucks.", { wallet: 220 }],
    ["Es steigt aus, schaut euch alle einzeln an und geht wortlos auf den Schrank. Es wird den ganzen Tag zuschauen.", "It climbs out, looks at each of you in turn and walks up onto the cupboard without a word. It will watch all day.", { trust: -2 }]),
  c("clock", "🕰️", ["Eine Kuckucksuhr ohne Kuckuck", "A cuckoo clock without a cuckoo"], ["rattle", "hollow", "cellar", "buzz", "heavy", "square"],
    ["Gudrun hat sich schon vorgestellt und die Stelle bekommen. Sie geht nach, und niemand sagt etwas.", "Gudrun has already applied and got the job. She runs slow, and nobody says a word.", { seconds: 30 }],
    ["Sie schlägt dreizehn. Jede Stunde. Alle zucken, auch die Anrufer.", "It strikes thirteen. Every hour. Everybody jumps, the callers too.", { trust: -2 }]),
  c("umbrella", "☂️", ["Ein Schirm, der schon nass ist", "An umbrella that is wet already"], ["slosh", "hollow", "sea", "quiet", "feather", "long"],
    ["Ihr spannt ihn draussen auf. Unter dem Schirm regnet es Kleingeld: 200 Bro-Bucks.", "You open it outside. Under the umbrella it rains small change: 200 Bro-Bucks.", { wallet: 200 }],
    ["Ihr spannt ihn drinnen auf. Jetzt habt ihr nasse Socken und sieben Minuten Pech.", "You open it indoors. Now you have wet socks and seven minutes of bad luck.", { hack: -2 }]),
  c("ducks", "🦆", ["Hundert Quietsche-Enten", "A hundred rubber ducks"], ["moan", "soft", "none", "sings", "feather", "round"],
    ["Ihr stellt sie in Reih und Glied auf. Wer anruft, hört im Hintergrund hundertfaches Vertrauen.", "You line them up neatly. Whoever calls hears a hundredfold trust in the background.", { trust: 5 }],
    ["Sie ergiessen sich über den ganzen Boden. Jeder Schritt quietscht. Jeder.", "They flood the whole floor. Every step squeaks. Every single one.", { trust: -2 }]),
  c("sea", "🌊", ["Ein Stück Meer", "A piece of the sea"], ["slosh", "soft", "sea", "buzz", "heavy", "moves"],
    ["Die Badewanne steht schon da. Das Meer rauscht leise neben dem Drucker, und alle Anrufer wollen in der Leitung bleiben.", "The bathtub is ready. The sea murmurs next to the printer, and every caller wants to stay on the line.", { wait: 1.4 }],
    ["Es war Flut. Paul ist jetzt Schwimmer. Ein Krebs hat euren Stuhl.", "It was high tide. Paul is a swimmer now. A crab has your chair.", { hack: -2 }]),
  c("trumpet", "🎺", ["Eine Trompete mit Heimweh", "A homesick trumpet"], ["rattle", "ping", "none", "sings", "heavy", "long"],
    ["Ihr spielt ihr das Lied ihrer Heimat vor. Sie weint, dann spielt sie bei jedem Deal einen Tusch.", "You play her the song of her homeland. She cries, and then she plays a fanfare for every deal.", { pay: 1.12 }],
    ["TÄTERÄÄÄ! Direkt ins Ohr. Paul hört heute nur noch die Farbe Blau.", "TA-DAAAA! Right in the ear. All Paul can hear today is the colour blue.", { hack: -2 }]),
  c("parcel", "📦", ["Noch ein Paket", "Another parcel"], ["dull", "hollow", "none", "quiet", "changes", "square"],
    ["Und darin noch eins. Und noch eins. Ihr wusstet es und habt durchgehalten: Im kleinsten liegt etwas für die Vitrine.", "And another one inside. And another one. You knew and kept going: the smallest one holds something for the cabinet.", { curio: true }],
    ["Und darin noch eins. Und noch eins. Nach dem neunten gebt ihr auf. Jetzt habt ihr sehr viel Karton.", "And another one inside. And another one. After the ninth you give up. Now you have a lot of cardboard.", {}]),
  c("cloud", "🌧️", ["Eine kleine Regenwolke", "A small rain cloud"], ["slosh", "soft", "none", "snores", "changes", "moves"],
    ["Ihr bindet sie am Kaktus fest. Er ist noch nie so glücklich gewesen, und das hört man am Telefon.", "You tie it to the cactus. It has never been so happy, and you can hear it on the phone.", { trust: 5 }],
    ["Sie erschrickt und regnet auf den Drucker. Der Drucker regnet zurück.", "It gets a fright and rains on the printer. The printer rains back.", { hack: -2 }]),
  c("moustache", "🧔", ["Brunos Ersatz-Schnurrbart", "Bruno's spare moustache"], ["dull", "soft", "sweet", "snores", "feather", "long"],
    ["Ihr legt ihn Bruno frisch gebürstet auf den Tisch. Er sagt nichts. Aber die Quote ist plötzlich kleiner.", "You put it on Bruno's desk, freshly brushed. He says nothing. But the quota is suddenly smaller.", { quota: 0.88 }],
    ["Er springt Paul ins Gesicht und will nicht mehr weg. Paul brüllt jetzt auch. Nur leiser.", "It jumps onto Paul's face and refuses to leave. Now Paul yells, too. Only more quietly.", { quota: 1.05 }]),
  c("hive", "🍯", ["Ein Bienenstock auf Reisen", "A beehive on holiday"], ["rattle", "hollow", "sweet", "buzz", "changes", "round"],
    ["Ihr stellt Blumen ans Fenster. Die Bienen bleiben eine Nacht und zahlen mit Honig. Den verkauft Gudrun für 230 Bro-Bucks.", "You put flowers by the window. The bees stay for a night and pay in honey. Gudrun sells it for 230 Bro-Bucks.", { wallet: 230 }],
    ["Die Bienen halten die Telefone für Blumen. Man kommt fast nicht dran.", "The bees think the phones are flowers. You can hardly get near them.", { hack: -2 }]),
  c("ghost", "👻", ["Ein schüchterner Geist", "A shy ghost"], ["moan", "back", "cellar", "quiet", "feather", "moves"],
    ["Ihr macht das Licht aus und flüstert Hallo. Er traut sich heraus und hilft heute beim Hacken. Durch Wände geht das leichter.", "You turn off the light and whisper hello. He dares to come out and helps with the hacking today. It's easier through walls.", { hack: 6 }],
    ["Er erschrickt so sehr, dass er unsichtbar wird. Irgendwo weint jetzt eine Schublade.", "He gets such a fright that he turns invisible. Somewhere a drawer is crying now.", { trust: -2 }]),
  c("paul", "🧑‍🎓", ["Praktikant Paul", "Paul the Intern"], ["moan", "back", "sweet", "snores", "heavy", "moves"],
    ["«Ich wollte nur das Porto testen.» Ihr habt Luftlöcher gemacht und ihm einen Keks gereicht. Er ist heute doppelt so fleissig.", "“I only wanted to test the postage.” You made air holes and passed him a biscuit. He works twice as hard today.", { hack: 5, trust: 2 }],
    ["Er sass seit Dienstag drin. Niemand hat ihn vermisst. Es wird ein stiller Tag.", "He'd been in there since Tuesday. Nobody missed him. It's going to be a quiet day.", { trust: -2 }]),
];
export const contentOf = (id: unknown) => CONTENTS.find((x) => x.id === id);
export const signOf = (x: Content, s: Sense) => x.signs[SENSES.findIndex((y) => y.id === s)];

export interface ParcelView {
  /** What it could be. */
  list: string[];
  /** What has been done to it, and what came out (the others only see who knows). */
  tests: { by: string; sense: Sense; sign: string }[];
  each: number;
  /** Crossed out by whom. */
  crossed: Record<string, string>;
  /** Who wants to open it, and as what. */
  picks: Record<string, string>;
  /** End: what it was, and what they said. */
  was: string;
  said: string;
}

/** Could it be this, after everything these tests say? */
export const fits = (x: Content, tests: { sense: Sense; sign: string }[]) => tests.every((y) => signOf(x, y.sense) === y.sign);

/** One thing, and others that are rather like it: good questions lead to it, but none gives it away alone. */
export function packParcel(n: number, seen: string[], random: () => number): { was: string; list: string[] } {
  const shuffle = <X>(x: X[]) => x.map((v) => ({ v, r: random() })).sort((a, b) => a.r - b.r).map((y) => y.v);
  const fresh = CONTENTS.filter((x) => !seen.includes(x.id));
  const it = shuffle(fresh.length ? fresh : CONTENTS)[0];
  let best = { score: -1, list: [] as Content[] };
  for (let i = 0; i < 40; i++) {
    const others = shuffle(CONTENTS.filter((x) => x !== it)).slice(0, n - 1);
    // for every way to examine it: how many of the others would react the same way? A few is good, most of them is too many
    const same = SENSES.map((s) => others.filter((x) => signOf(x, s.id) === signOf(it, s.id)).length);
    const score = same.reduce((sum, k) => sum + (k === 0 ? 0 : Math.min(k, 3)), 0);
    if (score > best.score) best = { score, list: others };
  }
  return { was: it.id, list: shuffle([it, ...best.list]).map((x) => x.id) };
}
