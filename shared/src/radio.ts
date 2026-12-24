/**
 * Radio Coo: Gudrun the pigeon is on air. She talks about what has really happened in this shift, and in between there are
 * the weather, the traffic and some advertising. Twice a shift there is a word of the hour: whoever gets it into a sentence
 * on the phone wins Bro-Bucks for the team.
 */
import type { Lang } from "./lang";

export const RADIO = {
  /** Seconds until the first programme, and between two. */
  first: 25,
  every: 48,
  /** A programme stays that long. */
  show: 13,
  /** The word of the hour: when (share of the shift), how long, and what it brings (times the size of the team). */
  contests: [0.28, 0.66],
  contest: 55,
  prize: 70,
  /** It has to be a sentence, not only the word. */
  sentence: 4,
  /** So many horns or pokes until somebody complains. */
  loud: 8,
  pokes: 5,
  /** Nobody on the phone for so many seconds. */
  quiet: 45,
};

/** Things that really happened. {p} = who, {c} = the caller, {t} = what it was about, {n} = a number. */
export type Moment = "paid" | "big" | "quick" | "hangup" | "baited" | "exposed" | "curio" | "missed" | "horns" | "pokes" | "quiet" | "quota" | "behind" | "pair" | "vip" | "inspected" | "busted" | "hack" | "won" | "calmed" | "refund" | "trapped" | "human" | "played";
type T = Record<Lang, string>;
const t = (de: string, en: string): T => ({ de, en });

