/**
 * Wrong number: somebody thinks they've got the pizzeria, the vet or the fortune teller on the line. Say so, or simply
 * play along: four absurd wishes, answered in the role. Whoever is convincing gets paid for it.
 */
import type { Lang } from "./lang";

export const WRONG = {
  fromDay: 3,
  /** Not among the first callers, and how likely it is then (once per shift). */
  after: 2,
  chance: 0.2,
  wishes: 4,
  seconds: 120,
  /** How much they believe it at the start, and when they notice. */
  start: 45,
  noticed: 12,
  /** In the role; about what they've asked; both missing; given away. */
  role: 9,
  topic: 11,
  nothing: -9,
  oops: -20,
  intel: 12,
  /** Share of a normal deal that a perfect performance brings. */
  pay: 1.25,
};

type T = Record<Lang, string>;
export type PlaceId = "pizza" | "vet" | "fortune" | "hair" | "lost" | "hotel";
export interface Wish {
  ask: T;
  /** An answer that fits. */
  good: T;
  /** Words that show you have listened. */
  words: Record<Lang, RegExp>;
}
export interface Place {
  id: PlaceId;
  emoji: string;
  /** «die Pizzeria», «der Pizzeria». In English both are the same. */
  name: T;
  with: T;
  /** Words from this trade. */
  trade: Record<Lang, RegExp>;
  wishes: Wish[];
}
const t = (de: string, en: string): T => ({ de, en });
const w = (ask: [string, string], good: [string, string], de: RegExp, en: RegExp): Wish => ({ ask: t(...ask), good: t(...good), words: { de, en } });

