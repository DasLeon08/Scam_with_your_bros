/**
 * The answering machine: messages from last night. Whoever has nothing to do listens to them and calls back.
 * Three kinds, and nobody says which one it is: somebody needs help (listen closely: with what?), somebody wants to
 * trick the Bros for once, or Bruno has sat on his phone.
 */
import type { Lang } from "./lang";

export const TAPE = {
  fromDay: 2,
  /** Messages per day; one more from three Bros on. */
  count: 3,
  /** Trust for the scheme they talked about, and for any other one. */
  right: 12,
  wrong: 8,
  /** What a call to a swindler costs, and what throwing them away brings. */
  trap: 40,
  smart: 15,
  /** Bruno pays so that nobody hears about it. */
  hush: 40,
};
export type TapeKind = "need" | "trap" | "bruno";
type T = Record<Lang, string>;
const t = (de: string, en: string): T => ({ de, en });

/** What they need, by scheme. The word itself never comes up. */
export const NEEDS: Record<string, T[]> = {
  toaster: [
    t("Mein Frühstück hat heute zurückgehustet. Jetzt traue ich mich nicht mehr, Brot hineinzustecken. Bitte rufen Sie an, bevor es hell wird!", "My breakfast coughed back at me today. Now I don't dare to put any bread in. Please call before it gets light!"),
    t("Hallo? In meiner Küche niest etwas, und danach liegen überall Krümel. Ich habe ihm schon einen Schal umgebunden. Was tut man da?", "Hello? Something is sneezing in my kitchen, and then there are crumbs everywhere. I've already put a scarf on it. What do I do?"),
    t("Er glüht, obwohl gar keine Scheibe drin ist. Und gestern kam das Brot grün heraus. Grün! Mit Punkten!", "It's glowing, and there isn't even a slice in it. And yesterday the bread came out green. Green! With spots!"),
  ],
  fridge: [
    t("In meiner Küche schluchzt es. Immer wenn ich die Milch hole, seufzt es «Nordpol». Ich schlafe jetzt im Flur.", "Something is sobbing in my kitchen. Whenever I get the milk, it sighs “North Pole”. I'm sleeping in the hallway now."),
    t("Es brummt die ganze Nacht ein trauriges Lied. Und an der Tür kleben plötzlich Postkarten von Pinguinen. Ich war das nicht!", "It hums a sad song all night long. And suddenly there are postcards from penguins on the door. It wasn't me!"),
    t("Ich glaube, er packt. Das Gemüsefach ist leer, und der Eisbär-Magnet ist auch weg. Dabei ist es bei mir doch genauso kalt!", "I think it's packing. The vegetable drawer is empty, and the polar bear magnet is gone, too. But it's just as cold at my place!"),
  ],
  socks: [
    t("Ich habe die Schublade aufgemacht, und es roch nach letztem Jahrhundert. Kann man das Paar noch anziehen? Links geht es, rechts bewegt sich etwas.", "I opened the drawer, and it smelled of the last century. Can I still wear that pair? The left one's fine, but something is moving in the right one."),
    t("Am Bündchen steht «mindestens haltbar bis», und das war am Dienstag! Muss ich jetzt barfuss zur Arbeit? Es schneit nämlich.", "It says “best before” on the cuff, and that was Tuesday! Do I have to go to work barefoot now? Because it's snowing."),
    t("Seit gestern kribbelt es an den Zehen. Meine Nachbarin sagt, das Paar sei einfach drüber. Gibt es da Nachschub?", "My toes have been tingling since yesterday. My neighbour says the pair is simply past it. Can I get fresh ones?"),
  ],
  cloud: [
    t("Über meinem Haus hängt etwas Graues, und es tropft Urlaubsfotos. Ich habe schon drei Eimer aufgestellt.", "There's something grey hanging over my house, and it's dripping holiday photos. I've already put out three buckets."),
    t("Heute hat es alte Einkaufslisten geregnet. Nur bei mir! Die Nachbarn haben Sonne. Da oben muss dringend jemand aufräumen.", "Today it rained old shopping lists. Only at my place! The neighbours have sunshine. Somebody really has to tidy up there."),
    t("Da oben passt nichts mehr hinein, sagt der Wetterbericht. Und es donnert jedes Mal, wenn ich ein Foto mache.", "Nothing else fits in up there, says the weather report. And there's thunder every time I take a picture."),
  ],
  goldfish: [
    t("Er schwimmt seit gestern nur noch Ehrenrunden und winkt. Ich glaube, er erwartet Post. Oder eine Medaille?", "He's been swimming laps of honour since yesterday, and he waves. I think he's expecting some post. Or a medal?"),
    t("In meinem Glas wird gefeiert! Überall Luftblasen, und jemand hat eine winzige Rede vorbereitet. Was ist da los?", "There's a party in my bowl! Bubbles everywhere, and somebody has prepared a tiny speech. What's going on?"),
    t("Mein kleinster Mitbewohner hat Flossen und seit heute einen Fanclub. Vor dem Aquarium stehen Reporter. Was mache ich denn jetzt?", "My smallest flatmate has fins and, since today, a fan club. There are reporters in front of the tank. What do I do now?"),
  ],
  gnome: [
    t("Er steht mit gepacktem Koffer am Tor und schaut auf die Uhr. Er ist doch aus Ton! Wo will er denn hin?", "He's standing at the gate with a packed suitcase, looking at his watch. But he's made of clay! Where does he want to go?"),
    t("Zwischen meinen Tulpen liegt ein Reiseprospekt, und die rote Mütze fehlt. Bitte sagen Sie mir, dass er nicht schon am Flughafen ist.", "There's a travel brochure between my tulips, and the red hat is missing. Please tell me he isn't at the airport already."),
    t("Er hat sich verabschiedet. Mit Händedruck! Dreissig Jahre stand er neben dem Rhabarber, und jetzt lernt er Segeln.", "He said goodbye. With a handshake! For thirty years he stood next to the rhubarb, and now he's learning to sail."),
  ],
  vacuum: [
    t("Er singt! Nachts um drei, vor dem Besenschrank. Und tagsüber zieht er nur noch Herzchen in den Teppich.", "He sings! At three in the morning, in front of the broom cupboard. And in the daytime he only draws hearts on the carpet."),
    t("Er macht einen Bogen um den Staub und starrt den Besen an. Gestern lag da eine Rose. Wer hat ihm die gekauft?", "He avoids the dust and stares at the broom. Yesterday there was a rose lying there. Who bought him that?"),
    t("Meine Teppiche sind schmutzig, weil da jemand lieber seufzt als arbeitet. Das Kabel liegt in Herzform. Was hilft da?", "My carpets are dirty because somebody would rather sigh than work. The cable is lying in the shape of a heart. What helps?"),
  ],
  shadow: [
    t("Da klebt ein Strafzettel auf dem Boden, genau dort, wo ich vorhin stand. Ich habe gar kein Auto! Aber hinter mir war es sehr dunkel und sehr breit.", "There's a parking ticket on the ground, exactly where I was standing. I don't even have a car! But it was very dark and very wide behind me."),
    t("Er liegt quer über dem Gehsteig, und alle steigen darüber. Mittags ist er klein, aber abends braucht er drei Plätze!", "He's lying right across the pavement, and everybody steps over him. At noon he's small, but in the evening he needs three spaces!"),
    t("Immer wenn die Sonne scheint, hupt es hinter mir. Er folgt mir überallhin und stellt sich jedes Mal ins Halteverbot.", "Whenever the sun shines, there's honking behind me. He follows me everywhere and always stops where it's not allowed."),
  ],
  stairs: [
    t("Ich wohne im Erdgeschoss und stehe jetzt auf dem Dach. Ich wollte nur die Zeitung holen! Wie komme ich zurück?", "I live on the ground floor and I'm standing on the roof now. I only wanted to fetch the paper! How do I get back?"),
    t("Drei Besucher sind seit gestern im obersten Stock und winken aus dem Fenster. Wir lassen das Essen an einer Schnur hoch.", "Three visitors have been on the top floor since yesterday, waving from the window. We send their food up on a string."),
    t("Ich gehe und gehe und komme immer höher! Eigentlich wollte ich in den Keller. Meine Knie möchten bitte mit jemandem reden.", "I walk and walk and only get higher! I really wanted to go to the cellar. My knees would like to speak to somebody, please."),
  ],
  echo: [
    t("Ich habe in den Bergen Juhu gerufen, und es kam nichts zurück. Gar nichts! Nur ein Zettel lag da. Bin ich zu langweilig?", "I shouted yoo-hoo in the mountains and nothing came back. Nothing at all! There was only a note. Am I too boring?"),
    t("In meinem Keller ist es seit heute ganz still, wenn ich singe. Sonst hat immer jemand mitgesungen, eine Sekunde später.", "Since today it's been quite silent in my cellar when I sing. Somebody always used to sing along, one second later."),
    t("Ich rede mit mir selber, und keiner antwortet mehr! Früher kam wenigstens das letzte Wort zurück. Letzte Wort zurück.", "I talk to myself, and nobody answers any more! The last word used to come back at least. Come back at least."),
  ],
  monday: [
    t("Ich sass gemütlich beim Kuchen, und plötzlich klingelte der Wecker, und alle hatten schlechte Laune. Dabei ist doch Wochenende!", "I was enjoying a piece of cake when suddenly the alarm went off and everybody was in a bad mood. But it's the weekend!"),
    t("Unter meinem Wandplaner steht eine Pfütze, und wer hineintritt, muss sofort ins Büro. Ich habe schon drei Handtücher verbraucht.", "There's a puddle below my wall planner, and whoever steps in it has to go to the office at once. I've used up three towels."),
    t("Es ist erst Freitag, aber es riecht schon nach Wochenanfang. Irgendwo drückt da etwas durch. Hören Sie es auch gluckern?", "It's only Friday, but it already smells like the start of the week. Something is seeping through. Can you hear it gurgling, too?"),
  ],
  wifi: [
    t("Nachts um drei hatte plötzlich die ganze Strasse Empfang, nur ich nicht. Und am Morgen lag das Kästchen im Vorgarten.", "At three in the morning the whole street suddenly had a signal, except me. And in the morning the little box was in the front garden."),
    t("Das Lämpchen blinkt ganz langsam, und es murmelt etwas von fünf Balken. Dann steht es auf und geht. Ich traue mich nicht, es zu wecken.", "The little light blinks very slowly and mumbles something about five bars. Then it gets up and leaves. I don't dare to wake it."),
    t("Mein Internet war heute Nacht im Kühlschrank. Die Milch hat jetzt drei neue Freunde und ein Profilbild. Ist das normal?", "My internet was in the fridge last night. The milk now has three new friends and a profile picture. Is that normal?"),
  ],
};

