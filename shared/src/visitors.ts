/**
 * Visitors: whoever has been happy with the Bros drops by, sits in the armchair for a shift, helps in their own way and has
 * three things to tell. After the third one there is a small present.
 */
import type { Lang } from "./lang";

export const VISIT = {
  fromDay: 3,
  /** How often somebody comes (the first one for sure), and how many visits until the same one may come again. */
  chance: 0.65,
  rest: 4,
  /** The help: trust at the start, how much longer callers wait, seconds in minigames and calls, pay, trust for jokes. */
  trust: 4, wait: 0.25, hack: 5, seconds: 15, pay: 0.08, joke: 3,
  /** Share of the quota they leave behind after a good chat. */
  gift: 0.06,
};
export type VisitPerk = "trust" | "wait" | "hack" | "seconds" | "pay" | "joke";
type T = Record<Lang, string>;
export interface Visitor { id: string; perk: VisitPerk; how: T; says: [T, T, T] }
const v = (id: string, perk: VisitPerk, how: [string, string], ...says: [[string, string], [string, string], [string, string]]): Visitor => ({
  id, perk, how: { de: how[0], en: how[1] }, says: says.map(([de, en]) => ({ de, en })) as [T, T, T],
});

export const VISITORS: Visitor[] = [
  v("gustav", "wait", ["erzählt den Wartenden von der See", "tells everybody on hold about the sea"],
    ["Schönes Büro. Zu wenig Möwen.", "Nice office. Not enough seagulls."],
    ["Helga wartet draussen. Sie mag keine Türen. Sie sagt, Türen sind Wände mit Meinung.", "Helga is waiting outside. She doesn't like doors. She says doors are walls with opinions."],
    ["Im Leuchtturm war es stiller. Hier ist es besser. Sagen Sie das niemandem.", "It was quieter in the lighthouse. It's better here. Don't tell anyone."]),
  v("kiki", "pay", ["filmt alles, und vor der Kamera ist niemand geizig", "films everything, and nobody is stingy on camera"],
    ["Hiii! Tut so, als wär ich nicht da! Aber winkt!", "Hiii! Pretend I'm not here! But wave!"],
    ["Mein Video über eure Kaffeemaschine hat 11 Aufrufe. Sie hat jetzt einen Agenten.", "My video about your coffee machine has 11 views. It has an agent now."],
    ["Ganz ehrlich? Ohne Kamera bin ich auch ganz gern hier.", "Honestly? I like it here without the camera, too."]),
  v("balduin", "hack", ["rechnet bei jedem Minispiel leise mit", "quietly does the maths in every minigame"],
    ["Ihr Sessel wackelt 0,4 Grad nach Osten. Faszinierend.", "Your armchair wobbles 0.4 degrees to the east. Fascinating."],
    ["Ich habe Ihre Quote nachgerechnet. Sie ist aus der Luft gegriffen. Aber aus sehr guter Luft.", "I've checked your quota. It's pulled out of thin air. But very good air."],
    ["Meine Frau sagte immer: Balduin, geh mal unter Leute. Nun sitze ich hier. Sie hatte recht.", "My wife always said: Baldwin, go and see people. Here I am. She was right."]),
  v("wilma", "seconds", ["stoppt die Zeit und vergisst sie dann", "stops the time and then forgets about it"],
    ["Ich hab nur kurz Zeit! Also so drei Stunden.", "I can only stay a moment! Three hours or so."],
    ["Turbo sitzt in meiner Tasche. Er ist gestern losgekrochen und noch nicht oben.", "Turbo is in my bag. He started climbing out yesterday."],
    ["Wisst ihr, was schön ist? Einmal sitzen. Muss ich öfter machen. Zack, fertig!", "You know what's nice? Sitting down. I should do it more. There, done!"]),
  v("lotte", "trust", ["verteilt Kekse, und das hört man durchs Telefon", "hands out cookies, and you can hear it on the phone"],
    ["Ihr seid alle viel zu dünn. Auch der Drucker.", "You're all much too thin. The printer, too."],
    ["Der da mit dem Schnurrbart brüllt nur, weil er Hunger hat. Ich habe ihm ein Brot geschmiert.", "The one with the moustache only yells because he's hungry. I've made him a sandwich."],
    ["Mein Enkel ruft nie an. Aber ihr ruft an. Mit Quatsch. Das ist auch schön.", "My grandson never calls. But you do. With nonsense. That's nice, too."]),
  v("ronny", "wait", ["hält die Telefonleitung fest, mit beiden Armen", "holds on to the phone line with both arms"],
    ["Bro! Ich hab euren Schrank hochgehoben. Er wollte das.", "Bro! I lifted your cupboard. It wanted me to."],
    ["Darf ich den Praktikanten stemmen? Er hat genickt. Oder gezittert.", "Can I bench-press the intern? He nodded. Or trembled."],
    ["Manchmal bin ich gar nicht stark, Bro. Dann stricke ich. Schals. Der Yeti hat einen.", "Sometimes I'm not strong at all, bro. Then I knit. Scarves. The yeti has one."]),
  v("paragraf", "pay", ["stempelt jeden Deal, das macht Eindruck", "stamps every deal, and that impresses people"],
    ["Ich bin privat hier. Bitte hier unterschreiben, dass ich privat hier bin.", "I'm here in private. Please sign here that I'm here in private."],
    ["Ihre Zimmerpflanze hat keinen Ausweis. Ich habe ihr einen ausgestellt.", "Your pot plant has no papers. I've issued some."],
    ["Zu Hause habe ich ein Formular für Spass. Heute habe ich es zum ersten Mal ausgefüllt.", "At home I have a form for fun. Today I filled it in for the first time."]),
  v("zwirbel", "pay", ["sitzt sehr vornehm da, das hebt die Preise", "sits there looking noble, which raises the prices"],
    ["Ein Sessel mit nur vier Beinen. Wie ländlich.", "An armchair with only four legs. How rustic."],
    ["Mein Schnurrbart fragt, ob Ihr Chef seinen verkaufen würde.", "My moustache asks whether your boss would sell his."],
    ["Im Schloss hallt es, wenn man lacht. Hier lacht jemand zurück. Bemerkenswert.", "In the castle it echoes when you laugh. Here somebody laughs back. Remarkable."]),
  v("dezibel", "joke", ["lacht bei jedem Witz mit, und zwar LAUT", "laughs along with every joke, LOUDLY"],
    ["ICH FLÜSTERE HEUTE! EXTRA FÜR EUCH!", "I'M WHISPERING TODAY! JUST FOR YOU!"],
    ["EUER DRUCKER HAT EINEN HAMMER-BEAT! ICH NEHME IHN AUF! ER WILL 50 PROZENT!", "YOUR PRINTER HAS A KILLER BEAT! I'M RECORDING IT! IT WANTS 50 PERCENT!"],
    ["Zu Hause ist es manchmal so still. (Das war leise. Habt ihr das gehört? Gut.)", "It's so quiet at home sometimes. (That was soft. Did you hear it? Good.)"]),
  v("vesper", "seconds", ["hat seit 1612 alle Zeit der Welt und teilt sie", "has had all the time in the world since 1612, and shares it"],
    ["Sie haben mich hereingebeten. Das war mutig. Danke.", "You invited me in. That was brave. Thank you."],
    ["Der Sessel ist bequem. Fast wie ein Deckel ohne Kiste.", "The armchair is comfortable. Almost like a lid without a box."],
    ["Vierhundert Jahre, und niemand hat mir je einen Kakao angeboten. Bis heute. Er ist noch warm.", "Four hundred years, and nobody ever offered me cocoa. Until today. It's still warm."]),
  v("blechbert", "hack", ["redet den Computern gut zu", "has a kind word for the computers"],
    ["Ich sitze. Ich wurde zum Stehen gebaut. Es ist herrlich.", "I am sitting. I was built to stand. It is glorious."],
    ["Ihre Kaffeemaschine und ich haben gemeinsame Verwandte. Sie grüsst Tante Mikrowelle.", "Your coffee machine and I have relatives in common. She sends her love to Aunt Microwave."],
    ["Heute hat mich jemand gefragt, wie es MIR geht. Ich musste kurz neu starten.", "Today somebody asked how I was doing. I had to restart for a moment."]),
  v("buh", "hack", ["schwebt durch jede Firewall", "floats through every firewall"],
    ["Buh! Entschuldigung. Gewohnheit. Hallo.", "Boo! Sorry. Habit. Hello."],
    ["Ich sitze gar nicht im Sessel. Ich schwebe knapp darüber. Aus Höflichkeit.", "I'm not really sitting in the armchair. I'm floating just above it. Out of politeness."],
    ["Hier erschrickt niemand. Zuerst war ich beleidigt. Jetzt finde ich es gemütlich.", "Nobody gets a fright here. At first I was offended. Now I find it cosy."]),
  v("kompass", "wait", ["steuert die Warteschleife an allen Klippen vorbei", "steers the queue past all the rocks"],
    ["Ahoi! Ich wollte zum Bäcker. Fast geschafft!", "Ahoy! I was looking for the bakery. So close!"],
    ["Der Papagei sagt, das hier sei kein Schiff. Der Papagei hat heute Landgang.", "The parrot says this isn't a ship. The parrot has shore leave today."],
    ["Eine Mannschaft erkennt man daran, wer den Kaffee teilt. Ihr seid eine.", "You know a crew by who shares the coffee. You are one."]),
  v("yeti", "trust", ["ist warm und flauschig, und das hört man", "is warm and fluffy, and people can hear it"],
    ["Ich bin nicht hier. Im Sessel sitzt eine Decke.", "I'm not here. That's a blanket in the armchair."],
    ["Die Decke möchte sagen, dass sie es hier etwas warm findet. Aber nett.", "The blanket would like to say it's a little warm in here. But nice."],
    ["Alle suchen mich, und keiner bleibt. Ihr habt mir einfach einen Platz frei gehalten.", "Everybody looks for me, and nobody stays. You just kept a seat for me."]),
  v("minka", "trust", ["schnurrt in jeden Hörer", "purrs into every receiver"],
    ["Mrrr. *rollt sich ein* (🐾: «Mein Sessel.»)", "Mrrr. *curls up* (🐾: “My armchair.”)"],
    ["Miau. *legt eine Pfote auf die Quote* (🐾: «Auch meins.»)", "Meow. *puts a paw on the quota* (🐾: “Mine, too.”)"],
    ["Prrrt. *lässt sich kraulen* (🐾: «Sag es keinem Hund.»)", "Prrrt. *allows a scratch* (🐾: “Don't tell any dogs.”)"]),
  v("ottokar", "seconds", ["hält eure Uhr für Hexerei und hat sie angehalten", "takes your clock for witchcraft and has stopped it"],
    ["Potztausend! Ein Sessel ohne Rosshaar!", "Good gracious! An armchair without horsehair!"],
    ["Man zeigte mir ein Fenster, das leuchtet. Darin war eine Katze. Ich habe sie gegrüsst.", "I was shown a glowing window. There was a cat in it. I greeted her."],
    ["130 Jahre bin ich gereist, um einen Tee zu trinken. Es hat sich gelohnt.", "I have travelled 130 years for a cup of tea. It was worth it."]),
  v("navina", "hack", ["kennt den kürzesten Weg in jeden Computer", "knows the shortest way into every computer"],
    ["Sie sitzen bereits. Bitte bleiben Sie auf diesem Sessel.", "You are already seated. Please remain on this armchair."],
    ["In 200 Metern befindet sich Kuchen. Ich habe das überprüft. Dreimal.", "There is cake in 200 metres. I have checked. Three times."],
    ["Route wird berechnet … Ziel: zu Hause. Seltsam. Es zeigt hierher.", "Calculating route … destination: home. Odd. It points here."]),
  v("sphinx", "wait", ["stellt den Wartenden Rätsel, dann vergeht die Zeit", "asks everybody on hold riddles, so time flies"],
    ["Was hat vier Beine, zwei Arme und ist besetzt? Dieser Sessel.", "What has four legs, two arms and is taken? This armchair."],
    ["Man fragt mich immer nach der Nase. Nie, wie es mir geht. Es geht mir gut. Die Nase fehlt mir.", "People always ask about my nose. Never how I am. I'm fine. I do miss the nose."],
    ["Mein letztes Rätsel: Was wird mehr, wenn man es teilt? … Genau. Und die Pommes werden weniger.", "My last riddle: what grows when you share it? … Exactly. And the chips get fewer."]),
  v("gerd", "pay", ["sagt allen, sie sollen bloss nicht zahlen. Sie zahlen mehr.", "tells everybody not to pay. So they pay more."],
    ["Furchtbarer Sessel! Ich stehe sofort auf! (Er bleibt sitzen.)", "Dreadful armchair! I'm getting up at once! (He stays.)"],
    ["Ich bin kein bisschen froh, hier zu sein. Und das ist auch nicht mein drittes Stück Kuchen.", "I'm not the least bit glad to be here. And this isn't my third piece of cake."],
    ["Ihr seid mir völlig egal. *schnieft* Ganz, ganz, ganz egal.", "I don't care about you at all. *sniffs* Not one, tiny, little bit."]),
  v("murmel", "joke", ["weiss schon vorher, welcher Witz zündet", "knows in advance which joke will work"],
    ["Ich habe vorhergesehen, dass dieser Sessel frei ist.", "I foresaw that this armchair would be free."],
    ["Morgen verliert jemand einen Schlüssel. Er ist in der Jacke. Es ist immer die Jacke.", "Tomorrow somebody will lose a key. It's in the jacket. It's always the jacket."],
    ["In der Kugel sind alle meine Freunde sehr klein. Hier sind sie normal gross. Das gefällt mir.", "In the globe all my friends are very small. Here they are normal size. I like that."]),
];
export const visitorOf = (id: unknown) => VISITORS.find((x) => x.id === id);
export const VISIT_PERKS: Record<VisitPerk, { emoji: string; short: string; text: T }> = {
  trust: { emoji: "💗", short: `+${VISIT.trust}`, text: { de: `Anrufer beginnen mit +${VISIT.trust} Vertrauen`, en: `Callers start with +${VISIT.trust} trust` } },
  wait: { emoji: "⏳", short: `+${VISIT.wait * 100} %`, text: { de: `Anrufer warten ${VISIT.wait * 100} % länger`, en: `Callers wait ${VISIT.wait * 100}% longer` } },
  hack: { emoji: "💻", short: `+${VISIT.hack} s`, text: { de: `+${VISIT.hack} Sekunden in jedem Minispiel`, en: `+${VISIT.hack} seconds in every minigame` } },
  seconds: { emoji: "🕑", short: `+${VISIT.seconds} s`, text: { de: `Gespräche dauern ${VISIT.seconds} Sekunden länger`, en: `Calls last ${VISIT.seconds} seconds longer` } },
  pay: { emoji: "💸", short: `+${VISIT.pay * 100} %`, text: { de: `Deals zahlen ${VISIT.pay * 100} % mehr`, en: `Deals pay ${VISIT.pay * 100}% more` } },
  joke: { emoji: "😂", short: `+${VISIT.joke}`, text: { de: `Witze, die ankommen, bringen +${VISIT.joke}`, en: `Jokes that land bring +${VISIT.joke}` } },
};
export interface VisitView { id: string; /** How much they have told already (3 = everything, and the present is there). */ told: number; gift: number }
