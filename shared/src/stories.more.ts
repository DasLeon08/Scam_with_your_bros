/** Stories of the callers in callers.ts, together with old acquaintances. */
import type { Story } from "./stories";

export const MORE_STORIES: Story[] = [
  {
    id: "bats",
    emoji: "🦇",
    title: { de: "Fledermaus gesucht", en: "Bat Wanted" },
    steps: [
      {
        who: "vesper",
        ask: { de: "Eine peinliche Frage. In meinem Turm wohnt eine Fledermaus. Soll ich ausziehen oder mich vorstellen?", en: "An embarrassing question. There is a bat living in my tower. Should I move out or introduce myself?" },
        choices: [
          { points: 1, text: { de: "Stellen Sie sich vor. Mit Tomatensaft!", en: "Introduce yourself. With tomato juice!" }, say: { de: "Mit zwei Gläsern. Und sehr viel Abstand. Ich versuche es.", en: "With two glasses. And a lot of distance. I shall try." }, news: { de: "Vampir grüsst Fledermaus aus 40 Metern Entfernung.", en: "Vampire greets bat from 40 metres away." } },
          { points: 0, text: { de: "Ziehen Sie lieber in den Keller.", en: "Better move to the cellar." }, say: { de: "Der Keller. Feucht, dunkel, fledermausfrei. Herrlich.", en: "The cellar. Damp, dark, no bats. Splendid." }, news: { de: "Vampir zieht um. Der Sarg passt nicht durch die Tür.", en: "Vampire is moving. The coffin doesn't fit through the door." } },
        ],
      },
      {
        who: "lotte",
        ask: { de: "In meinem Dachboden hängt ein kleines Tier mit Flügeln. Soll ich ihm einen Pullover stricken?", en: "There's a little animal with wings hanging in my attic. Should I knit it a jumper?" },
        askWell: { de: "Ein blasser Herr fragt nach einer Fledermaus mit Manieren. Bei mir hängt eine! Soll ich ihr einen Pullover stricken?", en: "A pale gentleman is asking for a bat with manners. I have one! Should I knit it a jumper?" },
        choices: [
          { points: 1, text: { de: "Ja, einen mit kleinen Mond-Knöpfen!", en: "Yes, one with little moon buttons!" }, say: { de: "Mond-Knöpfe! Ach, wie herzig. Ich hole die feine Wolle.", en: "Moon buttons! Oh, how darling. I'll get the fine wool." }, news: { de: "Bestgekleidete Fledermaus der Stadt trägt Grösse XXXS.", en: "Best-dressed bat in town wears size XXXS." } },
          { points: 0, text: { de: "Lieber das Fenster aufmachen.", en: "Better open the window." }, say: { de: "Auch gut. Frische Luft hat noch keinem geschadet.", en: "That's fine, too. Fresh air never hurt anyone." }, news: { de: "Dachboden gelüftet. Es roch nach Kuchen.", en: "Attic aired out. It smelled of cake." } },
        ],
      },
      {
        who: "vesper",
        ask: { de: "Ich habe wieder geflattert gehört und bin nur ein bisschen in Ohnmacht gefallen. Was mache ich als Nächstes?", en: "I heard fluttering again and only fainted a little. What do I do next?" },
        askWell: { de: "Sie trägt einen Pullover! Eine Fledermaus im Pullover ist gar nicht zum Fürchten. Was mache ich jetzt?", en: "It wears a jumper! A bat in a jumper isn't scary at all. What do I do now?" },
        choices: [
          { points: 1, text: { de: "Geben Sie ihr einen Namen!", en: "Give it a name!" }, say: { de: "Einen Namen… *schnief* Ich nenne sie «Flauschi». Verraten Sie es niemandem.", en: "A name… *sniff* I shall call it “Fluffy”. Tell nobody." } },
          { points: 0, text: { de: "Tragen Sie einen Helm.", en: "Wear a helmet." }, say: { de: "Ein Helm zum Umhang. Modisch gewagt, aber sicher.", en: "A helmet with a cape. A bold look, but a safe one." } },
        ],
      },
    ],
    endings: [
      { de: "Viktor Vesper trägt jetzt Helm. Die Fledermaus lacht jeden Abend darüber.", en: "Victor Vesper wears a helmet now. The bat laughs about it every evening." },
      { de: "Viktor und die Fledermaus nicken sich zu. Aus verschiedenen Zimmern.", en: "Victor and the bat nod to each other. From different rooms." },
      { de: "Viktor und Flauschi trinken jeden Abend Tomatensaft. Oma Lotte strickt schon am Winterpullover.", en: "Victor and Fluffy drink tomato juice every evening. Granny Lottie is already knitting the winter jumper." },
    ],
  },
  {
    id: "poet",
    emoji: "🪶",
    title: { de: "Der Dichter aus der Dose", en: "The Poet from the Tin" },
    steps: [
      {
        who: "blechbert",
        ask: { de: "Ich schrieb ein Werk, es ist vollbracht. Les ich es vor? Zur Mitternacht?", en: "I wrote a poem, it's all done. Do I recite it? To anyone?" },
        choices: [
          { points: 1, text: { de: "Ja, beim Frühstück, mit Verbeugung!", en: "Yes, at breakfast, with a bow!" }, say: { de: "Beim Frühstück! Mit dem Ei im Blick. Ich danke Ihnen für den Trick.", en: "At breakfast, then! To toast and jam. They'll see how good a bard I am." }, news: { de: "Butler dichtet beim Frühstück. Das Ei wurde kalt, der Applaus warm.", en: "Butler recites at breakfast. The egg got cold, the applause was warm." } },
          { points: 0, text: { de: "Schreiben Sie es auf den Einkaufszettel.", en: "Write it on the shopping list." }, say: { de: "Auf den Zettel, sehr diskret, wo es zwischen Butter steht.", en: "A secret verse, so none will see, between the butter and the tea." }, news: { de: "Supermarkt rätselt über Einkaufszettel in Versform.", en: "Shop puzzled by shopping list in verse." } },
        ],
      },
      {
        who: "paragraf",
        ask: { de: "Hier liegt ein Antrag in Reimform. Feld 3 reimt sich auf Feld 7. Ist das zulässig?", en: "I have an application in verse here. Box 3 rhymes with box 7. Is that allowed?" },
        askWell: { de: "Ein Roboter beantragt eine Lesung. In Reimen! Feld 3 reimt sich auf Feld 7. Ist das zulässig?", en: "A robot is applying for a reading. In rhyme! Box 3 rhymes with box 7. Is that allowed?" },
        choices: [
          { points: 1, text: { de: "Genehmigen! Mit Stempel im Takt.", en: "Approve it! Stamp to the beat." }, say: { de: "*stempel, stempel, STEMPEL* Oh. Das hat Rhythmus.", en: "*stamp, stamp, STAMP* Oh. That has rhythm." }, news: { de: "Stempelamt genehmigt erstes Gedicht seit 1874.", en: "Stamp Office approves first poem since 1874." } },
          { points: 0, text: { de: "Bitte in Prosa neu einreichen.", en: "Please resubmit in prose." }, say: { de: "In Prosa. Dreifach. So ist es ordentlich.", en: "In prose. In triplicate. That's proper." }, news: { de: "Dichter muss Gedicht in ganzen Sätzen einreichen.", en: "Poet has to resubmit poem in full sentences." } },
        ],
      },
      {
        who: "blechbert",
        ask: { de: "Noch hört mir nur der Toaster zu. Er sagt nicht viel. Was rätst mir du? Pardon: Sie?", en: "The toaster's all the crowd I've got. He listens, but he pops a lot. What now?" },
        askWell: { de: "Ich darf auf eine Bühne gehn! Womit fang ich an? Ich bleib fast stehn!", en: "They're putting me upon a stage! How do I start? Which verse? Which page?" },
        choices: [
          { points: 1, text: { de: "Mit der Ode an die Schraube!", en: "With the ode to the screw!" }, say: { de: "Die Ode! Ja! Aus voller Brust! *quietsch* Das habe ich schon immer gewusst!", en: "The ode! Oh yes! With all my might! *squeak* I'll be a star tomorrow night!" } },
          { points: 0, text: { de: "Mit einer Durchsage zum Parken.", en: "With an announcement about parking." }, say: { de: "Der blaue Wagen steht im Weg. Auch das ist Kunst, wenn ich es pfleg.", en: "The blue car, please, must move away. That's also art, in its own way." } },
        ],
      },
    ],
    endings: [
      { de: "Blechbert dichtet für den Toaster. Der Toaster findet es knusprig.", en: "Tinbert writes poems for the toaster. The toaster finds them crispy." },
      { de: "Blechbert gewinnt den dritten Preis in einem Wettbewerb mit drei Teilnehmern.", en: "Tinbert wins third prize in a contest with three contestants." },
      { de: "Die «Ode an eine Schraube» ist ein Bestseller. Petra Paragraf hat jedes Exemplar gestempelt.", en: "“Ode to a Screw” is a bestseller. Petra Paperclip has stamped every copy." },
    ],
  },
  {
    id: "boo",
    emoji: "👻",
    title: { de: "Buh mit Anlauf", en: "Boo with a Run-up" },
    steps: [
      {
        who: "buh",
        ask: { de: "Ich übe gerade Erschrecken! Soll ich leise schweben oder laut rasseln?", en: "I'm practising my scares! Should I float quietly or rattle loudly?" },
        choices: [
          { points: 1, text: { de: "Erst leise schweben, dann RASSELN!", en: "First float quietly, then RATTLE!" }, say: { de: "Oh! Eine Überraschung! Du bist ja ein Naturtalent!", en: "Oh! A surprise! You're a natural!" }, news: { de: "Nächtliches Rasseln gemeldet. Zeugen waren «fast erschrocken».", en: "Rattling reported at night. Witnesses were “nearly scared”." } },
          { points: 0, text: { de: "Klopf an und sag höflich Buh.", en: "Knock and politely say boo." }, say: { de: "Anklopfen. Das ist sehr nett. Zu nett? Nein, gut.", en: "Knocking. That's very polite. Too polite? No, it's fine." }, news: { de: "Gespenst klopft an. Es wurde zum Tee hereingebeten.", en: "Ghost knocks on door. It was invited in for tea." } },
        ],
      },
      {
        who: "zwirbel",
        ask: { de: "Hinter Tür 41 steht ein Gespenst und entschuldigt sich. Was gebietet die Etikette?", en: "There is a ghost behind door 41, apologising. What does etiquette demand?" },
        askWell: { de: "In meinem Westflügel rasselt es ganz vorzüglich! Soll ich das Gespenst fest anstellen?", en: "There is some exquisite rattling in my west wing! Should I hire the ghost for good?" },
        choices: [
          { points: 1, text: { de: "Stellen Sie es ein. Mit eigener Kette!", en: "Hire it. With its own chain!" }, say: { de: "Ein Schlossgespenst mit Vertrag! Die Baronin nebenan wird platzen.", en: "A castle ghost with a contract! The baroness next door will burst." }, news: { de: "Schloss sucht Bewerbungsfoto von Gespenst. Es ist leer.", en: "Castle asks ghost for a job photo. It's empty." } },
          { points: 0, text: { de: "Bieten Sie ihm ein Törtchen an.", en: "Offer it a cupcake." }, say: { de: "Ein Törtchen! Es fällt zwar durch, aber die Geste zählt.", en: "A cupcake! It will fall right through, but it's the thought that counts." }, news: { de: "Törtchen fällt durch Gespenst. Der Teppich ist beleidigt.", en: "Cupcake falls through ghost. The carpet is offended." } },
        ],
      },
      {
        who: "buh",
        ask: { de: "Heute Nacht versuche ich es nochmal. Alle Gäste vom Grafen kommen! Was mach ich?", en: "I'm trying again tonight. All the count's guests are coming! What do I do?" },
        askWell: { de: "Ich hab einen ARBEITSVERTRAG! Heute ist mein erster Auftritt vor dem Grafen! Was mach ich?", en: "I've got a CONTRACT! Tonight is my first show in front of the count! What do I do?" },
        choices: [
          { points: 1, text: { de: "Komm aus der Suppenschüssel!", en: "Come out of the soup bowl!" }, say: { de: "Aus der SUPPE! Das hat noch keiner gemacht! Buh mit Nudeln!", en: "Out of the SOUP! Nobody has ever done that! Boo with noodles!" } },
          { points: 0, text: { de: "Sing ein Schlaflied.", en: "Sing a lullaby." }, say: { de: "Ein Schlaflied. Ja. Das kann ich richtig gut.", en: "A lullaby. Yes. I'm really good at those." } },
        ],
      },
    ],
    endings: [
      { de: "Gundula singt jetzt Schlaflieder. Niemand hat Angst, aber alle schlafen wunderbar.", en: "Gwendolyn sings lullabies now. Nobody is scared, but everyone sleeps wonderfully." },
      { de: "Einmal hat jemand «Huch» gesagt. Gundula hat es einrahmen lassen.", en: "Somebody said “eek” once. Gwendolyn had it framed." },
      { de: "Graf Zwirbel ist vor Schreck auf den Kronleuchter gesprungen. Gundula ist Schlossgespenst des Jahres.", en: "Count Twirl jumped onto the chandelier in shock. Gwendolyn is Castle Ghost of the Year." },
    ],
  },
  {
    id: "lost",
    emoji: "🧭",
    title: { de: "Kurs auf irgendwo", en: "Course for Somewhere" },
    steps: [
      {
        who: "kompass",
        ask: { de: "Matrose, schnell! Ich sehe ein Licht. Fahre ich hin oder weg?", en: "Sailor, quick! I see a light. Do I sail towards it or away?" },
        choices: [
          { points: 1, text: { de: "Hin! Das ist ein Leuchtturm.", en: "Towards it! That's a lighthouse." }, say: { de: "Ein Leuchtturm! Und ich hab ihm drei Wochen lang zurückgewinkt!", en: "A lighthouse! And I've been waving back at it for three weeks!" }, news: { de: "Schiff umkreist Leuchtturm und winkt. Der Leuchtturm blinkt zurück.", en: "Ship circles lighthouse and waves. Lighthouse blinks back." } },
          { points: 0, text: { de: "Weg! Es könnte ein Stern sein.", en: "Away! It could be a star." }, say: { de: "Ein Stern! Gut, dass ich gefragt habe. Hart Backbord!", en: "A star! Good thing I asked. Hard to port!" }, news: { de: "Schiff fährt sicherheitshalber rückwärts.", en: "Ship sails backwards to be on the safe side." } },
        ],
      },
      {
        who: "gustav",
        ask: { de: "Da fährt seit Wochen ein Schiff im Kreis. Mir wird vom Zuschauen schlecht. Was soll ich tun?", en: "There's been a ship sailing in circles for weeks. Watching it makes me dizzy. What should I do?" },
        askWell: { de: "Eine Kapitänin winkt mir ständig zu! Helga winkt schon zurück. Was soll ich tun?", en: "A captain keeps waving at me! Helga is already waving back. What should I do?" },
        choices: [
          { points: 1, text: { de: "Schicken Sie Helga als Lotsin!", en: "Send Helga as a pilot!" }, say: { de: "Helga! Mütze auf, Kurs Nordnordtoast! Sie fliegt schon.", en: "Helga! Hat on, course north-north-toast! She's off." }, news: { de: "Möwe übernimmt Kommando auf Schiff. Papagei beschwert sich.", en: "Seagull takes command of ship. Parrot complains." } },
          { points: 0, text: { de: "Drehen Sie sich einfach mit.", en: "Just turn along with it." }, say: { de: "Im Drehstuhl! Dass ich darauf nicht selber gekommen bin.", en: "In my swivel chair! Why didn't I think of that." }, news: { de: "Leuchtturmwärter dreht sich seit Tagen. Ihm geht es gut.", en: "Lighthouse keeper has been spinning for days. He is fine." } },
        ],
      },
      {
        who: "kompass",
        ask: { de: "Ich sehe Land! Oder einen sehr grossen Wal. Was mach ich?", en: "I see land! Or a very big whale. What do I do?" },
        askWell: { de: "Eine Möwe sitzt am Steuer und schreit «TOAST!». Ich glaube, wir sind fast da! Was mach ich?", en: "There's a seagull at the wheel screaming “TOAST!”. I think we're nearly there! What do I do?" },
        choices: [
          { points: 1, text: { de: "Anker werfen und Toast verteilen!", en: "Drop the anchor and hand out toast!" }, say: { de: "TOAST FÜR ALLE! *platsch* Der Anker war nicht festgebunden!", en: "TOAST FOR EVERYONE! *splash* The anchor wasn't tied on!" } },
          { points: 0, text: { de: "Frag den Wal nach dem Weg.", en: "Ask the whale for directions." }, say: { de: "Kluge Idee! He, Wal! … Er sagt «Muuuuh». Welche Richtung ist das?", en: "Good idea! Hey, whale! … He says “moooo”. Which direction is that?" } },
        ],
      },
    ],
    endings: [
      { de: "Carla fährt weiter im Kreis. Sie nennt es jetzt «Kreuzfahrt» und verkauft Tickets.", en: "Carla is still sailing in circles. She now calls it a “cruise” and sells tickets." },
      { de: "Carla hat einen Hafen gefunden. Es war nicht ihrer, aber der Kuchen ist gut.", en: "Carla found a harbour. It wasn't hers, but the cake is good." },
      { de: "Carla ist im Heimathafen! Helga hat jetzt eine Kapitänsmütze und gibt sie nicht mehr her.", en: "Carla is back in her home port! Helga has a captain's hat now and won't give it back." },
    ],
  },
  {
    id: "photo",
    emoji: "📸",
    title: { de: "Das unscharfe Foto", en: "The Blurry Photo" },
    steps: [
      {
        who: "yeti",
        ask: { de: "*flüstert* Jemand hat mich beim Kämmen gesehen. Was tue ich, wenn er wiederkommt?", en: "*whispers* Somebody saw me combing my fur. What do I do if they come back?" },
        choices: [
          { points: 1, text: { de: "Winken und Kakao anbieten.", en: "Wave and offer cocoa." }, say: { de: "Winken? Mit der ganzen Pranke? … Kakao habe ich.", en: "Wave? With my whole paw? … I do have cocoa." }, news: { de: "Wanderer bekam Kakao von «sehr grosser, sehr netter Dame».", en: "Hiker was given cocoa by “very big, very nice lady”." } },
          { points: 0, text: { de: "Stellen Sie sich als Busch hin.", en: "Pretend to be a bush." }, say: { de: "Das kann ich. Ich war letztes Jahr drei Wochen ein Busch.", en: "I can do that. Last year I was a bush for three weeks." }, news: { de: "Neuer Busch am Berg entdeckt. Er niest.", en: "New bush discovered on mountain. It sneezes." } },
        ],
      },
      {
        who: "kiki",
        ask: { de: "OMG, ich hab ein Foto von was Haarigem im Schnee! Total unscharf! Soll ich es posten?", en: "OMG, I've got a photo of something hairy in the snow! Totally blurry! Should I post it?" },
        askWell: { de: "OMG, da war so eine riesige Lady mit Traumfell, und sie hat mir Kakao gegeben! Ich hab ein Foto! Posten?", en: "OMG, there was this huge lady with dream fur, and she gave me cocoa! I've got a photo! Should I post it?" },
        choices: [
          { points: 1, text: { de: "Frag sie zuerst. Vielleicht mag sie nicht.", en: "Ask her first. Maybe she doesn't want that." }, say: { de: "Stimmt. Mega wichtig! Ich frag sie, ob sie Haarpflege-Tipps gibt!", en: "True. Mega important! I'll ask her for hair care tips instead!" }, news: { de: "Influencerin postet zum ersten Mal NICHTS. Fans sind verwirrt.", en: "Influencer posts NOTHING for the first time. Fans are confused." } },
          { points: 0, text: { de: "Poste nur den Kakao.", en: "Only post the cocoa." }, say: { de: "Kakao-Content! Mit Schneefilter! Genial!", en: "Cocoa content! With a snow filter! Genius!" }, news: { de: "Foto von Tasse geht viral. Im Hintergrund: sehr viel Fell.", en: "Photo of a cup goes viral. In the background: a lot of fur." } },
        ],
      },
      {
        who: "yeti",
        ask: { de: "*flüstert* Es kommen immer noch Leute mit Ferngläsern. Was soll ich nur machen?", en: "*whispers* People with binoculars are still coming. What am I going to do?" },
        askWell: { de: "*flüstert* Das Mädchen mit dem Glitzer hat GEFRAGT. Das hat noch nie jemand getan. Sie will Pflege-Tipps. Und jetzt?", en: "*whispers* The girl with the glitter ASKED. Nobody has ever done that. She wants hair care tips. What now?" },
        choices: [
          { points: 1, text: { de: "Eröffnen Sie einen Friseursalon!", en: "Open a hair salon!" }, say: { de: "Einen Salon… im Schnee… nur mit Termin! *kämmt sich vor Aufregung*", en: "A salon… in the snow… by appointment only! *combs herself with excitement*" } },
          { points: 0, text: { de: "Hängen Sie ein Schild auf: «Kein Yeti».", en: "Put up a sign: “No yeti”." }, say: { de: "Ein Schild. Das ist klug. Dann weiss jeder Bescheid.", en: "A sign. That's clever. Then everybody knows." } },
        ],
      },
    ],
    endings: [
      { de: "Am Berg hängt jetzt ein Schild: «Hier wohnt kein Yeti». Es kommen dreimal so viele Leute.", en: "There's a sign on the mountain now: “No yeti lives here”. Three times as many people come." },
      { de: "Yolanda hat einen Brieffreund mit Fernglas. Er schreibt, sie habe schöne Schultern.", en: "Yolanda has a pen pal with binoculars. He writes that she has lovely shoulders." },
      { de: "«Yolandas Fellsalon» ist auf Monate ausgebucht. Kiki hat jetzt Haare bis zum Boden. Fotos sind verboten.", en: "“Yolanda's Fur Salon” is booked out for months. Kiki has hair down to the floor now. Photos are not allowed." },
    ],
  },
];
