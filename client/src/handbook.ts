/** The handbook: two sentences about everything there is. What you have met for the first time is marked as new. */
import { twistOf, type RoomState } from "@bros/shared";
import { L, uiLang } from "./i18n";

type T = [de: string, en: string];
export interface Page {
  id: string;
  emoji: string;
  title: T;
  text: T;
}
const p = (id: string, emoji: string, title: T, text: T): Page => ({ id, emoji, title, text });

export const BOOK: { title: T; pages: Page[] }[] = [
  {
    title: ["Am Telefon", "On the phone"],
    pages: [
      p("steps", "📞", ["Die fünf Schritte", "The five steps"], ["Jeder Anrufer will der Reihe nach wissen: Wer bist du, was ist los, warum stimmt das, was kostet es? Dann kommt der Deal. Über dem Eingabefeld steht, was gerade fehlt.", "Every caller wants to know, one after the other: who are you, what's wrong, why is it true, what does it cost? Then comes the deal. Above the input you see what's missing."]),
      p("trust", "💗", ["Vertrauen", "Trust"], ["Unter jedem Satz siehst du, was gut ankam. Die Schilder auf der Anruferkarte verraten, was jemand mag. Bei null wird aufgelegt.", "Below every sentence you see what went down well. The labels on the caller's card tell you what they like. At zero they hang up."]),
      p("hack", "💻", ["PC hacken", "Hacking"], ["Wer nicht telefoniert, hackt den PC des Anrufers in einem Minispiel und findet ein Geheimnis. Wer es am Telefon erwähnt, bekommt viel Vertrauen.", "Whoever isn't on the phone hacks the caller's PC in a minigame and finds a secret. Mention it on the phone for a lot of trust."]),
      p("story", "💬", ["Braucht Rat", "Needs advice"], ["Manche Anrufer fragen mitten im Gespräch um Rat. Eure Antwort hat Folgen: Am nächsten Tag steht sie in der Zeitung, und der Abspann erzählt, wie es ausging.", "Some callers ask for advice in the middle of the call. Your answer has consequences: it's in the paper the next day, and the credits tell how it ended."]),
      p("twist", "🌀", ["Maschen mit Nebenwirkung", "Schemes with a side effect"], ["Vier Maschen aus dem Bro-Shop spielen sich anders. Die Treppe, die nur noch nach oben geht, fängt Fehler ab. Der undichte Montag schenkt euch Zeit. Beim schlafwandelnden WLAN bringt jede gehackte Datei sofort Vertrauen. Und beim Echo, das gekündigt hat, zählt alles anderthalbfach, auch das Schlechte.", "Four schemes from the Bro Shop play differently. The stairs that only go up soften your mistakes. The leaking Monday gives you time. With the sleepwalking wifi every hacked file brings trust at once. And with the echo that resigned everything counts one and a half times, the bad things too."]),
      p("vip", "💎", ["VIPs", "VIPs"], ["Ein goldenes Schild heisst: Dieser Anrufer zahlt doppelt.", "A golden label means: this caller pays double."]),
      p("pair", "👥", ["Zwei in einer Leitung", "Two on one line"], ["Beide haben einen eigenen Vertrauensbalken, und was einer mag, nervt oft den anderen. Erst wenn beide Ja sagen, zahlen sie, dafür doppelt.", "Both have a trust bar of their own, and what one likes often annoys the other. They only pay when both say yes, but then double."]),
      p("gimmick", "🐾", ["Eigene Spielregeln", "Rules of their own"], ["Die Katze versteht nur Katzenwörter, Ottokar ruft aus dem Jahr 1890 an, das Navi will seine Richtung hören, und die Sphinx stellt Rätsel: Die Lösung muss in den nächsten Satz, und nach drei gelösten zahlt sie 30 % mehr. Gegenteil-Gerd versteht alles umgekehrt, bis du verneinst («Ihr Toaster hat KEINEN Virus»). Madame Murmel sagt zwei Wörter voraus: Sag sie nicht, dann staunt sie. Die Leiste über dem Eingabefeld zeigt, was zählt.", "The cat only understands cat words, Octavius calls from 1890, the satnav wants to hear her direction, and the sphinx asks riddles: the answer has to be in your next sentence, and after three of them she pays 30% more. Contrary Clarence gets everything backwards unless you make it a negative (“Your toaster does NOT have a virus”). Madame Mumble foresees two words: avoid them and she is amazed. The bar above the input shows what counts."]),
      p("rita", "😡", ["Reklamations-Rita", "Complaints Rita"], ["Einmal pro Woche will sie Geld zurück. Hör heraus, was sie braucht: eine Entschuldigung, Mitgefühl, etwas zu lachen. Je ruhiger sie wird, desto weniger holt sie sich.", "Once a week she wants money back. Hear what she needs: an apology, sympathy, a laugh. The calmer she gets, the less she takes."]),
      p("baiter", "🐱", ["Scambaiter", "Scambaiters"], ["Wer zu allem Ja sagt, ist verdächtig: Scambaiter machen sich einen Spass daraus und kosten Geld. Ein Geheimnis von ihrem PC enttarnt sie.", "Whoever says yes to everything is suspicious: scambaiters do it for fun and cost money. A secret from their PC exposes them."]),
    ],
  },
  {
    title: ["Zusammen", "Together"],
    pages: [
      p("whisper", "🤫", ["Mithören und flüstern", "Listening in"], ["Tippe bei einem Gespräch auf «Mithören» und flüstere einen Tipp. Wird er am Telefon gesagt, gibt es extra Vertrauen.", "Tap “Listen in” on a call and whisper a tip. If it's said on the phone, trust goes up."]),
      p("transfer", "🔀", ["Weiterverbinden", "Putting through"], ["Ein Kollege übernimmt in einer Rolle, zum Beispiel als Dr. Dr., Gewinnshow, Oma von nebenan oder grösster Fan. Von acht Rollen sind bei jedem Anruf vier frei, und mindestens eine passt: Das ist viel wert. Alleine verstellst du deine Stimme.", "A colleague takes over in a role, for example as a doctor, a game show, the granny next door or their biggest fan. Four of eight roles are free during a call, and at least one suits the caller: that's worth a lot. Alone, you disguise your voice."]),
      p("duo", "👯", ["Zu zweit am Telefon", "Two on the phone"], ["Einer ist nett, einer streng. Wechselt euch ab, dann wächst die Harmonie, und der Deal zahlt mehr.", "One is kind, one is strict. Take turns and the harmony grows, and so does the deal."]),
      p("quiz", "🧠", ["Brunos Quiz", "Bruno's quiz"], ["Im Zeugnis nach der Schicht kann der Host das Quiz starten: vier Fragen zu dem, was heute wirklich passiert ist. Alle antworten für sich, und jede richtige Antwort bringt Bro-Bucks in die Kasse. Also gut aufpassen, wer was gesagt hat!", "In the report after the shift the host can start the quiz: four questions about what really happened today. Everybody answers for themselves, and every right answer brings Bro-Bucks into the wallet. So pay attention to who said what!"]),
      p("look", "🪞", ["Der Kleiderschrank", "The wardrobe"], ["Auf dem Titelbild und in der Lobby (der kleine Spiegel auf deiner Karte): 14 Frisuren, zehn Haarfarben, acht Hauttöne, acht Gesichter und zwölf Pullover. Der Würfel überrascht dich. Hüte bekommst du für Erfahrung und besondere Taten.", "On the title screen and in the lobby (the little mirror on your card): 14 haircuts, ten hair colours, eight skin tones, eight faces and twelve jumpers. The dice surprise you. Hats come with experience and special deeds."]),
      p("logo", "🖌️", ["Euer Firmenlogo", "Your company logo"], ["In der Lobby oben: Alle malen gleichzeitig auf ein kleines Bild. Es hängt danach oben links, am Büroschild und auf dem Teamfoto. Dein letztes Logo ziehst du in den nächsten Raum mit. Schwipp & Schwager haben übrigens ein sehr ähnliches.", "At the top of the lobby: everybody paints on a small picture at the same time. It then hangs at the top left, on the office sign and in the team photo. Your last logo moves with you into the next room. Cuz & Cousin happen to have a very similar one."]),
      p("toss", "🗑️", ["Der Pausenraum", "The break room"], ["In der Lobby, nach der Schicht und im Bro-Shop: Zieh die Papierkugel zurück und lass los. Die Serie gehört dem ganzen Team, ein Fehlwurf beendet sie für alle. Mit jedem Treffer wird es seltsamer: Ventilator, Lampe, Gudrun und ein Papierkorb auf Rädern.", "In the lobby, after the shift and in the Bro Shop: pull the paper ball back and let go. The streak belongs to the whole team, and a miss ends it for everybody. It gets stranger with every hit: a fan, a lamp, Gudrun and a bin on wheels."]),
      p("photo", "📸", ["Das Teamfoto", "The team photo"], ["In der Lobby, nach der Schicht und im Abspann: Jeder wählt eine Pose und eine Requisite, jemand drückt ab. Das Bild könnt ihr speichern. Ein perfektes Foto ist selten, irgendjemand läuft fast immer durchs Bild.", "In the lobby, after the shift and in the credits: everybody picks a pose and a prop, somebody presses the button. You can save the picture. A perfect photo is rare, somebody nearly always walks through it."]),
      p("emotes", "🙌", ["Gesten und High Five", "Gestures and high fives"], ["Tipp im Büro oder in der Lobby auf deinen Bro, und er tanzt, winkt oder schläft ein. Tipp auf einen Freund für ein High Five: Schlägt er zurück, freuen sich beim ersten Mal pro Schicht alle Anrufer mit.", "Tap your Bro at the office or in the lobby and they dance, wave or doze off. Tap a friend for a high five: if they hit back, all callers are happy, too, the first time in a shift."]),
      p("site", "🏗️", ["Die Baustelle", "The building site"], ["Ab Tag 3 im Bro-Shop: Baut in fünf Stufen ein Denkmal, eine Rakete oder ein Riesenrad. Jede Stufe hilft euch auf Dauer. Die Fachfirma kostet mehr, dafür klappt es. Paul und Gudrun sind halb so teuer, aber jedes dritte Mal geht etwas schief.", "From day 3 in the Bro Shop: build a monument, a rocket or a Ferris wheel in five stages. Every stage helps you for good. The proper company costs more, but it works. Paul and Gudrun cost half as much, but every third time something goes wrong."]),
      p("standin", "👵", ["Vertretungs-Chefs", "Standing in for Bruno"], ["Ab und zu fehlt Bruno für einen Tag. Dann übernimmt seine Mutter, ein Roboter, eine Yogalehrerin oder sogar Paul. Alle haben eine eigene Regel mit einem Vorteil und einem Haken, sie gilt nur an diesem Tag.", "Now and then Bruno is away for a day. Then his mother takes over, or a robot, a yoga teacher or even Paul. Each of them has a rule with something good and a catch, and it only counts for that day."]),
      p("button", "🔴", ["Der rote Knopf", "The red button"], ["Am letzten Tag der Woche wettet Bruno, dass ihr den roten Knopf keine Schicht lang in Ruhe lassen könnt. Hält ihn niemand für nötig, zahlt er bei Feierabend. Drückt jemand, zahlt ihr, und es passiert etwas. Jedes Mal etwas anderes.", "On the last day of the week Bruno bets that you can't leave the red button alone for a whole shift. If nobody touches it, he pays at closing time. If somebody presses it, you pay, and something happens. Something else every time."]),
      p("ghost", "🕯️", ["Die Geisterstunde", "The ghost hour"], ["Ein Kalenderblatt: Der Strom ist weg, und ihr seht nur, wer als Schatten anruft. Ein Satz im Dunkeln und drei Namen: Wer richtig rät, bekommt Vertrauen und zündet eine Kerze an. Bis zu fünf Kerzen brennen, und jede bringt 6 % mehr bei jedem Deal. Falsch geraten pustet eine aus.", "A calendar sheet: the power is out, and callers are only a shadow. One sentence in the dark and three names: guess right and you gain trust and light a candle. Up to five of them burn, and each adds 6% to every deal. A wrong guess blows one out."]),
      p("decor", "🎨", ["Renovieren", "Redecorating"], ["Tipp im Büro auf das Schild «Euer Büro» oder im Bro-Shop auf 🎨. Tapeten, Böden, Fensterblicke und Girlanden sind gratis, freigeschaltet werden sie durch Abzeichen: Wer am meisten hat, hat die grösste Auswahl. Dein Geschmack kommt in jeden neuen Raum mit.", "Tap the sign “Your office” in the office, or 🎨 in the Bro Shop. Wallpapers, floors, views and garlands are free, and badges unlock them: whoever has the most has the biggest choice. Your taste comes along into every new room."]),
      p("snacks", "🍫", ["Der Snack-Automat", "The snack machine"], ["Zu kaufen im Bro-Shop unter «Einrichtung». Jeder Bro bekommt zwei Snacks pro Schicht, und jeder verändert für vier Sätze, wie man am Telefon klingt: laut, blubbernd, mit vertauschten Buchstaben … Die Anrufer mögen das meistens.", "You can buy it in the Bro Shop under “Furniture”. Every Bro gets two snacks per shift, and each changes how you sound on the phone for four sentences: loud, bubbling, with swapped letters … Callers mostly like it."]),
      p("map", "🗺️", ["Die Schatzkarte", "The treasure map"], ["Ab Tag 3 taucht in jeder Schicht ein Stück Karte auf, wenn ihr einen Computer hackt oder drei Deals abschliesst. Jedes Stück hat einen Hinweis. Streicht auf dem Plan gemeinsam Räume durch und grabt nach der Schicht, einmal pro Tag. Je weniger Hinweise ihr braucht, desto mehr liegt in der Truhe.", "From day 3 a piece of a map turns up in every shift, if you hack a computer or close three deals. Each piece has a clue. Cross out rooms on the plan together and dig after the shift, once a day. The fewer clues you need, the more there is in the chest."]),
      p("egg", "🥚", ["Das Ei", "The egg"], ["Ab Tag 2 liegt ein Ei im Büro. Tippt es in zwei Schichten je dreimal an, dann schlüpft es. Welches der sieben Tiere es wird, hängt davon ab, wie ihr spielt: Witze, Hacks, Höflichkeit … Jedes hilft euch, und ihr gebt ihm einen Namen. Jede Woche kommt ein neues Ei, bis drei Tiere da sind.", "From day 2 there's an egg at the office. Tap it three times in each of two shifts and it hatches. Which of the seven animals it becomes depends on how you play: jokes, hacks, good manners … Each of them helps you, and you give it a name. There's a new egg every week until you have three animals."]),
      p("music", "🎹", ["Die Warteschleife", "The hold music"], ["Malt im Bro-Shop oder in der Lobby zusammen Noten ins Raster. Je nach Klang entsteht ein Stil, zum Beispiel ein Ohrwurm, ein Marsch oder ein Entenkonzert, und jeder verändert die nächste Schicht anders. Sieben Stile gibt es zu entdecken.", "Paint notes on the grid together, in the Bro Shop or in the lobby. Depending on the sound you get a style, for example an earworm, a march or a duck concert, and each changes the next shift in its own way. There are seven styles to discover."]),
      p("wrong", "🍕", ["Falsch verbunden", "Wrong number"], ["Ab Tag 3 verwählt sich manchmal jemand und sucht zum Beispiel die Pizzeria oder die Wahrsagerin. Spiel mit: Antworte in der Rolle und geh auf den Wunsch ein, viermal. Verrat dich nicht! Du kannst auch ehrlich sein und ganz normal weitermachen.", "From day 3 somebody sometimes gets the wrong number and is looking for the pizzeria or the fortune teller. Play along: answer in the role and about the wish, four times. Don't give yourself away! You can also be honest and carry on as usual."]),
      p("tape", "📼", ["Der Anrufbeantworter", "The answering machine"], ["Ab Tag 2 warten Nachrichten von gestern Nacht. Hör genau hin, worum es geht, ruf zurück und wähl die passende Masche. Aber Vorsicht: Manchmal will jemand EUCH hereinlegen. Und Bruno setzt sich gern aufs Telefon.", "From day 2 there are messages from last night. Listen closely to what it's about, call back and choose the right scheme. But beware: sometimes somebody wants to trick YOU. And Bruno likes to sit on his phone."]),
      p("paul", "🧑‍🎓", ["Praktikant Paul", "Paul the Intern"], ["Wer alleine spielt, bekommt Paul. An manchen Morgen fragt er im Büro, was er lernen soll. Was er kann, bleibt für das ganze Spiel.", "Whoever plays alone gets Paul. On some mornings he asks what he should learn. What he can do stays for the whole game."]),
      p("chief", "👔", ["Ein Bro als Chef", "A Bro as the boss"], ["Setzt sich jemand in den Chefsessel, verteilt er Aufträge, Kaffee und Überstunden und schreibt am Schluss die Bewertung.", "Whoever sits down in the boss's chair hands out orders, coffee and overtime, and writes the review in the end."]),
      p("mole", "🕳️", ["Der Maulwurf", "The mole"], ["Ab drei Bros: Einer arbeitet heimlich für die Scambaiter und stört. Nach der Schicht wird abgestimmt, wer es war.", "With three Bros or more: one secretly works for the scambaiters and causes trouble. After the shift you vote on who it was."]),
    ],
  },
  {
    title: ["Während der Schicht", "During the shift"],
    pages: [
      p("mission", "🎯", ["Tagesaufgabe", "Daily task"], ["Jeden Tag eine kleine Aufgabe für das ganze Team, zum Beispiel drei Witze, die ankommen. Sie bringt Bro-Bucks.", "A small task for the whole team every day, for example three jokes that work. It brings Bro-Bucks."]),
      p("motto", "🗓️", ["Motto des Tages", "Motto of the day"], ["Ab Tag 2 gilt eine Regel fürs Reden, zum Beispiel reimen oder nur Fragen stellen. Der runde Knopf neben dem Eingabefeld leuchtet, sobald es passt. Beim Alphabet, beim Rezept und beim Countdown arbeitet das ganze Team zusammen: Alle fünf Schritte gibt es 60 Bro-Bucks.", "From day 2 there's a rule for talking, for example rhyming or only asking questions. The round button next to the input lights up as soon as it fits. The alphabet, the recipe and the countdown are for the whole team: every five steps bring 60 Bro-Bucks."]),
      p("happening", "⚡", ["Ereignisse", "Events"], ["Stromausfall, Geldregen, Schluckauf: Zwei- bis dreimal pro Schicht passiert etwas im Büro. Manches könnt ihr wegtippen, manches ausnutzen. Regnet es rein, tippt auf die Tropfen (Eimer!), Ameisen verscheucht ihr, aus dem Eis klopft ihr euch gegenseitig, und die Katze will gestreichelt werden.", "Blackout, raining money, hiccups: something happens at the office two or three times a shift. Some things you can tap away, others you can use. When it rains in, tap the drips (buckets!), shoo the ants, knock each other out of the ice, and stroke the cat."]),
      p("hotline", "📵", ["Die Hotline", "The hotline"], ["Manchmal ist die Leitung tot, und nichts klingelt mehr. Wer frei ist, ruft die Hotline an: Hör genau zu und drück die richtige Taste, fünfmal. Danach gibt es eine Entschädigung, und es klingelt sofort wieder.", "Sometimes the line is dead, and nothing rings any more. Whoever is free calls the hotline: listen closely and press the right key, five times. Then there's a compensation, and the phones ring again at once."]),
      p("inspection", "🕵️", ["Die Inspektion", "The inspection"], ["Herr Penibel kommt vorbei, und das Büro spielt Blumenladen. Wählt fünfmal die blumigste Ausrede. Wer telefoniert, benutzt Blumenwörter.", "Mr Meticulous drops in, and the office pretends to be a flower shop. Pick the most flowery excuse five times. On the phone, use flower words."]),
      p("radio", "📻", ["Radio Gurr", "Radio Coo"], ["Taube Gudrun erzählt, was bei euch los ist. Zweimal pro Schicht gibt es ein Wort der Stunde: Wer es am Telefon in einen ganzen Satz einbaut, gewinnt.", "Gudrun the pigeon talks about what's going on. Twice a shift there's a word of the hour: get it into a whole sentence on the phone and win."]),
    ],
  },
  {
    title: ["Nach der Schicht", "After the shift"],
    pages: [
      p("spot", "📺", ["Der Werbespot", "The commercial"], ["Ab Tag 3 im Bro-Shop: Sucht Star, Ort, Handlung und Slogan aus, und der Host ruft «Action!». Jedes Teil hat einen Geschmack, das kleine Zeichen in der Ecke. Je mehr gleiche, desto besser. Am nächsten Tag haben alle den Spot gesehen, und wer den Geschmack mag, ist schon halb überzeugt. Am Schluss seht ihr euer eigenes Logo und hört eure Warteschleife.", "From day 3 in the Bro Shop: choose a star, a place, what happens and a slogan, and the host calls “action!”. Every part has a flavour, the little sign in the corner. The more of the same, the better. On the next day everybody has seen the spot, and those who like the flavour are half convinced already. At the end you see your own logo and hear your own hold music."]),
      p("visitor", "🛋️", ["Besuch im Büro", "Visitors"], ["Wer zufrieden mit euch war, kommt ab Tag 3 manchmal vorbei und sitzt eine Schicht lang im Sessel. Alle helfen auf ihre Art, das steht oben neben «Es klingelt». Tippt den Besuch zwischendurch an: Er hat drei Dinge zu erzählen und lässt danach ein Geschenk da.", "From day 3 people who were happy with you drop by now and then and sit in the armchair for a shift. Everybody helps in their own way, you can see it at the top. Tap the visitor when you have a moment: they have three things to tell and then leave a present."]),
      p("rival", "🏁", ["Schwipp & Schwager", "Cuz & Cousin"], ["Ab Tag 3 telefoniert gegenüber die Konkurrenz. Der schmale Balken unter eurer Quote zeigt, wie viel sie schon verdient haben. Manchmal rufen sie einen eurer Anrufer an: Wer schnell abnimmt, schnappt ihn zurück, und er zahlt 25 % mehr. Wer am Abend vorne liegt, gewinnt den Tag, und nach dem fünften Tag bekommt die bessere Woche den Wanderpokal.", "From day 3 the competition across the street is on the phone, too. The thin bar below your quota shows how much they have earned. Sometimes they ring up one of your callers: pick up quickly to snatch them back, and they pay 25% more. Whoever is ahead in the evening wins the day, and after the fifth day the better week gets the challenge cup."]),
      p("courses", "🎓", ["Fortbildungen", "Training courses"], ["Nach jeder Schicht wählt das Team eine von drei Karten. Jede hilft für den Rest des Spiels, aber jede hat auch einen Haken.", "After every shift the team picks one of three cards. Each helps for the rest of the game, but each has a catch."]),
      p("curio", "🏺", ["Vitrine und Flohmarkt", "Cabinet and flea market"], ["Manche Anrufer bieten ein Ding statt Geld an. Drei gleiche bringen einen Bonus, und abends kauft Frau Krimskrams sie, jeden Tag zu einem anderen Preis.", "Some callers offer a thing instead of money. Three of a kind bring a bonus, and in the evening Mrs Knickknack buys them, at a different price every day."]),
      p("calendar", "📆", ["Der Kalender", "The calendar"], ["An zwei Abenden pro Woche reisst das Team eins von zwei Kalenderblättern ab und bestimmt so, was für ein Tag morgen wird. Jedes hat einen Vorteil und einen Haken.", "On two evenings a week the team tears off one of two calendar sheets and so decides what kind of day tomorrow will be. Each has something good and a catch."]),
      p("parcel", "📦", ["Das Paket ohne Absender", "The parcel without a sender"], ["Einmal pro Woche steht abends ein Paket vor der Tür. Jeder darf es einmal untersuchen und erfährt etwas, das die anderen nicht wissen. Die sechs Bilder auf jeder Karte zeigen, was bei welcher Untersuchung herauskäme. Tippt weg, was nicht passt, und macht es auf, wenn ihr euch einig seid. Alleine darfst du zweimal.", "Once a week a parcel stands at the door in the evening. Everybody may examine it once and learns something the others don't know. The six pictures on every card show what each way of examining it would bring. Tap away what doesn't match, and open it when you all agree. Alone you may do it twice."]),
      p("evening", "🌙", ["Nach Feierabend", "After work"], ["An zwei Abenden pro Woche passiert etwas Seltsames, und ihr stimmt ab, was ihr tut. Die Folgen spürt ihr in der nächsten Schicht.", "On two evenings a week something strange happens, and you vote on what to do. You feel the consequences in the next shift."]),
      p("workshop", "🧪", ["Die Werkstatt", "The workshop"], ["Bastelt eine eigene Masche: Ding, Problem, Lösung. Passt die Lösung genau zum Problem, zahlen die Leute mehr.", "Build a scheme of your own: thing, trouble, cure. If the cure fits the trouble exactly, people pay more."]),
      p("finale", "🎬", ["Das Finale", "The finale"], ["Nach Tag 5 ruft ein Grosskunde an. Alle telefonieren abwechselnd, und seine Laune wechselt: Achtet darauf, was er gerade mag. Danach gibt es einen Rückblick in Bildern.", "After day 5 a big client calls. Everybody takes turns on the phone, and the client's mood changes: watch what they like right now. Afterwards there's your week in pictures."]),
      p("branches", "🧳", ["Neue Filialen", "New branches"], ["Wer das Finale gewinnt, zieht um: auf den Mond, aufs Schiff, in den Vulkan oder in den Nachtzug. Jeder Ort hat eine eigene Regel.", "Whoever wins the finale moves: to the moon, onto the ship, into the volcano or onto the night train. Every place has a rule of its own."]),
    ],
  },
  {
    title: ["Andere Spielarten", "Other ways to play"],
    pages: [
      p("daily", "📅", ["Schicht des Tages", "Shift of the day"], ["Alle auf der Welt haben heute dieselben Anrufer. Eure beste Schicht pro Tag zählt für den Bro der Woche.", "Everybody in the world has the same callers today. Your best shift of each day counts for the Bro of the week."]),
      p("swap", "🎭", ["Rollentausch", "Role swap"], ["Ab drei Bros: Einer spielt den Anrufer mit einem geheimen Tick, die anderen reden auf ihn ein.", "With three Bros or more: one plays the caller with a secret quirk, the others try to talk them round."]),
      p("repair", "🧰", ["Notdienst", "Emergency service"], ["Einer sieht das durchgedrehte Gerät, die anderen haben nur das Handbuch. Redet miteinander, bevor es explodiert.", "One sees the crazy appliance, the others only have the manual. Talk to each other before it explodes."]),
      p("rush", "🔌", ["Der heisse Draht", "The hot line"], ["Die schnelle Runde: ein Anrufer, drei Sätze, ein paar Sekunden. Die Schilder unter dem Namen verraten, was er hören will. Wer verdächtig klingt, dem legt ihr auf. Alle haben eine eigene Leitung, aber Leben und Serie gehören euch gemeinsam, und mit jeder fünften richtigen Antwort steigt der Faktor.", "The quick round: one caller, three sentences, a few seconds. The labels below the name tell you what they want to hear. If somebody sounds suspicious, hang up. Everybody has a line of their own, but lives and combo are shared, and with every fifth right answer in a row the multiplier grows."]),
      p("escape", "🔐", ["Eingeschlossen!", "Locked in!"], ["Ein Escape-Room: drei Räume, vier farbige Ziffern, neun Minuten. Tippt alles an, was ihr seht. Was jemand findet, steht bei allen im Notizbuch. Ein falscher Code kostet 20 Sekunden, ein Anruf bei Paul 30. Zahlen und Verstecke sind jedes Mal neu.", "An escape room: three rooms, four coloured digits, nine minutes. Tap everything you see. Whatever somebody finds is in everybody's notebook. A wrong code costs 20 seconds, a call to Paul 30. Numbers and hiding places are new every time."]),
      p("sing", "🎤", ["Warteschleifen-Karaoke", "Hold music karaoke"], ["Vier eigene Lieder. Die Silben fallen in drei Spuren auf die Linie: Tipp genau dann auf die Spur, dann erklingt der Ton. Jeder hat seine eigenen Zeilen in seiner Farbe, den Refrain singen alle. Das Publikum wirft Rosen oder Tomaten. Tasten: Pfeile oder 1, 2, 3.", "Four songs of our own. The syllables fall towards the line in three lanes: tap the lane at the right moment and the note sounds. Everybody has their own lines in their own colour, and all sing the chorus. The audience throws roses or tomatoes. Keys: arrows or 1, 2, 3."]),
      p("flight", "🐦", ["Gudruns Flugstunde", "Gudrun's flying lesson"], ["Taube Gudrun fliegt das Hochhaus hinauf, und jeder Bro steuert genau einen Flügel: links heisst links hoch, rechts heisst rechts hoch. Briefe bringen Punkte, Wecker mehr Zeit. Nach jedem Flug werden die Flügel getauscht. Alleine hast du beide.", "Gudrun the pigeon climbs the tower block, and every Bro controls exactly one wing: left means up and left, right means up and right. Letters bring points, alarm clocks more time. After each flight you swap wings. On your own you have both."]),
      p("paper", "🗞️", ["Abendzeitung", "Evening paper"], ["Jeder gibt blind ein paar Wörter ab, zum Beispiel ein Tier oder ein Geräusch. Daraus entstehen drei Artikel über euch, die Gudrun vorliest. Tippt auf das lustigste Wort. Geht auch alleine, dann hilft Paul.", "Everybody hands in a few words blind, for example an animal or a noise. They become three articles about you, read out by Gudrun. Tap the funniest word. It works alone, too, with a little help from Paul."]),
      p("post", "📜", ["Stille Post", "Pass it on"], ["Jeder schreibt einen Satz und sieht nur den davor. Am Schluss hört ein Anrufer die ganze Geschichte.", "Everybody writes one sentence and only sees the one before. In the end a caller hears the whole story."]),
      p("badges", "🏅", ["Karriere und Abzeichen", "Career and badges"], ["Hüte, Album, Geschichten und 65 Abzeichen, sieben davon geheim. Eins kannst du anstecken, dann sehen es alle.", "Hats, album, stories and 65 badges, seven of them secret. You can wear one, then everybody sees it."]),
    ],
  },
];
export const PAGES = BOOK.flatMap((x) => x.pages);