export const REPORTS: Record<Moment, T[]> = {
  paid: [
    t("Eilmeldung: {c} hat soeben «{t}» gekauft. Experten sprechen von einem Dienstag.", "Breaking news: {c} has just bought “{t}”. Experts call it a Tuesday."),
    t("{p} hat {c} überzeugt. Wir haben nachgefragt: {c} hat aufgelegt. Zufrieden.", "{p} has convinced {c}. We asked {c} about it, who hung up. Happily."),
    t("Gratulation an {p}! {n} Bro-Bucks! Davon könnte ich 4000 Brösel kaufen. Ich sage es nur.", "Congratulations to {p}! {n} Bro-Bucks! That would buy 4000 crumbs. I'm just saying."),
    t("Aus der Wirtschaft: «{t}» ist so gut wie ausverkauft. Danke, {p}.", "Business news: “{t}” is almost sold out. Thank you, {p}."),
    t("{c} erzählt der ganzen Nachbarschaft von {p}. Wir haben Mitleid mit der Nachbarschaft.", "{c} is telling the whole neighbourhood about {p}. We feel for the neighbourhood."),
  ],
  big: [
    t("{n} Bro-Bucks! Auf einmal! {p} geht heute nicht zu Fuss nach Hause, sondern mit dem Lift!", "{n} Bro-Bucks! All at once! {p} isn't walking home tonight but taking the lift!"),
    t("Sensation! {p} knackt den Tresor von {c}. Mit Worten. Ich brauche dafür immer den Schnabel.", "Sensation! {p} has cracked {c}'s safe. With words. I always need my beak for that."),
  ],
  quick: [
    t("Neuer Rekord: {p} hat {c} schneller überzeugt, als ich «Gurr» sagen kann. Gurr.", "New record: {p} convinced {c} faster than I can say “coo”. Coo."),
    t("Das ging flott, {p}. {c} hat noch nicht einmal den Kaffee umgerührt.", "That was quick, {p}. {c} hasn't even stirred the coffee yet."),
  ],
  hangup: [
    t("{c} hat bei {p} aufgelegt. Wir spielen jetzt ein trauriges Lied. *gurrt in Moll*", "{c} hung up on {p}. We're now playing a sad song. *coos in a minor key*"),
    t("Suchmeldung: {p} vermisst {c}. Zuletzt gehört: *klick*.", "Missing: {p} is looking for {c}. Last heard: *click*."),
    t("Kopf hoch, {p}! Bei mir legen auch alle auf. Ich bin eine Taube.", "Chin up, {p}! Everybody hangs up on me, too. I'm a pigeon."),
    t("{c} war nicht überzeugt. {p} war es auch nicht. Immerhin seid ihr euch einig.", "{c} wasn't convinced. Neither was {p}. At least you agree."),
  ],
  baited: [t("Warnung an alle Hörer: Wer am Telefon zu nett ist, ist kein Kunde. Gezeichnet: {p}, ärmer, aber klüger.", "A warning to all listeners: whoever is too nice on the phone isn't a customer. Signed: {p}, poorer but wiser."), t("{p} ist auf {c} hereingefallen. Hier im Studio lacht niemand. *gurrt verdächtig*", "{p} fell for {c}. Nobody in the studio is laughing. *coos suspiciously*")],
  exposed: [t("{p} hat einen Scambaiter enttarnt! Meisterdetektive, meldet euch: Es gibt Konkurrenz!", "{p} has exposed a scambaiter! Master detectives, watch out: you've got competition!")],
  curio: [t("Neu in der Vitrine: «{t}». Der Eintritt ist frei. Der Austritt kostet.", "New in the cabinet: “{t}”. Entry is free. Leaving costs extra."), t("{p} nimmt statt Geld «{t}». Unser Finanzexperte ist gerade vom Ast gefallen.", "{p} took “{t}” instead of money. Our financial expert has just fallen off his branch.")],
  missed: [t("{c} hat so lange gewartet, dass die Warteschleife jetzt ein eigenes Album herausbringt.", "{c} has been waiting for so long that the hold music is releasing its own album."), t("Niemand hat bei {c} abgenommen. Ich hätte es getan. Aber ich habe keine Daumen.", "Nobody picked up when {c} called. I would have. But I have no thumbs.")],
  horns: [t("Aus dem Haus erreichen uns Beschwerden über eine Tröte. Die Tröte gibt keinen Kommentar ab. Sie trötet.", "We're receiving complaints from the building about a horn. The horn has no comment. It honks.")],
  pokes: [t("In eigener Sache: Jemand stupst die Moderatorin. Während der Sendung. Mehrfach. Wir haben Namen.", "A note on our own behalf: somebody keeps poking the presenter. During the show. We have names.")],
  quiet: [t("Es ist so still im Büro, dass ich meine eigenen Federn wachsen höre.", "It's so quiet in the office that I can hear my feathers growing."), t("Hier der Verkehrsfunk: Auf den Telefonleitungen herrscht gähnende Leere. Bitte abnehmen!", "And now the traffic news: the phone lines are yawningly empty. Please pick up!")],
  quota: [t("Die Quote ist geschafft! Chef Bruno hat gelächelt. Es sah weh aus.", "You've made the quota! Boss Bruno smiled. It looked painful.")],
  behind: [t("Halbzeit! Die Quote liegt vorn. Ihr liegt … auch irgendwo. Gurr auf, Bros!", "Half-time! The quota is in the lead. You are … somewhere, too. Chins up, Bros!")],
  pair: [t("Wunder am Telefon: {c} sind sich einig! Mein Mann und ich schaffen das nicht einmal beim Nestbau.", "A miracle on the phone: {c} agree! My husband and I can't even manage that when building a nest.")],
  vip: [t("Roter Teppich im Büro! {c} war dran, höchstpersönlich. {p} hat sich beim Verbeugen den Kopf am Hörer gestossen.", "Red carpet at the office! {c} was on the phone, in person. {p} bumped their head on the receiver while bowing.")],
  inspected: [t("Grosse Eröffnung: Der Blumenladen im zweiten Stock hat keinen einzigen Strauss, aber beste Bewertungen vom Amt.", "Grand opening: the flower shop on the second floor doesn't have a single bouquet but top marks from the inspector.")],
  busted: [t("Der Blumenladen im zweiten Stock musste schliessen. Er hatte acht Minuten geöffnet. Wir werden ihn vermissen.", "The flower shop on the second floor had to close. It was open for eight minutes. We shall miss it.")],
  hack: [t("{p} hat den Computer von {c} aufgeräumt. Unaufgefordert. So sind sie, die Bros.", "{p} tidied up {c}'s computer. Without being asked. That's the Bros for you.")],
  calmed: [t("Historischer Moment: Reklamations-Rita ist zufrieden. {p} hat es geschafft. Bitte schauen Sie nach, ob der Himmel noch oben ist.", "Historic moment: Complaints Rita is content. {p} did it. Please check whether the sky is still up.")],
  human: [
    t("Sensation! {p} hat bei einer Hotline einen MENSCHEN erreicht! Forscher sind unterwegs, um ihn zu zählen.", "Sensation! {p} has reached a HUMAN on a hotline! Scientists are on their way to count them."),
    t("Die Telefone gehen wieder. {p} hat das Menü besiegt. Drücken Sie die 1, wenn Sie das auch toll finden. Gurr.", "The phones are working again. {p} has beaten the menu. Press 1 if you think that's great, too. Coo."),
  ],
  played: [
    t("Verwählt und trotzdem glücklich: {c} hat bei Bros Inc. «{t}» erreicht. {p} macht das jetzt offenbar auch noch.", "Wrong number, and happy anyway: {c} got “{t}” at Bros Inc. It seems {p} does that now, too."),
    t("{p} hat für {c} einfach «{t}» gespielt. Ich spiele seit Jahren eine Nachrichtensprecherin. Es klappt.", "{p} simply played “{t}” for {c}. I've been playing a newsreader for years. It works."),
  ],
  trapped: [
    t("Eilmeldung: Ein Callcenter ist auf ein Callcenter hereingefallen. {p} hat bei «{t}» zurückgerufen. Wir lachen nicht. Doch, wir lachen.", "Breaking news: a call centre has fallen for a call centre. {p} called back “{t}”. We aren't laughing. Yes, we are."),
    t("{p} hat zurückgerufen. Bei «{t}». Freiwillig! Gurr. Meine Küken haben das durchschaut, und die sind noch im Ei.", "{p} called back. “{t}”, of all people. Voluntarily! Coo. My chicks saw through it, and they're still in the egg."),
  ],
  refund: [t("Reklamations-Rita hat sich {n} Bro-Bucks zurückgeholt. Der Brüllton war bis ins Studio zu hören. Meine Eier wackeln noch.", "Complaints Rita got {n} Bro-Bucks back. We could hear the shouting in the studio. My eggs are still wobbling.")],
  won: [t("Das Wort der Stunde hat {p} geknackt! Der Preis wird in Scheinen ausgezahlt. Leider nicht in Bröseln.", "{p} got the word of the hour! The prize is paid in notes. Not in crumbs, unfortunately.")],
};