/** For once somebody tries it on the Bros. */
export const TRAPS: { id: string; emoji: string; name: T; text: T }[] = [
  { id: "cruise", emoji: "🎉", name: t("Glücks-Zentrale", "Lucky Headquarters"), text: t("HERZLICHEN GLÜCKWUNSCH! Sie haben eine Kreuzfahrt gewonnen, auf einem Schiff, das es fast gibt! Rufen Sie SOFORT zurück, das Meer läuft aus!", "CONGRATULATIONS! You've won a cruise, on a ship that almost exists! Call back AT ONCE, the sea is running out!") },
  { id: "count", emoji: "👑", name: t("Graf Goldregen", "Count Goldrain"), text: t("Guten Abend, ich bin ein sehr reicher Graf und weiss nicht, wohin mit meinem Geld. Ein kurzer Rückruf, und Sie bekommen eine Truhe. Sie ist leer, aber schwer.", "Good evening, I'm a very rich count and don't know what to do with my money. One short call back and you'll get a chest. It's empty, but heavy.") },
  { id: "office", emoji: "🏛️", name: t("Amt für Ämter", "Office of Offices"), text: t("Hier spricht das Amt für Ämter. Ihre Akte hat sich in eine andere Akte verliebt. Rufen Sie zurück, sonst heiraten die beiden auf Ihre Kosten.", "This is the Office of Offices. Your file has fallen in love with another file. Call back, or they'll get married at your expense.") },
  { id: "copycat", emoji: "🍞", name: t("Toaster-Zentrale", "Toaster Headquarters"), text: t("Guten Tag! IHR Toaster hat einen Virus! Rufen Sie sofort … Moment. Bin ich hier bei Bros Inc.? Äh. Egal. Rufen Sie zurück!", "Good day! YOUR toaster has a virus! Call at once … wait. Is this Bros Inc.? Er. Never mind. Call back!") },
  { id: "powder", emoji: "🧴", name: t("Doktor Preiswert", "Doctor Bargain"), text: t("Nur heute: Zauberpulver, das ALLES kann! Es macht Haare, entfernt Haare und schmeckt nach Haaren. Nur noch 90 000 Dosen da, beeilen Sie sich!", "Today only: magic powder that does EVERYTHING! It grows hair, removes hair and tastes of hair. Only 90,000 tins left, so hurry!") },
  { id: "survey", emoji: "📋", name: t("Umfrage-Uwe", "Survey Steve"), text: t("Eine ganz kurze Umfrage, nur 900 Fragen! Als Dank gibt es einen Kugelschreiber. Er schreibt nicht, aber er kugelt.", "Just a very short survey, only 900 questions! You'll get a ballpoint pen as a thank-you. It doesn't write, but it has a ball.") },
  { id: "future", emoji: "🔮", name: t("Ihre Zukunft", "Your Future"), text: t("Hier spricht Ihre Zukunft. Ich sehe einen Rückruf, den Sie gleich machen. Er ist teuer. Ich sehe auch, dass Sie es trotzdem tun.", "This is your future speaking. I see a call you're about to make. It's expensive. I also see that you'll do it anyway.") },
  { id: "silence", emoji: "🤫", name: t("Unbekannt", "Unknown"), text: t("… … … Haben Sie das gehört? Nein? Dann rufen Sie zurück, und ich mache es noch einmal. Die Minute kostet nur ein kleines Vermögen.", "… … … Did you hear that? No? Then call back, and I'll do it again. A minute only costs a small fortune.") },
];

