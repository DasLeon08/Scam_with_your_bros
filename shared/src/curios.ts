/**
 * The cabinet of curiosities: some callers would rather pay with a trombone. Money now, for the quota, or a thing for the
 * cabinet? Three of a kind bring something while they stand there, and in the evening Mrs Knickknack from the flea market
 * buys them, at a price that changes every day.
 */
import type { Lang } from "./lang";

export type CurioKind = "loud" | "beast" | "spooky" | "tasty" | "shiny";
export const CURIO = {
  fromDay: 2,
  /** So many of the deals come with an offer, and at most so many offers per shift. */
  chance: 0.4,
  perShift: 3,
  /** Seconds to decide. */
  think: 15,
  /** What Mrs Knickknack pays: the money you gave up, times one of these … */
  moods: [0.5, 0.7, 0.8, 1, 1.1, 1.3, 1.5, 1.9],
  /** … and times this if it is what she is looking for. */
  wish: 2,
  set: 3,
};

type T = Record<Lang, string>;
export const CURIO_KINDS: Record<CurioKind, { emoji: string; name: T; /** "Today she is looking for something …" */ some: T; perk: T; text: T }> = {
  loud: { emoji: "🔊", name: { de: "Laut", en: "Loud" }, some: { de: "etwas Lautes", en: "something loud" }, perk: { de: "Hauskapelle", en: "House band" }, text: { de: "Anrufer warten 30 % länger, weil sie der Musik zuhören", en: "Callers wait 30% longer because they listen to the music" } },
  beast: { emoji: "🐾", name: { de: "Tierisch", en: "Beastly" }, some: { de: "etwas Tierisches", en: "something beastly" }, perk: { de: "Streichelzoo", en: "Petting zoo" }, text: { de: "Ruhige Hände: +5 Sekunden in jedem Minispiel", en: "Calm hands: +5 seconds in every minigame" } },
  spooky: { emoji: "👻", name: { de: "Gruselig", en: "Spooky" }, some: { de: "etwas Gruseliges", en: "something spooky" }, perk: { de: "Gruselkammer", en: "Chamber of horrors" }, text: { de: "Niemand traut sich, böse zu sein: Vertrauen sinkt 15 % langsamer", en: "Nobody dares to be angry: trust falls 15% more slowly" } },
  tasty: { emoji: "🍴", name: { de: "Essbar", en: "Edible" }, some: { de: "etwas Essbares", en: "something edible" }, perk: { de: "Kaltes Buffet", en: "Cold buffet" }, text: { de: "Mit vollem Bauch redet es sich besser: +15 Sekunden pro Gespräch", en: "It's easier to talk on a full stomach: +15 seconds per call" } },
  shiny: { emoji: "✨", name: { de: "Glänzend", en: "Shiny" }, some: { de: "etwas Glänzendes", en: "something shiny" }, perk: { de: "Schatzkammer", en: "Treasure chamber" }, text: { de: "Ihr wirkt steinreich: Jeder Deal bringt 10 % mehr", en: "You look filthy rich: every deal pays 10% more" } },
};
export const CURIO_PERK = { loudWait: 1.3, beastSeconds: 5, spookyFall: 0.85, tastySeconds: 15, shinyPay: 1.1 };

export interface Curio {
  /** The caller who owns it. */
  id: string;
  emoji: string;
  kind: CurioKind;
  name: T;
  /** What stands on the little sign in the cabinet. */
  sign: T;
  /** The caller offers it instead of money. */
  offer: T;
}
const c = (id: string, emoji: string, kind: CurioKind, name: [string, string], sign: [string, string], offer: [string, string]): Curio => ({ id, emoji, kind, name: { de: name[0], en: name[1] }, sign: { de: sign[0], en: sign[1] }, offer: { de: offer[0], en: offer[1] } });