/* ---------------- what I have met, and what I have read ---------------- */

const KEY = "bros.book";
let met: string[] = [];
let read: string[] = [];
try {
  const x = JSON.parse(localStorage.getItem(KEY) ?? "{}");
  const ids = (l: unknown) => (Array.isArray(l) ? l.filter((id): id is string => PAGES.some((y) => y.id === id)) : []);
  met = ids(x.met);
  read = ids(x.read);
} catch {
  /* no storage: the marks last until the tab is closed */
}
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ met, read }));
  } catch {
    /* private mode */
  }
};

/** Which pages belong to what is on the screen right now. */
export function pagesOf(s: RoomState, me: string): string[] {
  const mine = s.calls.find((c) => !c.ended && (c.playerId === me || c.duo?.id === me));
  const calls = [...s.queue, ...s.calls];
  const on: Record<string, unknown> = {
    steps: mine,
    trust: mine,
    hack: s.hacks.some((h) => h.playerId === me),
    story: mine?.story,
    twist: twistOf(mine?.schemeId),
    vip: calls.some((c) => c.vip),
    pair: calls.some((c) => c.pair),
    gimmick: mine?.gimmick,
    rita: calls.some((c) => c.personaId === "rita"),
    baiter: calls.some((c) => c.suspect) || s.calls.some((c) => c.outcome === "baited" || c.outcome === "exposed"),
    whisper: s.calls.some((c) => !c.ended && c.schemeId && c.playerId !== me),
    transfer: s.calls.some((c) => c.offer || c.role),
    duo: s.calls.some((c) => c.duo),
    paul: s.paul?.offer.length,
    chief: s.chief,
    mole: s.moleActive,
    mission: s.phase === "day" && s.mission,
    motto: s.phase === "day" && s.motto,
    happening: s.happening && !s.happening.inspect,
    inspection: s.happening?.inspect,
    hotline: s.happening?.menu,
    radio: s.radio || s.contest,
    courses: s.courseOffer.length,
    curio: s.cabinet.length || s.calls.some((c) => c.trade),
    calendar: s.evening?.days?.length,
    tape: s.tape?.length,
    snacks: s.owned?.includes("snacks"),
    ghost: !!s.night,
    button: !!s.redButton,
    standin: s.standin,
    map: s.hunt,
    egg: s.nest?.egg || s.nest?.pets.length,
    wrong: s.calls.some((c) => c.place),
    music: s.phase === "shop" || s.hold,
    parcel: s.evening?.parcel,
    visitor: s.visitor,
    spot: s.spot || s.aired,
    rival: s.rival || s.review?.rival,
    evening: s.evening && !s.evening.days?.length && !s.evening.parcel,
    finale: s.finale || (s.phase === "review" && s.finaleNext),
    branches: s.phase === "day" && s.branch !== "office",
    daily: s.phase === "day" && s.mode === "daily",
    swap: s.phase === "swap",
    repair: s.phase === "repair",
    post: s.phase === "post",
    paper: s.phase === "paper",
    flight: s.phase === "flight",
    sing: s.phase === "sing",
    escape: s.phase === "escape",
    rush: s.phase === "rush",
  };
  return Object.keys(on).filter((id) => on[id]);
}
/** Tells the book what is going on. True if something new has turned up. */
export function meet(s: RoomState, me: string): boolean {
  const fresh = pagesOf(s, me).filter((id) => !met.includes(id));
  if (!fresh.length) return false;
  met = [...met, ...fresh];
  save();
  return true;
}
/** So many new pages wait to be read. */
export const unread = () => met.filter((id) => !read.includes(id)).length;
export const isNew = (id: string) => met.includes(id) && !read.includes(id);
export function markRead() {
  read = [...new Set([...read, ...met])];
  save();
}

/** The book, open at a page. */
export function bookHtml(at: string): string {
  const i = uiLang() === "de" ? 0 : 1;
  const count = PAGES.filter((x) => met.includes(x.id)).length;
  return `<h2>📖 ${L("Handbuch", "Handbook")} <small>${L(`${count} von ${PAGES.length} schon erlebt`, `${count} of ${PAGES.length} met so far`)}</small></h2>
    ${BOOK.map((g) => `<h4>${g.title[i]}</h4><div class="book">${g.pages.map((x) => `<article id="book-${x.id}" class="${x.id === at ? "at" : ""} ${isNew(x.id) ? "new" : ""}"><span>${x.emoji}</span><div><b>${x.title[i]}${isNew(x.id) ? ` <i>${L("NEU", "NEW")}</i>` : ""}</b><p>${x.text[i]}</p></div></article>`).join("")}</div>`).join("")}`;
}