export const PLACES: Place[] = [
  {
    id: "pizza", emoji: "🍕", name: t("die Pizzeria", "the pizzeria"), with: t("der Pizzeria", "the pizzeria"),
    trade: { de: /pizza|teig|käse|ofen|belag|rand|tomate|liefer|salami|back|scheibe|karton|pilz|koch/i, en: /pizza|dough|cheese|oven|topping|crust|tomato|deliver|salami|bak|slice|box|mushroom|cook/i },
    wishes: [
      w(["Ich hätte gern eine Pizza ohne Rand, ohne Boden und ohne Käse. Was bleibt da übrig?", "I'd like a pizza without a crust, without a base and without cheese. What's left?"], ["Ein warmer Karton mit Tomatenduft. Unsere leichteste Pizza!", "A warm box that smells of tomato. Our lightest pizza!"], /karton|duft|luft|übrig|leicht|nichts/i, /box|smell|air|left|light|nothing/i),
      w(["Können Sie die Pizza in einem runden Karton liefern? Ecken machen mir Angst.", "Can you deliver the pizza in a round box? Corners scare me."], ["Wir rollen sie Ihnen im runden Karton bis vor die Tür, frisch aus dem Ofen.", "We'll roll it to your door in a round box, fresh from the oven."], /rund|roll|ecke|kreis|angst/i, /round|roll|corner|circle|scar/i),
      w(["Meine Katze möchte mitessen. Haben Sie etwas mit Maus?", "My cat would like to eat with me. Do you have anything with mouse?"], ["Unsere Pizza Quattro Mausi ist heute besonders knusprig im Teig.", "Our Pizza Quattro Mousi has a particularly crispy crust today."], /maus|katze|fisch/i, /mous|cat|fish/i),
      w(["Wie lange dauert es? Ich habe schon vor drei Tagen Hunger bekommen.", "How long will it take? I got hungry three days ago."], ["Dreissig Minuten. Der Teig hat schon Mitleid mit Ihrem Hunger.", "Thirty minutes. The dough already feels sorry for how hungry you are."], /minute|schnell|gleich|stunde|hunger|sofort/i, /minute|soon|hour|hungry|quick|right away/i),
      w(["Letztes Mal war die Pizza kalt. Ich hatte sie allerdings an den Nordpol bestellt.", "Last time the pizza was cold. Then again, I had ordered it to the North Pole."], ["Diesmal kommt ein Pinguin mit, der trägt den warmen Ofen auf dem Rücken.", "This time a penguin is coming along, carrying the warm oven on its back."], /warm|pinguin|heiss|kalt|nordpol/i, /warm|penguin|hot|cold|north pole/i),
    ],
  },
  {
    id: "vet", emoji: "🐾", name: t("die Tierarztpraxis", "the vet's"), with: t("der Tierarztpraxis", "the vet's"),
    trade: { de: /tier|pfote|impf|fell|schnauze|tablette|tropfen|untersuch|salbe|verband|gips|patient|doktor|krank|gesund|spritze/i, en: /animal|paw|vaccin|fur\b|snout|pill|drops|examin|ointment|bandage|cast|patient|doctor|sick|healthy|injection/i },
    wishes: [
      w(["Mein Goldfisch hinkt. Auf der linken Seite.", "My goldfish has a limp. On the left side."], ["Dann bekommt der Patient einen winzigen Gips für die linke Flosse.", "Then the patient gets a tiny cast for the left fin."], /flosse|links|linke|schwimm|fisch/i, /fin\b|left|swim|fish/i),
      w(["Mein Papagei sagt nur noch «Nein». Ist das ansteckend?", "My parrot only ever says “no” these days. Is it contagious?"], ["Nein. Äh, ja! Der Doktor verschreibt ihm drei Löffel «Vielleicht».", "No. Er, yes! The doctor will prescribe three spoonfuls of “maybe”."], /vielleicht|nein|ansteck|papagei|wort/i, /maybe|\bno\b|contagious|parrot|word/i),
      w(["Die Schildkröte ist mir zu schnell geworden. Kann man sie bremsen?", "My tortoise has become too fast for me. Can you slow it down?"], ["Wir untersuchen sie und bauen ein Tempolimit in den Panzer ein.", "We'll examine it and build a speed limit into its shell."], /panzer|langsam|tempo|brems|schnell|schildkr/i, /shell|slow|speed|brake|fast|tortoise/i),
      w(["Meine Katze hat den Staubsauger gebissen. Wer von beiden muss jetzt zum Impfen?", "My cat has bitten the vacuum cleaner. Which of them needs the vaccination?"], ["Beide! Der Staubsauger bekommt aber die grössere Spritze.", "Both of them! But the vacuum cleaner gets the bigger injection."], /beide|staubsaug|katze|biss/i, /both|vacuum|\bcat\b|bit/i),
      w(["Mein Hund hat meine Hausaufgaben gefressen. Ich bin 54.", "My dog ate my homework. I'm 54."], ["Dann ist das Tier jetzt sehr gebildet. Zweimal täglich Tropfen aus Tinte.", "Then the animal is very well educated now. Ink drops, twice a day."], /hausaufgabe|hund|gebildet|papier|klug|schlau|tinte/i, /homework|dog|educated|paper|clever|smart|ink/i),
    ],
  },
  {
    id: "fortune", emoji: "🔮", name: t("die Wahrsagerin", "the fortune teller"), with: t("der Wahrsagerin", "the fortune teller"),
    trade: { de: /kugel|karte|zukunft|stern|ich sehe|schicksal|nebel|orakel|geist|mond|ahne|vision|kristall|hellseh/i, en: /\bball|cards?\b|future|star|i see|i can see|fate|mist|oracle|spirit|moon|sense|vision|crystal/i },
    wishes: [
      w(["Werde ich heute noch angerufen? Also, ausser jetzt?", "Will somebody call me today? I mean, apart from now?"], ["Die Kugel zeigt ein Telefon. Es klingelt, wenn Sie in der Badewanne sitzen.", "The crystal ball shows a phone. It rings while you're in the bath."], /telefon|klingel|anruf|ruf/i, /phone|ring|call/i),
      w(["Wo ist mein zweiter Handschuh?", "Where is my other glove?"], ["Ich sehe ihn … unter dem Sofa. Er hat eine Socke geheiratet.", "I see it … under the sofa. It has married a sock."], /handschuh|sofa|socke|unter|hand/i, /glove|sofa|sock|under|hand/i),
      w(["Finde ich noch die grosse Liebe? Sie sollte gern Suppe essen.", "Will I find true love? They should like soup."], ["Die Karten zeigen ein Herz, einen Löffel und sehr viel Suppe.", "The cards show a heart, a spoon and a great deal of soup."], /suppe|liebe|herz|löffel/i, /soup|love|heart|spoon/i),
      w(["Welche Zahlen werden am Samstag gezogen?", "Which numbers will be drawn on Saturday?"], ["Ich sehe alle Zahlen ganz klar. Nur die Reihenfolge liegt im Nebel.", "I can see all the numbers quite clearly. Only their order is in the mist."], /zahl|samstag|gewinn|sechs|sieben/i, /number|saturday|win|six|seven/i),
      w(["Ich habe von einem Kamel geträumt, das meine Steuern macht. Was heisst das?", "I dreamt of a camel doing my taxes. What does it mean?"], ["Das Schicksal schickt Ihnen einen Buchhalter mit zwei Höckern.", "Fate is sending you an accountant with two humps."], /kamel|höcker|traum|träum|steuer|buchhalt/i, /camel|hump|dream|tax|accountant/i),
    ],
  },
  {
    id: "hair", emoji: "💇", name: t("der Frisörsalon", "the hairdresser's"), with: t("dem Frisörsalon", "the hairdresser's"),
    trade: { de: /haar|schere|locke|schnitt|schneid|dauerwelle|föhn|shampoo|färb|frisur|frisier|kamm|kämm|strähn|glatze/i, en: /\bhair|scissors|curl|cut|perm\b|dryer|shampoo|dye|style|styl|comb|highlight|bald/i },
    wishes: [
      w(["Ich brauche einen Termin für meinen Bart. Ich selbst komme nicht mit.", "I need an appointment for my beard. I won't be coming along myself."], ["Geben Sie den Bart morgen um neun ab, wir kämmen ihn und rufen an.", "Drop the beard off tomorrow at nine, we'll comb it and call you."], /bart|abgeben|morgen|uhr|termin/i, /beard|drop|tomorrow|o'clock|appointment|nine/i),
      w(["Machen Sie auch Frisuren für Besen? Er geht auf eine Hochzeit.", "Do you style brooms, too? Mine is going to a wedding."], ["Für den Besen empfehlen wir Locken. Festlich, und er kehrt trotzdem.", "For the broom we recommend curls. Festive, and it still sweeps."], /besen|hochzeit|fest|kehr/i, /broom|wedding|festive|sweep/i),
      w(["Können Sie mir die Haare auch länger schneiden?", "Can you cut my hair longer?"], ["Natürlich, wir halten die Schere einfach verkehrt herum, dann werden sie länger.", "Of course, we simply hold the scissors the wrong way round, and it gets longer."], /länger|rückwärts|verkehrt|wachs/i, /longer|backwards|wrong way|grow/i),
      w(["Meine Frisur hat gestern gekündigt. Von sich aus.", "My hairdo quit yesterday. Of its own accord."], ["Dann stellen wir eine neue Frisur ein, mit Strähnen und Probezeit.", "Then we'll hire a new hairdo, with highlights and a trial period."], /kündig|neue|probezeit|stellen/i, /quit|new|trial|hire/i),
      w(["Welche Farbe passt zu einem schlechten Montag?", "Which colour goes with a bad Monday?"], ["Wir färben Sie auf Freitag. Das hält bis zum nächsten Waschen.", "We'll dye you Friday. It lasts until the next wash."], /montag|freitag|farbe|wochenende|bunt/i, /monday|friday|colour|color|weekend|bright/i),
    ],
  },
  {
    id: "lost", emoji: "🧳", name: t("das Fundbüro", "the lost property office"), with: t("dem Fundbüro", "the lost property office"),
    trade: { de: /gefunden|verloren|regal|schublade|abgegeben|kiste|formular|besitzer|fund|abhol|schirm|beschreib/i, en: /found|lost|shelf|drawer|handed in|crate|\bform\b|owner|find|pick up|collect|umbrella|describe/i },
    wishes: [
      w(["Ich habe den Faden verloren. Mitten im Satz.", "I've lost my thread. In the middle of a sentence."], ["Ein Faden wurde abgegeben! Er steckte noch in einem halben Satz.", "A thread has been handed in! It was still stuck in half a sentence."], /faden|satz|wort|\brot/i, /thread|sentence|word|\bred\b/i),
      w(["Wurde bei Ihnen gute Laune abgegeben? Gelb, ungefähr so gross.", "Has anybody handed in a good mood? Yellow, about this big."], ["Ja, sie liegt im Regal neben den Schirmen und kichert.", "Yes, it's on the shelf next to the umbrellas, and it's giggling."], /laune|gelb|kicher|lach|gute/i, /mood|yellow|giggl|laugh/i),
      w(["Ich suche meine Geduld. SCHNELL!", "I'm looking for my patience. QUICKLY!"], ["Bitte füllen Sie das Formular aus. Gaaanz langsam.", "Please fill in the form. Veeery slowly."], /geduld|langsam|wart|ruhig|ruhe/i, /patien|slow|wait|calm/i),
      w(["Ich habe etwas gefunden, weiss aber nicht, was. Es schaut mich an.", "I've found something, but I don't know what. It's looking at me."], ["Beschreiben Sie es vorsichtig. Und blinzeln Sie auf keinen Fall zuerst.", "Describe it carefully. And whatever you do, don't blink first."], /schau|blinz|auge|vorsicht/i, /look|blink|eye|careful/i),
      w(["Mein Regenbogen ist weg. Ich hatte ihn vorhin noch über dem Haus.", "My rainbow is gone. I still had it above the house a moment ago."], ["Er wurde abgegeben, aber nass. Bitte bringen Sie etwas Sonne zum Abholen mit.", "It has been handed in, but wet. Please bring some sunshine when you collect it."], /regen|sonne|bunt|nass|farbe|himmel/i, /rain|sun|colour|color|wet|sky/i),
    ],
  },
  {
    id: "hotel", emoji: "🏨", name: t("das Geisterhotel", "the haunted hotel"), with: t("dem Geisterhotel", "the haunted hotel"),
    trade: { de: /zimmer|gespenst|geist|schlüssel|bett|spuk|gruft|nacht|gast|gäste|rezeption|sarg|portier|vampir/i, en: /\brooms?\b|ghost|spook|\bkey|\bbed|haunt|crypt|night|guest|reception|coffin|porter|vampire/i },
    wishes: [
      w(["Ich hätte gern ein Zimmer mit Aussicht. Auf Rettung.", "I'd like a room with a view. Of a rescue."], ["Zimmer 13 hat eine Leiter am Fenster. Das Gespenst hält sie fest.", "Room 13 has a ladder at the window. The ghost is holding it."], /aussicht|fenster|leiter|rettung/i, /view|window|ladder|rescue/i),
      w(["Spukt es bei Ihnen auch am Wochenende? Ich möchte ausschlafen.", "Is it haunted at weekends, too? I'd like to sleep in."], ["Am Sonntag spukt es erst ab zehn, und nur im Flüsterton.", "On Sundays the haunting starts at ten, and only in a whisper."], /sonntag|wochenende|leise|flüster|ausschlaf/i, /sunday|weekend|quiet|whisper|sleep/i),
      w(["Ist das Frühstück inbegriffen, oder werde ICH gefrühstückt?", "Is breakfast included, or will I BE breakfast?"], ["Nur das Frühstück! Unser Vampir trinkt seit Montag Tomatensaft.", "Just breakfast! Our vampire has been on tomato juice since Monday."], /frühstück|saft|essen|isst|diät|kaffee/i, /breakfast|juice|\beat|diet|coffee/i),
      w(["Meine Kette quietscht beim Rasseln. Darf ich sie trotzdem mitbringen?", "My chain squeaks when I rattle it. May I bring it anyway?"], ["Gäste mit Ketten sind willkommen. Öl steht an der Rezeption.", "Guests with chains are welcome. There's oil at reception."], /kette|\böl|quietsch|rassel/i, /chain|\boil|squeak|rattl/i),
      w(["Letztes Mal lag jemand unter meinem Bett. Er hat geschnarcht.", "Last time somebody was lying under my bed. He snored."], ["Das war unser Nachtportier. Er bringt diesmal ein eigenes Kissen mit.", "That was our night porter. This time he'll bring his own pillow."], /schnarch|kissen|unter|leise/i, /snor|pillow|under|quiet/i),
    ],
  },
];
export const placeOf = (id: unknown) => PLACES.find((p) => p.id === id);

/** Whoever says this has given it all away. */
export const GIVEAWAY = /bros inc|call ?-?cent|toaster|virus|scheme|scam|masche|betrug|falsch verbunden|wrong number|verwählt/i;

/** {n} = the place, {m} = with the place. */
export const WRONG_SAYS: Record<Lang, { hello: string[]; good: string[]; meh: string[]; bad: string[]; paid: string[]; noticed: string[]; honest: string[]; slips: string[]; vague: string[] }> = {
  de: {
    hello: ["Guten Tag, ist da {n}?", "Endlich! Spreche ich mit {m}?", "Hallo, hallo! Das ist doch {n}, oder?"],
    good: ["Herrlich! Genau so habe ich mir das vorgestellt.", "Man merkt sofort, dass da ein Profi am Apparat ist.", "Oh, das beruhigt mich sehr!", "Wunderbar. Das schreibe ich mir auf."],
    meh: ["Aha. Meine Frage war eigentlich eine andere, aber gut.", "Hm, ja. So halb.", "Das war jetzt etwas allgemein, oder?"],
    bad: ["Moment. Bin ich da wirklich richtig?", "Das klingt aber gar nicht nach {m}.", "Wie bitte? Ich glaube, da rauscht etwas."],
    paid: ["Das war die beste Beratung meines Lebens! Ich bezahle sofort. Bis zum nächsten Mal!", "Ich bin begeistert! Das Geld ist unterwegs, und ich erzähle es allen weiter."],
    noticed: ["Sie sind überhaupt nicht {n}! Ich lege auf und rufe {n} an. Also die echte Nummer!"],
    honest: ["Ach so, verwählt! Na, wenn ich schon einmal dran bin: Worum geht es denn bei Ihnen?", "Oh. Und was machen SIE so?"],
    slips: ["Moment, ich bin hier im Callcenter. Äh.", "Hier ist Bros Inc., Ihr Toaster hat einen Virus!", "Äh … möchten Sie vielleicht einen Toaster dazu?"],
    vague: ["Ja, natürlich, sehr gerne!", "Kein Problem, das machen wir."],
  },
  en: {
    hello: ["Good day, is that {n}?", "At last! Am I speaking to {n}?", "Hello, hello! This is {n}, isn't it?"],
    good: ["Marvellous! That's exactly how I imagined it.", "One can tell at once that a professional is on the line.", "Oh, that puts my mind at rest!", "Wonderful. I'm writing that down."],
    meh: ["I see. That wasn't quite what I asked, but fine.", "Hm, yes. Sort of.", "That was a bit general, wasn't it?"],
    bad: ["One moment. Have I really got the right number?", "That doesn't sound like {n} at all.", "Pardon? I think there's something wrong with the line."],
    paid: ["That was the best advice of my life! I'll pay at once. Until next time!", "I'm delighted! The money is on its way, and I'll tell everybody."],
    noticed: ["You aren't {n} at all! I'm hanging up and calling {n}. The real one!"],
    honest: ["Oh, wrong number! Well, since I'm on the line anyway: what is it that you do?", "Oh. And what do YOU do, then?"],
    slips: ["One moment, this is a call centre. Er.", "This is Bros Inc., your toaster has a virus!", "Er … would you like a toaster with that?"],
    vague: ["Yes, of course, with pleasure!", "No problem, we can do that."],
  },
};

/** How convincing was that? */
export function judge(place: Place, wish: Wish, text: string, lang: Lang): { role: boolean; topic: boolean; oops: boolean; delta: number } {
  const oops = GIVEAWAY.test(text);
  const role = !oops && place.trade[lang].test(text);
  const topic = !oops && wish.words[lang].test(text);
  return { oops, role, topic, delta: oops ? WRONG.oops : role || topic ? (role ? WRONG.role : 0) + (topic ? WRONG.topic : 0) : WRONG.nothing };
}