/** Bruno has sat on his phone. */
export const POCKET: T[] = [
  t("LALALA, ICH BIN DER KÖNIG DER TELEFONE! *Wasser rauscht* Wo ist das Shampoo? LALALA!", "LALALA, I AM THE KING OF THE PHONES! *water running* Where's the shampoo? LALALA!"),
  t("Ja, Mama. Ich esse genug. Ja, ich trage den Schal. NEIN, den mit den Entchen trage ich nicht im Büro! … Doch. Unter dem Hemd.", "Yes, Mum. I'm eating enough. Yes, I'm wearing the scarf. NO, I don't wear the one with the ducklings at the office! … I do. Under my shirt."),
  t("Liebes Tagebuch. Heute habe ich neunmal gebrüllt, einmal davon aus Versehen. Die Bros sind grossartig. Das darf NIEMAND erfahren.", "Dear diary. Today I yelled nine times, once by accident. The Bros are wonderful. NOBODY must ever know."),
  t("*schnarcht* Quote … *schnarcht* mehr Quote … nein, Herr Möwe, SIE haben einen Virus … *schnarcht*", "*snores* quota … *snores* more quota … no, Mr Seagull, YOU have a virus … *snores*"),
  t("Test, Test. Wie schaltet man das aus? Dieser Knopf? *es kracht* Das war die Kaffeemaschine. Ich sage einfach, es war die Taube.", "Test, test. How do you switch this off? This button? *something crashes* That was the coffee machine. I'll just say it was the pigeon."),
];

/** What somebody says who really gets a call back. */
export const CALLED_BACK: Record<Lang, string[]> = {
  de: ["Ein Rückruf! Dass ich das noch erleben darf!", "Oh! Das Band hat mich also gehört. Endlich!", "Moment, ich setze mich. Es ruft wirklich jemand zurück!", "Das Telefon klingelt, und es ist die Hilfe! Ich habe die ganze Nacht gewartet."],
  en: ["A call back! That I should live to see this!", "Oh! So the tape did hear me. At last!", "Wait, I have to sit down. Somebody is really calling back!", "The phone rings, and it's help! I've been waiting all night."],
};