/** In between: advertising, weather, traffic, and the horoscope for {p}. */
export const FILLERS: { id: string; text: T; place?: string }[] = [
  { id: "ad-crumbs", text: t("Werbung: «Brösel-Bert», der Brösel für den Vogel von Welt. Jetzt auch ohne Brot!", "Advertisement: “Crumby Bert”, the crumb for birds of the world. Now also without bread!") },
  { id: "ad-chair", text: t("Werbung: Der Bürostuhl «Rückgrat 3000». Er dreht sich. Sie auch. Irgendwann wird allen schlecht.", "Advertisement: the office chair “Backbone 3000”. It spins. So do you. Eventually everybody feels sick.") },
  { id: "ad-nest", text: t("Werbung: Nest-Sofa «Zweiglein». 200 Äste, keine Anleitung.", "Advertisement: nest sofa “Twiggy”. 200 branches, no instructions.") },
  { id: "ad-sock", text: t("Werbung: Einzelsocken-Paradies! Kommen Sie mit einer, gehen Sie mit einer anderen!", "Advertisement: Odd Sock Paradise! Come with one, leave with another!") },
  { id: "ad-tape", text: t("Werbung: Klebeband. Es hält. Mehr wissen wir auch nicht.", "Advertisement: sticky tape. It sticks. That's all we know.") },
  { id: "ad-coach", text: t("Werbung: Fliegen lernen in nur einem Schritt! Fensterbrett nicht inbegriffen.", "Advertisement: learn to fly in just one step! Windowsill not included.") },
  { id: "w-paper", text: t("Das Wetter: leichter Papierregen über dem Drucker, sonst heiter bis bürokratisch.", "The weather: light paper showers over the printer, otherwise sunny to bureaucratic.") },
  { id: "w-coffee", text: t("Das Wetter: Von der Kaffeemaschine her zieht Dampf auf. Gegen Mittag Milchschaum.", "The weather: steam is moving in from the coffee machine. Milk foam towards noon.") },
  { id: "w-boss", text: t("Unwetterwarnung: Ein Tief namens Bruno liegt über dem Chefbüro. Böen bis zur Schreibtischkante.", "Weather warning: a low called Bruno is sitting over the boss's office. Gusts up to the edge of the desk.") },
  { id: "tr-chair", text: t("Der Verkehr: Im Flur kommt es wegen eines quer gerollten Bürostuhls zu acht Zentimetern Stau.", "Traffic: an office chair standing crosswise in the hallway has caused a three-inch jam.") },
  { id: "tr-lift", text: t("Der Verkehr: Der Lift fährt heute nur nach oben. Wer runter will, muss warten, bis das Haus umfällt.", "Traffic: today the lift only goes up. If you want to go down, please wait until the building falls over.") },
  { id: "tr-pigeon", text: t("Der Verkehr: Freie Fahrt auf allen Dächern. Auf dem Kirchturm bitte Zwei-Tauben-Abstand halten.", "Traffic: all roofs are clear. On the church tower, please keep a distance of two pigeons.") },
  { id: "h-star", text: t("Das Horoskop für {p}: Der Mond steht im Kopierer. Rechnen Sie mit Wiederholungen. Rechnen Sie mit Wiederholungen.", "The horoscope for {p}: the moon is in the photocopier. Expect repetitions. Expect repetitions.") },
  { id: "h-luck", text: t("Das Horoskop für {p}: Heute klappt alles. Vor allem Klappstühle.", "The horoscope for {p}: today everything will fold into place. Especially folding chairs.") },
  { id: "h-love", text: t("Das Horoskop für {p}: Jemand denkt an Sie. Es ist der Drucker. Er will Papier.", "The horoscope for {p}: somebody is thinking of you. It's the printer. It wants paper.") },
  { id: "song", text: t("Sie hören jetzt «Gurr, gurr, gurr» in der Langfassung. *gurrt elf Minuten*", "You're now listening to “Coo, Coo, Coo”, the extended version. *coos for eleven minutes*") },
  { id: "recipe", text: t("Das Rezept des Tages: Man nehme ein Brötchen. Man lasse es fallen. Fertig.", "Recipe of the day: take a roll. Drop it. Done.") },
  { id: "sport", text: t("Der Sport: Im Büroklammer-Weitwurf führt Praktikant Paul. Getroffen hat er leider Bruno.", "Sports: Paul the Intern is leading in the paper clip throw. Unfortunately he hit Bruno.") },
  { id: "moon", place: "moon", text: t("Das Wetter auf dem Mond: keins. Und das seit vier Milliarden Jahren.", "The weather on the moon: none. As it has been for four billion years.") },
  { id: "ship", place: "ship", text: t("Der Seewetterbericht: Wellen. Dann Wellen. Zum Abend hin vereinzelt Wellen.", "The shipping forecast: waves. Then waves. Scattered waves towards evening.") },
  { id: "train", place: "train", text: t("Der Zugfunk: Wir haben zwei Minuten Verspätung. Die Verspätung hat ihrerseits auch Verspätung, also sind wir pünktlich.", "Train radio: we are two minutes late. The delay is late as well, so we are on time.") },
  { id: "volcano", place: "volcano", text: t("Das Wetter am Vulkan: 41 Grad, gefühlt Fondue. Bitte keine Brotstücke hineinhalten. Ausser für mich.", "The weather at the volcano: 41 degrees, feels like fondue. Please don't dip any bread. Unless it's for me.") },
];

