/**
 * Stories that go on for days: callers ask for advice, and what the team answers has consequences.
 * Every story has three steps (at most one per day); the credits tell how it ended.
 */
import type { Lang } from "./lang";
import { MEET_STORIES } from "./stories.meet";
import { MORE_STORIES } from "./stories.more";

type Text = Record<Lang, string>;

export interface Choice {
  text: Text;
  /** What the caller says to that. */
  say: Text;
  /** In the office paper the next morning. */
  news?: Text;
  /** 1 moves the story towards the big ending. */
  points: 0 | 1;
}
export interface Step {
  /** Who asks. */
  who: string;
  /** The question; another one if things went well so far. */
  ask: Text;
  askWell?: Text;
  choices: [Choice, Choice];
}
export interface Story {
  id: string;
  emoji: string;
  title: Text;
  steps: [Step, Step, Step];
  /** For 0, 1–2 and 3 points. */
  endings: [Text, Text, Text];
}

export const STORIES: Story[] = [
  {
    id: "love",
    emoji: "💞",
    title: { de: "Möwe sucht Löffel", en: "Seagull Seeks Spoon" },
    steps: [
      {
        who: "gustav",
        ask: { de: "Sagen Sie, unter uns: Beim Bäcker war eine Dame, die hat dem Brötchen zugezwinkert. Soll ich sie ansprechen?", en: "Tell me, between you and me: there was a lady at the bakery who winked at a bread roll. Should I talk to her?" },
        choices: [
          { points: 1, text: { de: "Unbedingt! Bringen Sie ihr einen Toast mit.", en: "Absolutely! Bring her some toast." }, say: { de: "Einen Toast! Sie haben recht. Ich gehe meinen Bart bügeln.", en: "Toast! You're right. I'll go and iron my beard." }, news: { de: "Leuchtturmwärter mit gebügeltem Bart beim Bäcker gesichtet.", en: "Lighthouse keeper with ironed beard spotted at the bakery." } },
          { points: 0, text: { de: "Lieber nicht, sonst wird Helga eifersüchtig.", en: "Better not, Helga would get jealous." }, say: { de: "Stimmt. Die hackt ja schon, wenn ich den Wetterbericht höre.", en: "True. She already pecks me when I listen to the weather report." }, news: { de: "Möwe bewacht Bäckerei. Niemand weiss, warum.", en: "Seagull guards bakery. Nobody knows why." } },
        ],
      },
      {
        who: "lotte",
        ask: { de: "Ach, sagen Sie: Ich habe immer zwei Stück Kuchen übrig. Soll ich den Herrn mit dem Bart mal einladen?", en: "Oh, tell me: I always have two slices of cake left. Should I invite the gentleman with the beard?" },
        askWell: { de: "Stellen Sie sich vor, ein Herr mit gebügeltem Bart hat mir einen Toast geschenkt! Soll ich ihn zum Kuchen einladen?", en: "Imagine, a gentleman with an ironed beard gave me a slice of toast! Should I invite him for cake?" },
        choices: [
          { points: 1, text: { de: "Ja! Und backen Sie etwas mit Fisch, für die Möwe.", en: "Yes! And bake something with fish, for the seagull." }, say: { de: "Fischkuchen! Das wollte ich schon immer probieren. Danke, mein Schatz.", en: "Fish cake with icing! I've always wanted to try that. Thank you, dearie." }, news: { de: "Geruch von Fischkuchen legt die halbe Stadt lahm.", en: "Smell of iced fish cake brings half the town to a standstill." } },
          { points: 0, text: { de: "Essen Sie lieber beide Stücke selbst.", en: "Better eat both slices yourself." }, say: { de: "Auch wieder wahr. Kuchen widerspricht nie.", en: "Good point. Cake never argues." }, news: { de: "Backweltmeisterin schläft nach 14 Stück Kuchen zufrieden ein.", en: "Baking champion falls asleep happily after 14 slices of cake." } },
        ],
      },
      {
        who: "gustav",
        ask: { de: "Die Dame mit dem Löffel hat mir gewinkt. Oder einer Wespe. Ich will sie etwas Grosses fragen. Aber wo?", en: "The lady with the spoon waved at me. Or at a wasp. I want to ask her something big. But where?" },
        askWell: { de: "Wir waren jetzt dreimal Kuchen essen, die Lotte und ich. Ich will sie etwas Grosses fragen. Aber wo?", en: "Lottie and I have been out for cake three times. I want to ask her something big. But where?" },
        choices: [
          { points: 1, text: { de: "Oben auf dem Leuchtturm, bei Sonnenuntergang!", en: "On top of the lighthouse, at sunset!" }, say: { de: "Auf dem Leuchtturm… *schnief* Das ist nur die Seeluft.", en: "On the lighthouse… *sniff* It's just the sea air." } },
          { points: 0, text: { de: "Per Postkarte, das ist sicherer.", en: "By postcard, that's safer." }, say: { de: "Eine Postkarte. Mit einem Anker drauf. Das ist solide.", en: "A postcard. With an anchor on it. Very solid." } },
        ],
      },
    ],
    endings: [
      { de: "Gustav und Lotte grüssen sich beim Bäcker sehr höflich. Helga ist zufrieden.", en: "Gustav and Lottie greet each other very politely at the bakery. Helga is pleased." },
      { de: "Gustav und Lotte spielen jeden Sonntag Karten. Er verliert, sie backt.", en: "Gustav and Lottie play cards every Sunday. He loses, she bakes." },
      { de: "Gustav und Lotte haben auf dem Leuchtturm geheiratet. Helga trug die Ringe und hat nur einen verschluckt.", en: "Gustav and Lottie got married on the lighthouse. Helga carried the rings and only swallowed one." },
    ],
  },
  {
    id: "fame",
    emoji: "🌵",
    title: { de: "Drei Follower und ein Kaktus", en: "Three Followers and a Cactus" },
    steps: [
      {
        who: "kiki",
        ask: { de: "Omg, wichtige Frage! Nächstes Video: Mein Kaktus Prickelpit tanzt, oder ich erkläre Staubsauger?", en: "Omg, important question! Next video: my cactus Pricklepit dances, or I explain vacuum cleaners?" },
        choices: [
          { points: 1, text: { de: "Der Kaktus muss tanzen!", en: "The cactus has to dance!" }, say: { de: "JA! Ich kaufe ihm sofort Tanzschuhe! #stachelstar", en: "YES! I'm buying him dancing shoes right now! #pricklystar" }, news: { de: "Tanzender Kaktus sorgt für Aufsehen. Schuhgrösse unbekannt.", en: "Dancing cactus causes a stir. Shoe size unknown." } },
          { points: 0, text: { de: "Erklär Staubsauger, aber mit Glitzer.", en: "Explain vacuum cleaners, but with glitter." }, say: { de: "Glitzer-Staubsauger! Moment, der saugt den Glitzer ja weg…", en: "Glitter vacuums! Wait, it's sucking up the glitter…" }, news: { de: "Influencerin sucht Glitzer. Er ist im Staubsauger.", en: "Influencer is looking for her glitter. It's in the vacuum cleaner." } },
        ],
      },
      {
        who: "kiki",
        ask: { de: "Mein Video hat 4 Likes, und einer davon ist vom Kaktus. Er will jetzt auch berühmt werden! Was mach ich?", en: "My video has 4 likes, and one of them is from the cactus. Now he wants to be famous too! What do I do?" },
        askWell: { de: "Prickelpit hat 90 000 Fans! Und ich immer noch 3! Was mach ich jetzt?!", en: "Pricklepit has 90,000 fans! And I still have 3! What do I do now?!" },
        choices: [
          { points: 1, text: { de: "Macht ein Duett, ihr zwei seid ein Team!", en: "Do a duet, you two are a team!" }, say: { de: "Omg, ein Duett! Ich singe, er piekst! Das wird RIESIG!", en: "Omg, a duet! I sing, he pricks! It's going to be HUGE!" }, news: { de: "Duett von Mensch und Kaktus: Kritiker sprechen von «stacheligem Pop».", en: "Duet of human and cactus: critics call it “prickly pop”." } },
          { points: 0, text: { de: "Stell den Kaktus in den Schrank.", en: "Put the cactus in the wardrobe." }, say: { de: "Okay… aber er guckt so. Kakteen können SO gucken.", en: "Okay… but he's giving me that look. Cacti can give SUCH looks." }, news: { de: "Klopfgeräusche aus einem Kleiderschrank. Nachbarn ratlos.", en: "Knocking noises from a wardrobe. Neighbours puzzled." } },
        ],
      },
      {
        who: "kiki",
        ask: { de: "Wir dürfen in eine Talkshow! Okay, nur weil jemand abgesagt hat. Was ziehen wir an?", en: "We're going on a talk show! Okay, only because somebody cancelled. What do we wear?" },
        askWell: { de: "Prickelpit und ich sind für den Goldenen Daumen nominiert! Was ziehen wir an?!", en: "Pricklepit and I are nominated for the Golden Thumb! What do we wear?!" },
        choices: [
          { points: 1, text: { de: "Partnerlook: ihr beide ganz in Grün!", en: "Matching outfits: both of you all in green!" }, say: { de: "Partnerlook mit Stacheln! Ich heule! #couplegoals", en: "Matching outfits with spikes! I'm crying! #couplegoals" } },
          { points: 0, text: { de: "Du gehst, der Kaktus bleibt daheim.", en: "You go, the cactus stays at home." }, say: { de: "Er hat nichts gesagt. Aber er hat gestochen.", en: "He didn't say anything. But he did sting." } },
        ],
      },
    ],
    endings: [
      { de: "Kiki hat jetzt 4 Follower. Der neue ist der Kaktus.", en: "Kiki now has 4 followers. The new one is the cactus." },
      { de: "Prickelpit ist ein Star. Kiki ist seine Managerin und bekommt zehn Prozent vom Dünger.", en: "Pricklepit is a star. Kiki is his manager and gets ten percent of the fertiliser." },
      { de: "Kiki und Prickelpit haben den Goldenen Daumen gewonnen. In der Rede dankten sie einem Callcenter.", en: "Kiki and Pricklepit won the Golden Thumb. In their speech they thanked a call center." },
    ],
  },
  {
    id: "snail",
    emoji: "🐌",
    title: { de: "Blitz trainiert", en: "Lightning in Training" },
    steps: [
      {
        who: "wilma",
        ask: { de: "Haha, kurze Frage! Meine Schnecke Blitz kommt nicht vom Fleck. Soll ich sie zu diesem Fitness-Coach Ronny schicken?", en: "Haha, quick question! My snail Lightning isn't getting anywhere. Should I send her to that fitness coach Ronny?" },
        choices: [
          { points: 1, text: { de: "Ja, die beiden passen perfekt zusammen!", en: "Yes, those two are a perfect match!" }, say: { de: "Hihi, abgemacht! Ich bringe sie gleich hin. Also bis Donnerstag.", en: "Heehee, deal! I'll take her there right away. So, by Thursday." }, news: { de: "Schnecke im Fitnessstudio angemeldet. Sie ist noch unterwegs.", en: "Snail signs up at gym. She is still on her way." } },
          { points: 0, text: { de: "Nein, eine Schnecke braucht Ruhe.", en: "No, a snail needs rest." }, say: { de: "Haha, noch MEHR Ruhe? Na gut, sie schläft schon.", en: "Haha, even MORE rest? All right, she's already asleep." }, news: { de: "Rennschnecke seit gestern im Halbschlaf. Die andere Hälfte auch.", en: "Racing snail half asleep since yesterday. The other half, too." } },
        ],
      },
      {
        who: "ronny",
        ask: { de: "Bro, die Schneckenfrau sagt, Blitz braucht Ruhe. Aber ich will helfen! Was mach ich mit einer Schnecke?", en: "Bro, the snail lady says Lightning needs rest. But I want to help! What do I do with a snail?" },
        askWell: { de: "Bro, ich trainiere jetzt eine Schnecke! Aber sie macht keine Liegestütze. Was mach ich mit ihr?", en: "Bro, I'm training a snail now! But she won't do push-ups. What do I do with her?" },
        choices: [
          { points: 1, text: { de: "Trainier in ihrem Tempo, Bro.", en: "Train at her pace, bro." }, say: { de: "In ihrem Tempo… Bro. Das ist das Tiefste, was je einer zu mir gesagt hat.", en: "At her pace… Bro. That's the deepest thing anyone has ever told me." }, news: { de: "Fitness-Coach entdeckt die Langsamkeit. Dauer der Übung: ein Tag.", en: "Fitness coach discovers slowness. Length of the exercise: one day." } },
          { points: 0, text: { de: "Misch ihr einen Eiweiss-Shake.", en: "Mix her a protein shake." }, say: { de: "Check! Schoko oder Salat? Ich mach Salat-Schoko.", en: "Check! Chocolate or lettuce? I'll do lettuce-chocolate." }, news: { de: "Salat-Schoko-Shake ausverkauft. An eine einzige Schnecke.", en: "Lettuce-chocolate shake sold out. To a single snail." } },
        ],
      },
      {
        who: "wilma",
        ask: { de: "Morgen ist das grosse Rennen, und Blitz schläft noch! Haha, Hilfe! Was rufe ich ihr zu?", en: "The big race is tomorrow, and Lightning is still asleep! Haha, help! What do I shout to her?" },
        askWell: { de: "Morgen ist das grosse Rennen, und Blitz hat jetzt MUSKELN! Haha! Was rufe ich ihr zu?", en: "The big race is tomorrow, and Lightning has MUSCLES now! Haha! What do I shout to her?" },
        choices: [
          { points: 1, text: { de: "«Du schaffst das, ganz in deinem Tempo!»", en: "“You can do it, at your own pace!”" }, say: { de: "Oh, das ist schön! Ich sticke es auf ihr Häuschen.", en: "Oh, that's lovely! I'll embroider it on her shell." } },
          { points: 0, text: { de: "«SCHNELLER!», und zwar durchs Megafon.", en: "“FASTER!”, and through a megaphone." }, say: { de: "HAHA! Das Megafon ist grösser als die Schnecke!", en: "HAHA! The megaphone is bigger than the snail!" } },
        ],
      },
    ],
    endings: [
      { de: "Blitz wurde Letzte. Genau genommen läuft das Rennen noch.", en: "Lightning came last. Strictly speaking, the race is still on." },
      { de: "Blitz wurde Zweite. Ronny weint seither bei jedem Schneckenhaus.", en: "Lightning came second. Ronny has been crying at every snail shell since." },
      { de: "Blitz hat gewonnen, nach nur neun Stunden! Wilma und Ronny führen jetzt ein Fitnessstudio für Schnecken.", en: "Lightning won, after only nine hours! Wilma and Ronny now run a gym for snails." },
    ],
  },
  {
    id: "techno",
    emoji: "🔘",
    title: { de: "Knopf-Techno", en: "Button Techno" },
    steps: [
      {
        who: "balduin",
        ask: { de: "Eine fachliche Frage: Meine 4711 Knöpfe klappern mit exakt 128 Schlägen pro Minute. Ist das Wissenschaft oder Musik?", en: "An expert question: my 4711 buttons rattle at exactly 128 beats per minute. Is that science or music?" },
        choices: [
          { points: 1, text: { de: "Musik! Schicken Sie das einem DJ.", en: "Music! Send it to a DJ." }, say: { de: "Einem… «Di-Dschäi»? Faszinierend. Ich notiere mir das Fremdwort.", en: "To a… “dee-jay”? Fascinating. I shall write that term down." }, news: { de: "Professor verschickt Klappergeräusche. Empfänger tanzt.", en: "Professor sends out rattling noises. Recipient dances." } },
          { points: 0, text: { de: "Wissenschaft! Schreiben Sie einen Aufsatz.", en: "Science! Write a paper about it." }, say: { de: "Korrekt. Achtzig Seiten dürften für die Einleitung genügen.", en: "Correct. Eighty pages should do for the introduction." }, news: { de: "Aufsatz über Klappern erschienen: 80 Seiten Einleitung.", en: "Paper on rattling published: 80 pages of introduction." } },
        ],
      },
      {
        who: "dezibel",
        ask: { de: "YO! Ein Professor hat mir 80 Seiten übers KLAPPERN geschickt! Was mach ich damit?!", en: "YO! A professor sent me 80 pages about RATTLING! What do I do with them?!" },
        askWell: { de: "YO! Ein Professor hat mir KNOPFGERÄUSCHE geschickt! DIESER BASS! Was mach ich damit?!", en: "YO! A professor sent me BUTTON NOISES! THAT BASS! What do I do with them?!" },
        choices: [
          { points: 1, text: { de: "Mach einen Remix draus!", en: "Make a remix out of it!" }, say: { de: "KNOPF! TECHNO! Ich hab GÄNSEHAUT! UND DIE GANS AUCH!", en: "BUTTON! TECHNO! I've got GOOSEBUMPS! AND SO HAS THE GOOSE!" }, news: { de: "Neuer Musikstil gesichtet: Er klappert.", en: "New style of music discovered: it rattles." } },
          { points: 0, text: { de: "Lies es beim nächsten Konzert laut vor.", en: "Read it out at your next concert." }, say: { de: "Ich hab's versucht! ALLE sind EINGESCHLAFEN! REKORD!", en: "I tried! EVERYONE fell ASLEEP! NEW RECORD!" }, news: { de: "Konzertbesucher schlafen ein. DJ spricht von einem Erfolg.", en: "Concert crowd falls asleep. DJ calls it a success." } },
        ],
      },
      {
        who: "balduin",
        ask: { de: "Ein sehr lauter Herr hat mich auf seine Bühne eingeladen. Was nehme ich präzise mit?", en: "A very loud gentleman has invited me onto his stage. What precisely should I bring?" },
        askWell: { de: "Unser Lied «Perlmutt» ist auf Platz eins. Ich soll auf die Bühne! Was nehme ich präzise mit?", en: "Our song “Mother-of-Pearl” is number one. I'm supposed to go on stage! What precisely should I bring?" },
        choices: [
          { points: 1, text: { de: "Alle 4711 Knöpfe!", en: "All 4711 buttons!" }, say: { de: "Alle. Selbstverständlich alle. Ich zähle sie sicherheitshalber zweimal.", en: "All of them. Naturally. I shall count them twice, just in case." } },
          { points: 0, text: { de: "Ohrstöpsel und einen Stuhl.", en: "Earplugs and a chair." }, say: { de: "Eine überaus vernünftige Ausrüstung.", en: "Most sensible equipment." } },
        ],
      },
    ],
    endings: [
      { de: "Der Professor hat 900 Seiten über Lärm geschrieben. DJ Dezibel stellt seine Boxen darauf.", en: "The professor wrote 900 pages about noise. DJ Decibel puts his speakers on them." },
      { de: "«Knopf-Techno» läuft jetzt in drei Fahrstühlen. Rauf und runter.", en: "“Button Techno” is now playing in three lifts. Up and down." },
      { de: "Der Professor und DJ Dezibel füllen Stadien. Balduin zählt jeden Zuschauer. Zweimal.", en: "The professor and DJ Decibel fill stadiums. Baldwin counts everyone in the crowd. Twice." },
    ],
  },
  {
    id: "castle",
    emoji: "🏰",
    title: { de: "87 quietschende Türen", en: "87 Squeaking Doors" },
    steps: [
      {
        who: "zwirbel",
        ask: { de: "Ein Rat, wenn Sie erlauben: Meine 87 Türen quietschen, und das Stempelamt verlangt einen Antrag. Ölen oder beantragen?", en: "A word of advice, if I may: my 87 doors squeak, and the Stamp Office demands an application. Oil them or apply?" },
        choices: [
          { points: 1, text: { de: "Beantragen! Das Quietschen ist Kulturgut.", en: "Apply! That squeaking is cultural heritage." }, say: { de: "Kulturgut! Endlich spricht es jemand aus. Man reiche mir die Feder!", en: "Cultural heritage! Finally someone says it. Hand me my quill!" }, news: { de: "Graf meldet 87 Türen an. In dreifacher Ausführung.", en: "Count registers 87 doors. In triplicate." } },
          { points: 0, text: { de: "Ölen! Alle 87!", en: "Oil them! All 87!" }, say: { de: "Man bringe das gute Olivenöl. Und einen sehr langen Pinsel.", en: "Bring me the good olive oil. And a very long brush." }, news: { de: "Schloss riecht nach Salat. 87 Türen geölt.", en: "Castle smells of salad. 87 doors oiled." } },
        ],
      },
      {
        who: "paragraf",
        ask: { de: "Vertraulich: Ein Graf hat 87 Türen ohne Antrag geölt. Unerhört! Wie gehe ich mit ihm vor?", en: "Confidentially: a count oiled 87 doors without an application. Outrageous! How do I proceed?" },
        askWell: { de: "Vertraulich: Ein Graf hat das Quietschen von 87 Türen beantragt. Dreifach! Makellos! Wie gehe ich mit ihm vor?", en: "Confidentially: a count has applied for the squeaking of 87 doors. In triplicate! Flawless! How do I proceed?" },
        choices: [
          { points: 1, text: { de: "Besuchen Sie ihn und hören Sie sich jede Tür an.", en: "Visit him and listen to every single door." }, say: { de: "Eine Ortsbegehung. Mit Klemmbrett. *räusper* Rein dienstlich.", en: "An inspection on site. With a clipboard. *ahem* Strictly official." }, news: { de: "Beamtin seit neun Stunden im Schloss. Sie ist bei Tür 12.", en: "Official has been in the castle for nine hours. She is at door 12." } },
          { points: 0, text: { de: "Schicken Sie ihm 87 Formulare.", en: "Send him 87 forms." }, say: { de: "Siebenundachtzig Formulare! Sie sprechen meine Sprache.", en: "Eighty-seven forms! You speak my language." }, news: { de: "Postbote mit 87 Formularen am Schlosstor gesehen. Er weint.", en: "Postman spotted at castle gate with 87 forms. He is crying." } },
        ],
      },
      {
        who: "zwirbel",
        ask: { de: "Frau Paragraf steht vor Tür 12 und stempelt. Was biete ich ihr an?", en: "Ms Paperclip is standing at door 12, stamping. What shall I offer her?" },
        askWell: { de: "Frau Paragraf sagt, Tür 12 klinge wie eine Oper! Was biete ich ihr an?", en: "Ms Paperclip says door 12 sounds like an opera! What shall I offer her?" },
        choices: [
          { points: 1, text: { de: "Einen Tanz im Rittersaal!", en: "A dance in the great hall!" }, say: { de: "Einen Tanz! *zwirbelt den Bart* Tür 12 spielt auf.", en: "A dance! *twirls his moustache* Door 12 shall play for us." } },
          { points: 0, text: { de: "Eine Quittung.", en: "A receipt." }, say: { de: "Eine Quittung. Nüchtern, aber elegant.", en: "A receipt. Sober, yet elegant." } },
        ],
      },
    ],
    endings: [
      { de: "Das Schloss ist jetzt völlig still. Graf Zwirbel erschrickt vor seinen eigenen Schritten.", en: "The castle is completely silent now. Count Twirl is startled by his own footsteps." },
      { de: "Alle 87 Türen haben jetzt einen Stempel. Tür 12 hat zwei.", en: "All 87 doors now have a stamp. Door 12 has two." },
      { de: "Jeden Samstag spielt das Quietsch-Orchester im Schloss. Petra Paragraf dirigiert, mit dem Stempel.", en: "Every Saturday the Squeak Orchestra plays at the castle. Petra Paperclip conducts, with her stamp." },
    ],
  },
  ...MORE_STORIES,
  ...MEET_STORIES,
];

export const storyById = (id: string) => STORIES.find((s) => s.id === id);
/** Which of the three endings: 0 small, 1 medium, 2 big. */
export const endingOf = (points: number) => (points >= 3 ? 2 : points >= 1 ? 1 : 0);