export const CURIOS: Curio[] = [
  c("gustav", "📯", "loud", ["Nebelhorn im Taschenformat", "Pocket foghorn"], ["Passt in keine Tasche.", "Doesn't fit in any pocket."], ["Halt, warten Sie! Statt Geld hätte ich hier noch mein Taschen-Nebelhorn. Die Möwen hassen es.", "Hold on! Instead of money I've still got my pocket foghorn here. The gulls hate it."]),
  c("ronny", "🏋️", "loud", ["Hantel, die mitschreit", "Dumbbell that yells along"], ["Ruft bei jeder Wiederholung ‹NOCH EINE!›", "Shouts ‘ONE MORE!’ at every rep."], ["Bro, Cash ist grad knapp. Nimmst du auch meine Hantel? Die schreit dich an. Mega motivierend!", "Bro, I'm low on cash. Will you take my dumbbell? It yells at you. Super motivating!"]),
  c("dezibel", "🎺", "loud", ["Posaune ohne Leise", "Trombone without a quiet"], ["Drei Einstellungen: laut, lauter, Nachbarn weg.", "Three settings: loud, louder, neighbours gone."], ["YO! Oder willst du lieber meine Posaune?! Die kann nicht leise! WIE ICH!", "YO! Or do you want my trombone instead?! It can't do quiet! LIKE ME!"]),
  c("zisch", "🧨", "loud", ["Kichernder Blindgänger", "Giggling dud"], ["Geht nie los. Lacht nur.", "Never goes off. Just laughs."], ["Ich hätte noch meinen Cousin. Der ist ein Blindgänger, aber er kichert so nett. Wollt ihr den?", "I've still got my cousin. He's a dud, but he giggles so nicely. Do you want him?"]),

  c("minka", "🐟", "tasty", ["Fisch in Geschenkpapier", "Gift-wrapped fish"], ["Von Herzen. Seit Montag.", "From the heart. Since Monday."], ["Miau. *legt etwas Nasses vor den Hörer* (🐾 Übersetzer: «Geld ist langweilig. Nimm meinen Fisch.»)", "Miaow. *puts something wet in front of the receiver* (🐾 Translator: “Money is boring. Take my fish.”)"]),
  c("ottokar", "🕰️", "shiny", ["Taschenuhr mit Verspätung", "Pocket watch running late"], ["Geht auf die Minute genau 130 Jahre nach.", "Exactly 130 years slow, to the minute."], ["Halt! Statt der Bro-Bucks biete ich meine Taschenuhr! Sie geht ein wenig nach. Ein Jahrhundert vielleicht.", "Hold! Instead of the Bro-Bucks I offer my pocket watch! It is a little slow. A century, perhaps."]),
  c("sphinx", "👃", "shiny", ["Ersatz-Nase aus Sandstein", "Spare sandstone nose"], ["Passt niemandem. Auch ihr nicht.", "Doesn't fit anybody. Not even her."], ["Schätze habe ich keine mehr, aber eine Ersatz-Nase. Sie ist mir zwei Nummern zu klein.", "I'm out of treasure, but I have a spare nose. It's two sizes too small for me."]),
  c("gerd", "🧤", "loud", ["Schuhe für die Hände", "Shoes for the hands"], ["Nicht berühren! (Heisst: Bitte streicheln.)", "Do not touch! (Meaning: please stroke.)"], ["Ich gebe euch auf keinen Fall meine Handschuhe aus Schuhleder! *drückt sie euch in die Hand*", "I'm definitely not giving you my shoes for the hands! *hands them over*"]),
  c("murmel", "🔮", "shiny", ["Schneekugel mit Zukunft", "Snow globe with a future"], ["Zeigt immer das Wetter von übermorgen. Schnee.", "Always shows the weather for the day after tomorrow. Snow."], ["Ich habe gesehen, dass ich euch heute meine Ersatzkugel gebe. Da kann man nichts machen.", "I have seen that I will give you my spare globe today. Nothing can be done about it."]),
  c("navina", "📼", "spooky", ["Navis Tagebuch auf Kassette", "The satnav's taped diary"], ["Seite A: «Links». Seite B: «ICH SAGTE LINKS».", "Side A: “Left”. Side B: “I SAID LEFT”."], ["Alternativroute: Sie bekommen mein Tagebuch auf Kassette. Es sind neunzig Minuten Seufzen.", "Alternative route: you get my diary on tape. It is ninety minutes of sighing."]),

  c("wilma", "🐌", "beast", ["Rennschnecke im Ruhestand", "Retired racing snail"], ["Bestzeit: 1 Meter in 4 Tagen.", "Personal best: 1 metre in 4 days."], ["Schnell, schnell! Geld suchen dauert zu lang. Nehmt Turbo-Trudi, meine alte Rennschnecke!", "Quick, quick! Looking for money takes too long. Take Turbo Trudy, my old racing snail!"]),
  c("yeti", "🦶", "beast", ["Fussabdruck, Einzelstück", "Footprint, one of a kind"], ["Grösse 74. Bitte nicht weitersagen.", "Size 74. Please don't tell anyone."], ["Ich hab nicht so viel Bargeld in der Höhle. Darf ich euch einen Fussabdruck geben? Aber pssst.", "I don't keep much cash in the cave. May I give you a footprint? But shh."]),
  c("rentier", "🦌", "beast", ["Ersatz-Geweih", "Spare antlers"], ["Für Tage, an denen das andere in der Wäsche ist.", "For days when the other pair is in the wash."], ["Moment, statt Geld: Ich habe noch ein Ersatz-Geweih. Kaum getragen, nur einmal im Kamin hängen geblieben.", "Wait, instead of money: I've got spare antlers. Hardly worn, only got stuck in a chimney once."]),
  c("drache", "🥚", "beast", ["Warmes Ei", "Warm egg"], ["Knackt manchmal. Bestimmt nichts.", "Cracks sometimes. Probably nothing."], ["Funk: «Oder wir geben euch das Ei.» Flamm: «WELCHES EI?!» Funk: «Das, das immer so knackt.»", "Flicker: “Or we give you the egg.” Flame: “WHAT EGG?!” Flicker: “The one that keeps cracking.”"]),

  c("paragraf", "📮", "spooky", ["Stempel, der nachts arbeitet", "Stamp that works at night"], ["Am Morgen ist immer alles ABGELEHNT.", "In the morning everything is always REJECTED."], ["Alternativ, gemäss Paragraf 9: ein Dienststempel. Er stempelt nachts von allein. Wir reden nicht darüber.", "Alternatively, under section 9: an official stamp. It stamps by itself at night. We don't talk about it."]),
  c("buh", "🛏️", "spooky", ["Bettlaken mit Kicheranfällen", "Bed sheet with the giggles"], ["Die Löcher sind nicht für die Augen.", "The holes are not for the eyes."], ["Geld hat man als Gespenst ja kaum. Aber ich hätte ein Ersatzlaken! Es kichert, wenn man es faltet.", "Ghosts don't have much money. But I've got a spare sheet! It giggles when you fold it."]),
  c("kompass", "🧭", "spooky", ["Beleidigter Kompass", "Offended compass"], ["Zeigt immer dorthin, wo man gerade nicht hinwill.", "Always points where you don't want to go."], ["Arrr, oder nehmt den Kompass! Er zeigt nur auf Leute, die er nicht mag. Er zeigt immer auf mich.", "Arrr, or take the compass! It only points at people it doesn't like. It always points at me."]),
  c("vesper", "🪞", "spooky", ["Leerer Spiegel", "Empty mirror"], ["Wer hineinschaut, sieht das Büro. Ohne sich.", "Whoever looks in sees the office. Without themselves."], ["Gold trage ich nie bei mir. Doch nehmt meinen Spiegel. Ich habe ihn, nun ja, kaum benutzt.", "I never carry gold. But take my mirror. I have, well, hardly used it."]),

  c("lotte", "🍪", "tasty", ["Lebkuchen von 1974", "Gingerbread from 1974"], ["Hat schon zwei Hämmer überlebt.", "Has already survived two hammers."], ["Ach, Kindchen, statt Geld: Nehmt doch meinen Lebkuchen! Von 1974, der wird jedes Jahr besser. Und härter.", "Oh, dearie, instead of money: take my gingerbread! From 1974, it gets better every year. And harder."]),
  c("kiki", "🥑", "tasty", ["Avocado mit Autogramm", "Autographed avocado"], ["In zwei Tagen braun, für immer berühmt.", "Brown in two days, famous forever."], ["OMG, oder ihr kriegt meine signierte Avocado! Das ist quasi eine Limited Edition!", "OMG, or you get my signed avocado! It's basically a limited edition!"]),
  c("blechbert", "🍞", "tasty", ["Toast mit Gedicht", "Toast with a poem"], ["O Brot, o Not, du bist nicht rot.", "O bread, o dread, you are not red."], ["Statt Münzen, kalt und ohne Seele, nehmt einen Toast, auf den ich dichte. Er ist noch warm.", "Instead of coins, so cold and hollow, take toast, on which my verses follow. It is still warm."]),
  c("konfetti", "🍩", "tasty", ["Krapfen mit Konfetti-Füllung", "Doughnut full of confetti"], ["Man findet es noch Jahre später.", "You'll still find it years later."], ["Ich bin zu klein für einen Geldbeutel! Aber ich weiss, wo ein Krapfen liegt. Seit letzter Fasnacht!", "I'm too small for a purse! But I know where there's a doughnut. Since last carnival!"]),

  c("balduin", "🔘", "shiny", ["Knopf Nr. 1", "Button No. 1"], ["Mit ihm hat alles angefangen. Niemand weiss, was.", "Everything began with it. Nobody knows what."], ["Einen Moment, einen Moment. Wissenschaftlich betrachtet ist Knopf Nummer 1 mehr wert als Geld. Interesse?", "One moment, one moment. Scientifically speaking, button number 1 is worth more than money. Interested?"]),
  c("zwirbel", "🗝️", "shiny", ["Schlüssel zu Tür 88", "Key to door 88"], ["Das Schloss hat 87 Türen.", "The castle has 87 doors."], ["Bares führe ich nicht mit mir, das klimpert so gewöhnlich. Wie wäre es mit dem Schlüssel zu Tür 88?", "I don't carry cash, it jingles so commonly. How about the key to door 88?"]),
  c("amor", "🏹", "shiny", ["Verbogener Liebespfeil", "Bent arrow of love"], ["Seitdem ist die Stehlampe in den Drucker verliebt.", "Ever since, the floor lamp has been in love with the printer."], ["Teilzeit zahlt schlecht, ihr Lieben. Aber nehmt diesen Pfeil! Er ist krumm, doch er meint es gut.", "Part-time pays badly, my dears. But take this arrow! It's bent, but it means well."]),
  c("pferd", "🥕", "tasty", ["Halbe Karotte", "Half a carrot"], ["Die vordere Hälfte. Um die hintere wird noch gestritten.", "The front half. They're still arguing about the back one."], ["Karl: «Wir haben kein Geld, wir sind ein Pferd.» Kalle: «Gib ihnen die Karotte.» Karl: «MEINE Hälfte?»", "Carl: “We have no money, we're a horse.” Cole: “Give them the carrot.” Carl: “MY half?”"]),
  c("krone", "🃏", "loud", ["Glöckchen von der Narrenkappe", "Bell from the fool's cap"], ["Bimmelt, sobald jemand etwas Ernstes sagt.", "Jingles as soon as anybody says something serious."], ["Kunibert: «Die Schatztruhe ist leer, Wir haben nachgesehen.» Hops: «Nehmt mein Glöckchen! Das alte. Es bimmelt noch von allein.»", "Cuthbert: “The treasure chest is empty, We have looked.” Hops: “Take my bell! The old one. It still jingles by itself.”"]),
  c("wlan", "📶", "spooky", ["WLAN-Passwort auf Kaugummipapier", "Wifi password on a gum wrapper"], ["Funktioniert nur, wenn Pits Mutter nicht hinschaut.", "Only works when Pete's mother isn't looking."], ["Petra: «Ich habe gerade kein Geld im Haus.» Pit: «Hier, das WLAN-Passwort. Mein kostbarster Besitz.»", "Petra: “I haven't got any money in the house.” Pete: “Here, the wifi password. My most precious possession.”"]),
  c("streithahn", "🥄", "shiny", ["DER Silberlöffel", "THE silver spoon"], ["Lag hinter dem Sofa. Seit 1987.", "Was behind the sofa. Since 1987."], ["Hilde: «Gib ihnen kein Geld, gib ihnen den Löffel.» Horst: «DU hast ihn also!» Hilde: «Jetzt haben ihn die.»", "Hilda: “Don't give them money, give them the spoon.” Horace: “So YOU had it!” Hilda: “Now they do.”"]),
];
export const curioOf = (id: unknown): Curio | undefined => CURIOS.find((x) => x.id === id);