/** The words of the hour: easy to say, hard to fit in. */
export const WORDS: { emoji: string; word: T; also?: Partial<Record<Lang, string[]>> }[] = [
  { emoji: "🥞", word: t("Pfannkuchen", "Pancake") }, { emoji: "🦒", word: t("Giraffe", "Giraffe") }, { emoji: "🌈", word: t("Regenbogen", "Rainbow") }, { emoji: "🪥", word: t("Zahnbürste", "Toothbrush") }, { emoji: "🦛", word: t("Nilpferd", "Hippo") },
  { emoji: "🧀", word: t("Käsekuchen", "Cheesecake") }, { emoji: "🎳", word: t("Kegelbahn", "Bowling") }, { emoji: "🪂", word: t("Fallschirm", "Parachute") }, { emoji: "🥔", word: t("Kartoffelsalat", "Potato salad") }, { emoji: "🧤", word: t("Handschuh", "Glove"), also: { de: ["handschuhe"] } },
  { emoji: "🚜", word: t("Traktor", "Tractor") }, { emoji: "🪅", word: t("Luftschlange", "Party streamer"), also: { en: ["streamer"] } }, { emoji: "🐙", word: t("Tintenfisch", "Octopus") }, { emoji: "🛶", word: t("Paddelboot", "Canoe") }, { emoji: "🍿", word: t("Popcorn", "Popcorn") },
  { emoji: "🦔", word: t("Igel", "Hedgehog") }, { emoji: "🪗", word: t("Akkordeon", "Accordion") }, { emoji: "🧁", word: t("Törtchen", "Cupcake") }, { emoji: "🎢", word: t("Achterbahn", "Roller coaster") }, { emoji: "🥨", word: t("Laugenbrezel", "Pretzel"), also: { de: ["brezel"] } },
];
export const saysWord = (text: string, w: (typeof WORDS)[number], lang: Lang): boolean => {
  const said = ` ${text.toLowerCase().replace(/ß/g, "ss").replace(/[^\p{L}]+/gu, " ")} `;
  return [w.word[lang].toLowerCase(), ...(w.also?.[lang] ?? [])].some((x) => said.includes(` ${x}`));
};
export const contestText = (w: (typeof WORDS)[number], prize: number, lang: Lang) =>
  lang === "de" ? `Das Wort der Stunde ist «${w.word.de}» ${w.emoji}! Wer es am Telefon in einen Satz einbaut, gewinnt ${prize} Bro-Bucks!` : `The word of the hour is “${w.word.en}” ${w.emoji}! Get it into a sentence on the phone and win ${prize} Bro-Bucks!`;
