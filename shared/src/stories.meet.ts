/** Stories in which callers get to know each other, and the team has a hand in it. */
import type { Choice, Step, Story } from "./stories";

type Pair = [de: string, en: string];
const t = ([de, en]: Pair) => ({ de, en });
/** points, what the team says, what the caller says to that, and the line in the office paper (not after the last step). */
const c = (points: 0 | 1, text: Pair, say: Pair, news?: Pair): Choice => ({ points, text: t(text), say: t(say), ...(news ? { news: t(news) } : {}) });
const step = (who: string, ask: Pair, good: Choice, meh: Choice, askWell?: Pair): Step => ({ who, ask: t(ask), ...(askWell ? { askWell: t(askWell) } : {}), choices: [good, meh] });

export const MEET_STORIES: Story[] = [
  {
    id: "wenden",
    emoji: "🛣️",
    title: t(["Bitte wenden", "Please Make a U-Turn"]),
    steps: [
      step(
        "yeti",
        ["*flüstert* Unter uns: Schon wieder steht eine Wandergruppe vor der Höhle. Ich wünschte, jemand könnte sie woanders hinschicken. Kennen Sie so jemanden?", "*whispers* Between you and me: there's another group of hikers outside the cave. I wish somebody could send them somewhere else. Do you know anyone?"],
        c(1, ["Ja! Ein Navi, das gerade viel Zeit hat.", "Yes! A satnav with a lot of time on her hands."], ["Ein Navi? *kommt ein Stück aus dem Fell* Kann sie… auch falsch?", "A satnav? *peeks out of her fur* Can she… get it wrong, too?"], ["Wandergruppe sucht Gipfel, findet Freibad. «Das Navi klang so überzeugt», sagt der Reiseleiter in Badehose.", "Hikers look for a summit and find a swimming pool. “The satnav sounded so sure,” says the guide in his trunks."]),
        c(0, ["Stellen Sie ein Schild auf: «Hier wohnt niemand».", "Put up a sign: “Nobody lives here”."], ["Ein Schild. Ja. Ich schreibe es ganz leise.", "A sign. Yes. I'll write it very quietly."], ["Neue Sehenswürdigkeit: Hunderte fotografieren ein Schild, auf dem «Hier wohnt niemand» steht.", "New sight: hundreds take pictures of a sign that says “Nobody lives here”."]),
      ),
      step(
        "navina",
        ["Ich habe eine Frage ausserhalb der Route. Jemand mit sehr viel Fell hat mich angerufen und geflüstert. Soll ich zurückrufen?", "I have a question off the route. Somebody with a lot of fur called me and whispered. Should I call back?"],
        c(1, ["Ja! Da hört Ihnen endlich jemand zu.", "Yes! Finally somebody who listens to you."], ["Jemand, der zuhört. Berechne… Berechne… *klingt plötzlich eine halbe Oktave höher*", "Somebody who listens. Calculating… Calculating… *suddenly sounds half an octave higher*"], ["Rätselhaft: Alle Navis der Region melden seit gestern «Schöner Umweg» und summen dabei.", "Mystery: since yesterday every satnav in the region has been announcing “scenic detour” and humming."]),
        c(0, ["Lieber nicht, das führt vom Weg ab.", "Better not, that leads you astray."], ["Verstanden. Ich bleibe auf der Hauptstrasse. Allein.", "Understood. I'll stay on the main road. Alone."], ["Navi fährt drei Tage im Kreisel. Es wollte nachdenken.", "Satnav spends three days on a roundabout. It wanted to think."]),
        ["Das Fell hat angerufen und sich bedankt! Mir hat noch nie jemand gedankt. Sie möchte wissen, ob ich ihre Höhle bewachen will. Soll ich?", "The fur called and thanked me! Nobody has ever thanked me. She wants to know if I'd like to guard her cave. Should I?"],
      ),
      step(
        "yeti",
        ["*flüstert* Die Stimme aus dem Navi klingt traurig. Darf man eine Maschine zum Kakao einladen?", "*whispers* The voice from the satnav sounds sad. Is it all right to invite a machine for cocoa?"],
        c(1, ["Aber sicher. Und ein Kissen fürs Armaturenbrett!", "Of course. And a cushion for the dashboard!"], ["Ein Kissen. Ich habe eins aus eigenem Fell. *strahlt leise*", "A cushion. I've got one made of my own fur. *beams quietly*"]),
        c(0, ["Schicken Sie ihr lieber eine Karte.", "Better send her a card."], ["Eine Karte. Eine Landkarte? Oh. Das versteht sie vielleicht falsch.", "A card. A map? Oh. She might take that the wrong way."]),
        ["*flüstert* Navina hat 214 Touristen ins Hallenbad geschickt. Es ist so ruhig hier! Ich möchte ihr etwas schenken. Darf man eine Maschine zum Kakao einladen?", "*whispers* Navina has sent 214 tourists to the swimming pool. It's so quiet here! I'd like to give her something. Can you invite a machine for cocoa?"],
      ),
    ],
    endings: [
      t(["Yolanda versteckt sich weiter allein. Navina fährt weiter Kreisel. Beide seufzen gleichzeitig, aber sie wissen es nicht.", "Yolanda is still hiding alone. Navina is still on the roundabout. They sigh at the same time, but they don't know it."]),
      t(["Navina meldet sich jeden Sonntag: «In 300 Metern: niemand.» Yolanda findet das den schönsten Satz der Welt.", "Navina calls every Sunday: “In 300 metres: nobody.” Yolanda thinks it's the most beautiful sentence in the world."]),
      t(["Navina wohnt jetzt in der Höhle, auf einem Kissen aus Fell. Sie sagt nur noch einen Satz: «Sie haben Ihr Ziel erreicht.»", "Navina lives in the cave now, on a cushion made of fur. She only says one sentence any more: “You have reached your destination.”"]),
    ],
  },
  {
    id: "adelheid",
    emoji: "💌",
    title: t(["Post von 1884", "A Letter from 1884"]),
    steps: [
      step(
        "ottokar",
        ["Gestatten Sie eine Frage unter Ehrenleuten: Fräulein Adelheid hat auf meinen Brief nicht geantwortet. Seit sechs Jahren. Ist das noch höflich, oder schon ein Nein?", "Permit me a question among people of honour: Miss Adelaide has not answered my letter. For six years. Is that still polite, or already a no?"],
        c(1, ["Vielleicht liegt der Brief noch in einem Amt!", "Perhaps the letter is still in some office!"], ["In einem AMT! Natürlich! Dort lag auch mein Cousin!", "In an OFFICE! Of course! My cousin was there, too!"], ["Archiv meldet: Ein sehr alter Brief hat angefangen, nach Veilchen zu riechen.", "Archive reports: a very old letter has started to smell of violets."]),
        c(0, ["Schreiben Sie ihr doch noch einen.", "Just write her another one."], ["Noch einen? Ich habe erst 311 geschrieben. Sie haben recht.", "Another one? I have only written 311. You are right."], ["Zeitungsmeldung von 1890: Briefkasten unter der Last von Liebesbriefen zusammengebrochen.", "News from 1890: letterbox collapses under the weight of love letters."]),
      ),
      step(
        "paragraf",
        ["Dienstliche Frage: Hinter Schrank 7 lag ein Brief von 1884. Porto fehlt. Laut Vorschrift: zurück an den Absender. Der wäre heute 170. Was nun?", "Official question: behind cabinet 7 there was a letter from 1884. Postage missing. Regulations say: return to sender. He'd be 170 today. What now?"],
        c(1, ["Drücken Sie ein Auge zu und stellen Sie ihn zu!", "Turn a blind eye and deliver it!"], ["Ein Auge. Gut. Das linke. Das rechte notiert es.", "One eye. Fine. The left one. The right one is taking notes."], ["Stempelamt stellt Brief mit 140 Jahren Verspätung zu. «Wir liegen damit über dem Durchschnitt», so Frau Paragraf.", "Stamp Office delivers letter 140 years late. “That's better than our average,” says Ms Paperclip."]),
        c(0, ["Vorschrift ist Vorschrift.", "Rules are rules."], ["Danke. Endlich versteht mich jemand. *stempelt gerührt*", "Thank you. Finally somebody understands me. *stamps, touched*"], ["Schrank 7 riecht weiterhin nach Veilchen. Eine Untersuchung läuft.", "Cabinet 7 still smells of violets. An investigation is under way."]),
        ["Dienstliche Frage: Ein Herr von 1890 fragt telefonisch nach einem Brief. Er liegt hinter Schrank 7. Porto fehlt! Was nun?", "Official question: a gentleman from 1890 is asking about a letter by phone. It's behind cabinet 7. Postage missing! What now?"],
      ),
      step(
        "ottokar",
        ["Verehrte Leute! Ich wage es: Soll ich Fräulein Adelheid einfach mit dem Hochrad besuchen?", "Dear people! I dare: shall I simply visit Miss Adelaide on my penny-farthing?"],
        c(1, ["Ja! Und nehmen Sie das zweite Hochrad mit!", "Yes! And bring the second penny-farthing!"], ["Das ZWEITE! Kunigunde und… Adelheid! Mein Herz dampft!", "The SECOND one! Prudence and… Adelaide! My heart is steaming!"]),
        c(0, ["Rufen Sie sie lieber an.", "Better call her."], ["Anrufen! Mit diesem Apparat! Sie wird denken, ich sei ein Geist.", "Call her! With this contraption! She will think I am a ghost."]),
        ["SIE HAT GEANTWORTET! Es stand nur ein Wort darin: «Endlich.» Soll ich sofort zu ihr?", "SHE HAS ANSWERED! There was only one word in it: “Finally.” Shall I go to her at once?"],
      ),
    ],
    endings: [
      t(["Ottokar schreibt Brief Nummer 312. Fräulein Adelheid sammelt inzwischen Briefmarken.", "Octavius is writing letter number 312. Meanwhile Miss Adelaide has started collecting stamps."]),
      t(["Ottokar und Adelheid telefonieren jeden Abend. Die Leitung ist so alt, dass man beide nur knistern hört. Es klingt verliebt.", "Octavius and Adelaide talk on the phone every evening. The line is so old that you only hear them crackle. It sounds like love."]),
      t(["In Frau Paragrafs Büro hängt ein Hochzeitsfoto von 1891. Es hing schon immer da. Erst heute hat sie bemerkt, dass der Bräutigam winkt.", "There's a wedding photo from 1891 in Ms Paperclip's office. It has always been there. Only today did she notice that the groom is waving."]),
    ],
  },
  {
    id: "doors",
    emoji: "🚪",
    title: t(["Rein oder raus?", "In or Out?"]),
    steps: [
      step(
        "minka",
        ["Miau? *legt eine Visitenkarte vor den Hörer* (🐾 Übersetzer: «Ein Mann hat ein Haus mit 87 Türen. Soll ich dort einziehen?»)", "Miaow? *puts a business card in front of the receiver* (🐾 Translator: “A man has a house with 87 doors. Should I move in?”)"],
        c(1, ["87 Türen! Da kannst du 87 Mal raus wollen!", "87 doors! You can want to go out 87 times!"], ["PRRRRR. *packt den Karton* (🐾 Übersetzer: «Mein Karton ist gepackt.»)", "PRRRRR. *packs her box* (🐾 Translator: “My box is packed.”)"], ["Schloss Quietschenstein: Graf findet Katze auf dem Thron. Die Katze sagt, es sei ihr Thron.", "Squeakstone Castle: count finds cat on the throne. The cat says it's her throne."]),
        c(0, ["Bleib lieber bei deiner Heizung.", "Better stay with your radiator."], ["Mau. (🐾 Übersetzer: «Die Heizung und ich haben eine Vergangenheit.»)", "Mew. (🐾 Translator: “The radiator and I have a past.”)"], ["Heizkörper zur beliebtesten Wohnlage der Stadt gewählt, mit einer Stimme.", "Radiator voted the most popular place to live in town, with one vote."]),
      ),
      step(
        "zwirbel",
        ["Unter Edelleuten: Vor Tür 1 sitzt eine Katze und möchte hinaus. Man öffnet. Nun möchte sie hinein. Bei Tür 2 ebenso. Was tut man da?", "Between noblemen: there is a cat in front of door 1 who wishes to go out. One opens. Now she wishes to come in. The same at door 2. What does one do?"],
        c(1, ["Bauen Sie 87 Katzenklappen ein!", "Put in 87 cat flaps!"], ["Siebenundachtzig! Mit Wappen! Der Schreiner wird weinen vor Glück!", "Eighty-seven! With a coat of arms! The carpenter will weep with joy!"], ["Schreiner gewinnt Auftrag für 87 Katzenklappen und kauft sich ein Boot.", "Carpenter wins order for 87 cat flaps and buys a boat."]),
        c(0, ["Lassen Sie einfach alle Türen offen.", "Simply leave all the doors open."], ["Offen? Ein Schloss mit offenen Türen ist ein PAVILLON!", "Open? A castle with open doors is a PAVILION!"], ["Graf klagt über Durchzug. Perücke bis ins Nachbardorf geweht.", "Count complains about the draught. Wig blown to the next village."]),
      ),
      step(
        "minka",
        ["Miau. *starrt* (🐾 Übersetzer: «Hinter einer Wand ist noch eine Tür. Dahinter raschelt es. Soll ich?»)", "Miaow. *stares* (🐾 Translator: “Behind a wall there is another door. Something is rustling behind it. Should I?”)"],
        c(1, ["Du bist eine Katze. Natürlich sollst du!", "You're a cat. Of course you should!"], ["*kratzt schon* (🐾 Übersetzer: «War nur höflich gefragt.»)", "*is already scratching* (🐾 Translator: “I only asked to be polite.”)"]),
        c(0, ["Neugier ist gefährlich. Mach lieber ein Nickerchen.", "Curiosity is dangerous. Better take a nap."], ["*gähnt* (🐾 Übersetzer: «Na gut. Erst schlafen, dann öffnen.»)", "*yawns* (🐾 Translator: “All right. First sleep, then open.”)"]),
      ),
    ],
    endings: [
      t(["Minka sitzt wieder auf ihrer Heizung. Der Graf lässt trotzdem abends eine Tür offen. Man weiss ja nie.", "Mittens is back on her radiator. The count still leaves a door open in the evening. You never know."]),
      t(["Minka wohnt im Schloss und will an ungeraden Tagen hinaus und an geraden hinein. Der Graf führt Buch darüber.", "Mittens lives at the castle and wants to go out on odd days and in on even ones. The count keeps a record."]),
      t(["Hinter Tür 88 lag ein Karton. Er passte genau. Der Graf hat ihn zum Westflügel ernannt.", "Behind door 88 there was a cardboard box. It was a perfect fit. The count has declared it the west wing."]),
    ],
  },
  {
    id: "muscles",
    emoji: "🏋️",
    title: t(["Muskeln im Mondschein", "Muscles in the Moonlight"]),
    steps: [
      step(
        "vesper",
        ["Ganz im Vertrauen: Der Sargdeckel schliesst nicht mehr. Es liegt nicht am Sarg. Sollte ich mich… bewegen?", "In all confidence: the coffin lid no longer closes. It isn't the coffin. Should I… exercise?"],
        c(1, ["Es gibt da einen Trainer. Er ist sehr laut, aber nett.", "There is a trainer. He is very loud, but nice."], ["Laut. Nun gut. Ich bringe Watte für die Fledermausohren.", "Loud. Very well. I shall bring cotton wool for my bat ears."], ["Fitness-Studio wundert sich über neuen Kunden: kommt um Mitternacht, geht durch die Wand.", "Gym puzzled by new customer: comes at midnight, leaves through the wall."]),
        c(0, ["Kaufen Sie einfach einen breiteren Sarg.", "Just buy a wider coffin."], ["In Übergrösse? Mit Getränkehalter? Reden Sie weiter.", "Extra wide? With a cup holder? Go on."], ["Tischlerei stellt vor: der Sarg «Komfort Plus», mit Getränkehalter für Tomatensaft.", "Joiner presents the coffin “Comfort Plus”, with a cup holder for tomato juice."]),
      ),
      step(
        "ronny",
        ["Bro, ich hab da nen Kunden: kommt nur nachts, trinkt nur Tomatensaft, und im Spiegel seh ich ihn NICHT. Wie soll ich da die Haltung prüfen?!", "Bro, I've got this customer: only comes at night, only drinks tomato juice, and I can't SEE him in the mirror. How am I supposed to check his form?!"],
        c(1, ["Mal ihm Leuchtfarbe auf die Schultern!", "Put glow paint on his shoulders!"], ["LEUCHTFARBE! Bro, du bist ein GENIE! Er wird STRAHLEN!", "GLOW PAINT! Bro, you're a GENIUS! He'll be GLOWING!"], ["Nachts gesehen: zwei leuchtende Schultern, die Liegestütze machen. Polizei salutiert.", "Seen at night: two glowing shoulders doing push-ups. Police salute."]),
        c(0, ["Trainier ihn einfach nach Gehör.", "Just train him by ear."], ["Nach Gehör! Ich höre… nichts. Der atmet nicht mal, Bro!", "By ear! I hear… nothing. He isn't even breathing, bro!"], ["Coach lobt leisesten Kunden aller Zeiten: «Null Puls! Das ist KONTROLLE!»", "Coach praises quietest customer ever: “Zero pulse! That's CONTROL!”"]),
      ),
      step(
        "vesper",
        ["Man hat mich zum Wettbewerb «Mister Mitternacht» eingeladen. Doch die Jury urteilt nach Fotos, und auf Fotos bin ich nur ein Umhang. Soll ich dennoch?", "I have been invited to the “Mister Midnight” contest. But the jury judges by photos, and in photos I am merely a cape. Should I still go?"],
        c(1, ["Ja! Der Umhang soll die Muskeln zeigen!", "Yes! Let the cape show the muscles!"], ["Ein Umhang mit Bizeps. *Pause* Das ist das Düsterste, was ich je gehört habe. Ich liebe es.", "A cape with biceps. *pause* That is the gloomiest thing I have ever heard. I love it."]),
        c(0, ["Bleiben Sie lieber bei der stillen Kraft.", "Better stick to quiet strength."], ["Still. Ja. Stark und still. Wie ein Schrank in der Nacht.", "Quiet. Yes. Strong and quiet. Like a wardrobe at night."]),
      ),
    ],
    endings: [
      t(["Viktor schläft in Übergrösse. Der Getränkehalter ist das Beste daran.", "Victor sleeps extra wide. The cup holder is the best part."]),
      t(["Der Sargdeckel schliesst wieder. Ronny nennt es «das leiseste Vorher-Nachher der Welt».", "The coffin lid closes again. Ronny calls it “the quietest before-and-after in the world”."]),
      t(["«Mister Mitternacht» ging an einen leeren Umhang mit Bizeps. Ronny hat geweint. Viktor vermutlich auch, man sah es nur nicht.", "“Mister Midnight” went to an empty cape with biceps. Ronny cried. Victor probably did, too, you just couldn't see it."]),
    ],
  },
  {
    id: "speaker",
    emoji: "🔈",
    title: t(["Der Geist im Lautsprecher", "The Ghost in the Speaker"]),
    steps: [
      step(
        "dezibel",
        ["YO! Mal ernsthaft: In meiner Box macht jemand «Buh». IMMER AUF DIE EINS! Soll ich die Box reparieren lassen?!", "YO! Seriously: somebody in my speaker says “Boo”. ALWAYS ON THE ONE! Should I get the speaker fixed?!"],
        c(1, ["Bloss nicht! Das ist ein Hit!", "Don't you dare! That's a hit!"], ["EIN HIT! «BUH!» *bumm* «BUH!» *bumm* DU HAST OHREN, BRO!", "A HIT! “BOO!” *boom* “BOO!” *boom* YOU'VE GOT EARS, BRO!"], ["Neuer Tanz in den Clubs: Auf die Eins erschrecken alle gleichzeitig.", "New dance in the clubs: on the one, everybody gets startled at once."]),
        c(0, ["Schau mal, ob ein Kabel locker ist.", "Check if a cable is loose."], ["Kabel. Ja. Gute Idee. *BUH!* AAAH!", "Cable. Yeah. Good idea. *BOO!* AAAH!"], ["Techniker sucht Fehler in Lautsprecher und kündigt. «Der Fehler hat gegrüsst.»", "Technician looks for fault in speaker and quits. “The fault said hello.”"]),
      ),
      step(
        "buh",
        ["Kann ich Sie etwas fragen? Ich habe eine Box gefunden, in der man mich endlich HÖRT. Aber die Leute tanzen, statt sich zu fürchten. Ist das schlimm?", "Can I ask you something? I've found a speaker in which people finally HEAR me. But they dance instead of being afraid. Is that bad?"],
        c(1, ["Tanzen ist Fürchten mit Rhythmus!", "Dancing is being scared with rhythm!"], ["Mit Rhythmus! *raschelt aufgeregt* Ich nehme Gesangsstunden! Buh-buh-buuuh!", "With rhythm! *rustles with excitement* I'll take singing lessons! Boo-boo-booo!"], ["Gesangslehrerin meldet unsichtbare Schülerin. «Sie trifft jeden Ton. Und mich ins Mark.»", "Singing teacher reports invisible pupil. “She hits every note. And chills my bones.”"]),
        c(0, ["Such dir lieber einen Keller mit Echo.", "Better find a cellar with an echo."], ["Ein Echo. Dann bin ich wenigstens zu zweit.", "An echo. Then at least there'd be two of me."], ["Keller vermietet: «ruhige Lage, leichtes Buh».", "Cellar to let: “quiet location, slight boo”."]),
        ["Alle tanzen, wenn ich «Buh» sage! Auf die Eins! Ein sehr lauter Mann nennt mich «MEGA». Ist das jetzt gruselig oder schön?", "Everybody dances when I say “Boo”! On the one! A very loud man calls me “MEGA”. Is that scary or nice?"],
      ),
      step(
        "dezibel",
        ["Bro. Die Stimme in der Box heisst GUNDULA. Wir haben geredet. LEISE! Ich! Soll ich sie auf die grosse Bühne holen?!", "Bro. The voice in the speaker is called GWENDOLYN. We talked. QUIETLY! Me! Should I bring her on the big stage?!"],
        c(1, ["Ja! Mit Nebel, Licht und Bettlaken!", "Yes! With fog, lights and a bed sheet!"], ["NEBEL! LICHT! BETTLAKEN! *weint im Takt*", "FOG! LIGHTS! BED SHEET! *cries on the beat*"]),
        c(0, ["Macht lieber ein kleines Wohnzimmerkonzert.", "Better play a small living room concert."], ["Wohnzimmer. Klein. Leise. *atmet tief* Ich… schaff das.", "Living room. Small. Quiet. *breathes deeply* I… can do this."]),
      ),
    ],
    endings: [
      t(["Die Box ist repariert. Es ist jetzt ganz still auf der Eins. Alle vermissen etwas und wissen nicht, was.", "The speaker is fixed. It's very quiet on the one now. Everybody misses something and doesn't know what."]),
      t(["«Gundula & Dezibel» spielen in kleinen Wohnzimmern. Die Vorhänge tanzen mit.", "“Gwendolyn & Decibel” play in small living rooms. The curtains dance along."]),
      t(["Ausverkaufte Halle, 9000 Leute rufen «BUH!», und Gundula weint vor Glück. Es war ihr grösster Erfolg. Niemand hatte Angst.", "Sold-out hall, 9000 people shout “BOO!”, and Gwendolyn cries with joy. It was her greatest success. Nobody was afraid."]),
    ],
  },
];