/** A thing in the cabinet: worth = the money you gave up for it. */
export interface Owned {
  id: string;
  worth: number;
}
/** Three of a kind bring something as long as they stand there. */
export const curioPerks = (cabinet: Owned[]): CurioKind[] =>
  (Object.keys(CURIO_KINDS) as CurioKind[]).filter((k) => cabinet.filter((x) => curioOf(x.id)?.kind === k).length >= CURIO.set);

export const KRIMS: Record<Lang, { name: string; hello: string[]; sold: string[]; wish: string; empty: string }> = {
  de: {
    name: "Frau Krimskrams",
    hello: ["Zeigt her, zeigt her! Ich nehme alles ausser Vernunft.", "Mein Flohmarkt hat 400 Stände. 399 davon sind meine.", "Ist das Kunst oder kann das weg? Beides? Gekauft!"],
    sold: ["Ein Traum! Ich habe schon drei davon.", "Das kommt neben die Badewanne. Oder hinein.", "Gekauft! Fragt nicht, wofür. Ich weiss es auch nicht."],
    wish: "Heute suche ich",
    empty: "Leer? Dann nehmt doch mal eine Posaune statt Geld!",
  },
  en: {
    name: "Mrs Knickknack",
    hello: ["Show me, show me! I'll take anything but common sense.", "My flea market has 400 stalls. 399 of them are mine.", "Is it art or is it rubbish? Both? Sold!"],
    sold: ["A dream! I already have three of them.", "That goes next to the bathtub. Or into it.", "Sold! Don't ask what for. I don't know either."],
    wish: "Today I'm looking for",
    empty: "Empty? Then take a trombone instead of money for once!",
  },
};
