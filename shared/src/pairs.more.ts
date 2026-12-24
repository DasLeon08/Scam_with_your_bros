/** Three more pairs on one line (see pairs.ts): a horse costume, a king with his jester, and a mother with a teenager. */
import type { Lang } from "./lang";
import type { PairWords } from "./pairs";

export const HORSE: Record<Lang, PairWords> = {
  de: {
    name: "Karl und Kalle Galopp",
    tagline: "Ein Pferdekostüm, zwei Personen · Karl ist vorne",
    traits: ["🐴 Karl ist vorne, und eitel", "🥾 Kalle ist hinten, und schwitzt", "🥕 Streiten um die Karotte"],
    intel: {
      reissverschluss: { label: "Der «Reissverschluss» klemmt seit dem Sommerfest. Sie wohnen jetzt darin.", keywords: ["reissverschluss"] },
      polo: { label: "Sie haben aus Versehen ein echtes «Pferderennen» gewonnen.", keywords: ["pferderennen"] },
    },
    halves: [
      {
        id: "karl", name: "Karl", startTrust: 38,
        likes: ["bühne", "applaus", "elegant", "auftritt", "berühmt", "kostüm", "zuckerwürfel"], dislikes: ["hinten", "esel", "stall", "pause", "sitzen"],
        lines: {
          greet: ["*wieher* Guten Tag! Sie sprechen mit dem vorderen Teil eines sehr begabten Pferdes."],
          up: ["Bravo! Das hat Klasse!"], down: ["Das ist unter meiner Mähne."], neutral: ["Sprechen Sie in die linke Nüster, bitte."],
          pay: ["Abgemacht, und Verbeugung!"], hangup: ["So redet man nicht mit einem Star! Kalle, wir galoppieren ab! *klipp-klapp-klick*"], timeout: ["Unser Auftritt! Der Vorhang geht auf!"],
        },
        bicker: ["Kalle, hör auf zu jammern, du trittst mir auf den Huf!", "Ein Star hat keine Pause, Kalle!", "Hinten ist man eben hinten!", "Nicht am Schweif ziehen!"],
        almost: ["Ich bin überzeugt. Aber mein hinterer Teil hat sich gerade hingesetzt.", "Ja! Vorne ja! Hinten höre ich nur Schnaufen."],
      },
      {
        id: "kalle", name: "Kalle", startTrust: 40,
        likes: ["pause", "luft", "füsse", "sitzen", "kühl", "feierabend", "wasser"], dislikes: ["galopp", "applaus", "tanzen", "zugabe", "auftritt"],
        lines: {
          greet: ["Und Kalle. Hinten. Es ist dunkel hier. Ist bei Ihnen Fenster offen?"],
          up: ["Oh, das tut gut. Fast wie Frischluft."], down: ["Mir wird ganz warm. Noch wärmer."], neutral: ["Ich sehe nur Karls Hose."],
          pay: ["Ja, ja, ja. Dürfen wir uns setzen?"], hangup: ["Ich kann nicht mehr stehen. Karl, ich setze mich. *plumps* *klick*"], timeout: ["Meine Beine sind eingeschlafen. Beide. Also die hinteren."],
        },
        bicker: ["Karl, DU stehst ja auch vorne, wo Luft ist!", "Immer geht es um deine Mähne!", "Können wir einmal rückwärts laufen? Dann bin ICH vorne.", "Ich habe seit März keine Aussicht."],
        almost: ["Von mir aus gern. Aber Karl poliert sich gerade die Zähne.", "Hinten sagt Ja. Vorne ist noch beleidigt."],
      },
    ],
    tips: ["Ihr seid grossartig auf der Bühne, und danach macht ihr ganz in Ruhe eine Pause!", "Ich verstehe, das ist anstrengend, aber ihr seid das eleganteste Pferd, das ich kenne!", "Gratis dazu gibt es Zuckerwürfel für vorne und kühles Wasser für hinten!"],
    pay: ["Karl: «Abgemacht!» Kalle: «Endlich.» Das ganze Pferd nickt. Hinten etwas später."],
    timeout: ["*wieher* Kalle ist umgefallen. Wir rufen wieder an, wenn das Pferd steht."],
  },
  en: {
    name: "Carl and Cole Gallop",
    tagline: "One horse costume, two people · Carl is the front",
    traits: ["🐴 Carl is the front, and vain", "🥾 Cole is the back, and sweating", "🥕 Fighting over the carrot"],
    intel: {
      reissverschluss: { label: "The “zip” has been stuck since the summer party. They live in there now.", keywords: ["zip"] },
      polo: { label: "They once won a real “horse race” by accident.", keywords: ["horse race"] },
    },
    halves: [
      {
        id: "karl", name: "Carl", startTrust: 38,
        likes: ["stage", "applause", "elegant", "show", "famous", "costume", "sugar cube"], dislikes: ["behind", "donkey", "stable", "break", "sit"],
        lines: {
          greet: ["*neigh* Good day! You are speaking to the front part of a very gifted horse."],
          up: ["Bravo! That has class!"], down: ["That is beneath my mane."], neutral: ["Please speak into the left nostril."],
          pay: ["Agreed, and take a bow!"], hangup: ["That's no way to speak to a star! Cole, we're galloping off! *clip-clop-click*"], timeout: ["That's our cue! The curtain is going up!"],
        },
        bicker: ["Cole, stop moaning, you're standing on my hoof!", "A star doesn't take breaks, Cole!", "The back is the back!", "Don't pull the tail!"],
        almost: ["I'm convinced. But my back half has just sat down.", "Yes! The front says yes! From the back I only hear panting."],
      },
      {
        id: "kalle", name: "Cole", startTrust: 40,
        likes: ["break", "air", "feet", "sit", "cool", "closing time", "water"], dislikes: ["gallop", "applause", "dancing", "encore", "show"],
        lines: {
          greet: ["And Cole. At the back. It's dark in here. Is there a window open where you are?"],
          up: ["Oh, that's nice. Almost like fresh air."], down: ["I'm getting warm. Even warmer."], neutral: ["All I can see is Carl's trousers."],
          pay: ["Yes, yes, yes. May we sit down?"], hangup: ["I can't stand any longer. Carl, I'm sitting down. *thud* *click*"], timeout: ["My legs have gone to sleep. Both of them. The back ones, that is."],
        },
        bicker: ["Carl, YOU are at the front, where the air is!", "It's always about your mane!", "Can we walk backwards for once? Then I'D be the front.", "I haven't had a view since March."],
        almost: ["Fine by me. But Carl is polishing his teeth.", "The back says yes. The front is still offended."],
      },
    ],
    tips: ["You are great on stage, and afterwards you can take a nice calm break!", "I understand, it's exhausting, but you are the most elegant horse I know!", "You get free sugar cubes for the front and cool water for the back!"],
    pay: ["Carl: “Agreed!” Cole: “Finally.” The whole horse nods. The back a little later."],
    timeout: ["*neigh* Cole has fallen over. We'll call back when the horse is standing."],
  },
};

export const CROWN: Record<Lang, PairWords> = {
  de: {
    name: "Kunibert und Hops von Hochburg",
    tagline: "König und Hofnarr · teilen sich ein Telefon und eine Krone",
    traits: ["👑 Kunibert will Respekt", "🃏 Hops will Quatsch", "🏰 Die Zugbrücke klemmt"],
    intel: {
      krone: { label: "Die Krone ist aus «Schokoladenpapier». Nur Hops weiss es.", keywords: ["schokoladenpapier"] },
      schach: { label: "Der König verliert jeden Abend beim «Eierlaufen» durch den Thronsaal.", keywords: ["eierlaufen"] },
    },
    halves: [
      {
        id: "kunibert", name: "Kunibert", startTrust: 34,
        likes: ["majestät", "krone", "thron", "ehre", "gold", "ergebenst", "adel"], dislikes: ["kumpel", "rabatt", "billig", "quatsch", "pupskissen"],
        lines: {
          greet: ["*Fanfare* Wir, König Kunibert, haben beschlossen, dieses Gespräch zu führen. Knie nieder. Man hört das."],
          up: ["Wohl gesprochen, Untertan."], down: ["Wir sind nicht erfreut. Wir alle."], neutral: ["Wir lauschen. Hops, nimm den Finger aus dem Hörer."],
          pay: ["So sei es! Man bringe die Schatulle!"], hangup: ["In den Kerker mit dir! Wache! … Wir haben gar keine Wache. *klick*"], timeout: ["Das Bankett beginnt. Wir haben gesprochen."],
        },
        bicker: ["Hops, das ist eines Königs unwürdig!", "Hör auf, Purzelbäume auf Unserem Thron zu schlagen!", "Wir haben dich NICHT gefragt, Narr!", "Leg sofort Unsere Krone hin!"],
        almost: ["Wir wären geneigt. Doch der Narr macht Uns gerade Hasenohren.", "Unser Ja hast du. Nun bring den Narren dazu, einmal stillzustehen."],
      },
      {
        id: "hops", name: "Hops", startTrust: 44,
        likes: ["witz", "glöckchen", "streich", "purzelbaum", "lachen", "jonglieren", "pupskissen"], dislikes: ["ernst", "protokoll", "vorschrift", "benehmen", "stillsitzen"],
        lines: {
          greet: ["*bimmel* Und ich bin Hops! Der König sitzt übrigens auf meinem Pupskissen. Psst!"],
          up: ["Hihihi! *Purzelbaum*"], down: ["Gähn. Da lacht ja nicht mal die Ritterrüstung."], neutral: ["*jongliert mit drei Eiern* Platsch. Zwei Eiern."],
          pay: ["Juhu! Her mit dem Unsinn!"], hangup: ["Zu ernst! Ich hüpfe davon! *bimmel* *klick*"], timeout: ["Der Drache will gefüttert werden. Mit Kuchen. Tschüssi!"],
        },
        bicker: ["Majestät, Euer Bart hängt in der Suppe!", "Immer nur Krone, Krone, Krone!", "Wer hat ihn denn zum König gemacht? Ach ja, seine Mama.", "Ich verneige mich. *pruuust*"],
        almost: ["Ich bin dabei! Der König guckt noch, als hätte er eine Zitrone verschluckt.", "Ja, ja, ja! Majestät? Nickt doch mal, sonst fällt nie die Krone runter!"],
      },
    ],
    tips: ["Eure Majestät ist der klügste König im Land, und Haha, der Narr kennt den besten Witz dazu!", "Ich danke Eurer Majestät ergebenst, und für Hops gibt es gratis ein Glöckchen!", "Majestät, das ist eine grosse Ehre. Kommt ein Toaster zum König, sagt der Narr: Heiss hier!"],
    pay: ["Kunibert: «So sei es!» Hops: «Juhu!» Zum ersten Mal lachen beide über dasselbe. Es ist die Quittung."],
    timeout: ["Die Zugbrücke geht runter. Endlich! Wir müssen los, bevor sie wieder klemmt."],
  },
  en: {
    name: "Cuthbert and Hops of Highcastle",
    tagline: "King and jester · share one phone and one crown",
    traits: ["👑 Cuthbert wants respect", "🃏 Hops wants nonsense", "🏰 The drawbridge is stuck"],
    intel: {
      krone: { label: "The crown is made of “chocolate wrappers”. Only Hops knows.", keywords: ["chocolate wrapper"] },
      schach: { label: "The king loses the “egg-and-spoon race” through the throne room every evening.", keywords: ["egg-and-spoon", "egg and spoon"] },
    },
    halves: [
      {
        id: "kunibert", name: "Cuthbert", startTrust: 34,
        likes: ["majesty", "crown", "throne", "honour", "gold", "humbly", "noble"], dislikes: ["mate", "discount", "cheap", "nonsense", "whoopee"],
        lines: {
          greet: ["*fanfare* We, King Cuthbert, have decided to hold this conversation. Kneel. We can hear it."],
          up: ["Well spoken, subject."], down: ["We are not amused. None of us."], neutral: ["We are listening. Hops, take your finger out of the receiver."],
          pay: ["So be it! Bring forth the casket!"], hangup: ["Off to the dungeon with you! Guards! … We have no guards. *click*"], timeout: ["The banquet begins. We have spoken."],
        },
        bicker: ["Hops, that is unworthy of a king!", "Stop turning somersaults on Our throne!", "We did NOT ask you, fool!", "Put down Our crown at once!"],
        almost: ["We would be inclined. But the jester is giving Us rabbit ears.", "You have Our yes. Now make the jester stand still for once."],
      },
      {
        id: "hops", name: "Hops", startTrust: 44,
        likes: ["joke", "bells", "prank", "somersault", "laugh", "juggle", "whoopee"], dislikes: ["serious", "protocol", "rules", "behave", "sit still"],
        lines: {
          greet: ["*jingle* And I'm Hops! The king is sitting on my whoopee cushion, by the way. Shh!"],
          up: ["Hee hee hee! *somersault*"], down: ["Yawn. Not even the suit of armour is laughing."], neutral: ["*juggles three eggs* Splat. Two eggs."],
          pay: ["Hooray! Bring on the nonsense!"], hangup: ["Too serious! I'm hopping off! *jingle* *click*"], timeout: ["The dragon wants feeding. With cake. Toodle-oo!"],
        },
        bicker: ["Majesty, your beard is in the soup!", "It's always crown, crown, crown!", "Who made him king anyway? Oh yes, his mum.", "I bow before you. *pfffft*"],
        almost: ["I'm in! The king still looks as if he had swallowed a lemon.", "Yes, yes, yes! Majesty? Do nod, or the crown will never fall off!"],
      },
    ],
    tips: ["Your Majesty is the wisest king in the land, and haha, the jester knows the best joke about it!", "I thank Your Majesty humbly, and for Hops there is a free set of bells!", "Majesty, it's a great honour. A toaster walks up to the king and the jester says: hot in here!"],
    pay: ["Cuthbert: “So be it!” Hops: “Hooray!” For the first time they both laugh at the same thing. It's the receipt."],
    timeout: ["The drawbridge is going down. At last! We must go before it gets stuck again."],
  },
};

export const FAMILY: Record<Lang, PairWords> = {
  de: {
    name: "Petra und Pit Pusemuckel",
    tagline: "Mutter und Teenager · teilen sich das WLAN",
    traits: ["👩 Petra mag Manieren", "🎧 Pit mag gar nichts. Ausser WLAN", "🚪 Die Tür knallt"],
    intel: {
      passwort: { label: "Pit nennt seinen Hamster heimlich «Schnuffelprinz».", keywords: ["schnuffelprinz"] },
      band: { label: "Petra war früher Sängerin der Band «Wilde Waschlappen».", keywords: ["waschlappen"] },
    },
    halves: [
      {
        id: "petra", name: "Petra", startTrust: 40,
        likes: ["bitte", "danke", "gemüse", "jacke", "gesund", "aufräumen", "hausaufgaben"], dislikes: ["digga", "alter", "krass", "zocken", "energydrink"],
        lines: {
          greet: ["Pusemuckel, guten Tag! Pit, nimm die Kopfhörer ab, wir haben Besuch am Telefon!"],
          up: ["Sehr anständig! Hörst du das, Pit?"], down: ["Also bitte, solche Ausdrücke."], neutral: ["Moment, ich rühre kurz den Brokkoli um."],
          pay: ["Sehr gern, vielen Dank!"], hangup: ["So nicht, nicht vor dem Kind! *klick*"], timeout: ["Das Essen wird kalt. PIT! ESSEN!"],
        },
        bicker: ["Pit, so redet man nicht mit Leuten!", "Zieh dir bitte eine Jacke an, du telefonierst!", "Von wem hast du das bloss? Von deinem Vater.", "Dreimal habe ich dich gebeten. DREIMAL."],
        almost: ["Ich finde das sehr nett. Pit rollt noch mit den Augen, bis sie hinten rauskommen.", "Von mir aus gern. Jetzt müssen Sie nur noch zu Pit durchdringen. Viel Glück, ich versuche es seit 2010."],
      },
      {
        id: "pit", name: "Pit", startTrust: 36,
        likes: ["wlan", "akku", "pizza", "gratis", "chillen", "zocken", "krass"], dislikes: ["gemüse", "jacke", "aufräumen", "hausaufgaben", "termin"],
        lines: {
          greet: ["Hä? Wer ruft denn heute noch AN? Schreib doch einfach."],
          up: ["Okay. Nicht komplett peinlich."], down: ["Peinlich. Ich sterbe."], neutral: ["Mhm. *tippt etwas anderes*"],
          pay: ["Ja, passt."], hangup: ["Boah, nee. *Tür knallt* *klick*"], timeout: ["Akku bei zwei Prozent. Ciao."],
        },
        bicker: ["Mama, du bist SO peinlich!", "Niemand sagt mehr «anständig», Mama!", "Kannst du bitte aus meinem Telefonat rausgehen?", "Mama! Der Typ HÖRT dich!"],
        almost: ["Bin dabei. Mama fragt sicher gleich, ob Sie genug Gemüse essen.", "Von mir aus, Mann. Mama ist das Endlevel."],
      },
    ],
    tips: ["Vielen Dank, dass Sie zuhören! Und krass, Pit, es gibt gratis Pizza dazu!", "Ich verstehe Sie sehr gut, Frau Pusemuckel. Und Alter, das WLAN wird doppelt so schnell!", "Bitte sehr, ganz ohne Stress: gesund für die Mama, zum Chillen für den Sohn!"],
    pay: ["Petra: «Sehr gern!» Pit: «Ja, passt.» Petra weint ein bisschen. Er hat «Ja» gesagt."],
    timeout: ["Das WLAN ist weg! *zwei Schreie gleichzeitig* *klick*"],
  },
  en: {
    name: "Petra and Pete Puddle",
    tagline: "Mother and teenager · share the wifi",
    traits: ["👩 Petra likes manners", "🎧 Pete likes nothing. Except wifi", "🚪 The door slams"],
    intel: {
      passwort: { label: "Pete secretly calls his hamster “Prince Snuffles”.", keywords: ["snuffles"] },
      band: { label: "Petra used to sing in a band called “The Wild Flannels”.", keywords: ["flannels"] },
    },
    halves: [
      {
        id: "petra", name: "Petra", startTrust: 40,
        likes: ["please", "thank", "vegetable", "jacket", "healthy", "tidy", "homework"], dislikes: ["dude", "bro", "sick", "gaming", "energy drink"],
        lines: {
          greet: ["Puddle, good afternoon! Pete, take off those headphones, we have somebody on the phone!"],
          up: ["Very polite! Did you hear that, Pete?"], down: ["Language, please."], neutral: ["One moment, I'm just stirring the broccoli."],
          pay: ["With pleasure, thank you so much!"], hangup: ["Not like that, not in front of the child! *click*"], timeout: ["Dinner is getting cold. PETE! DINNER!"],
        },
        bicker: ["Pete, that's no way to talk to people!", "Do put a jacket on, you're on the phone!", "Where do you get that from? Your father.", "I've asked you three times. THREE."],
        almost: ["I think that's very kind. Pete is still rolling his eyes, all the way round.", "Fine by me. Now you only have to get through to Pete. Good luck, I've been trying since 2010."],
      },
      {
        id: "pit", name: "Pete", startTrust: 36,
        likes: ["wifi", "battery", "pizza", "free", "chill", "gaming", "sick"], dislikes: ["vegetable", "jacket", "tidy", "homework", "appointment"],
        lines: {
          greet: ["Huh? Who still CALLS people? Just text."],
          up: ["Okay. Not totally embarrassing."], down: ["So embarrassing. I'm dying."], neutral: ["Mhm. *types something else*"],
          pay: ["Yeah, fine."], hangup: ["Ugh, no. *door slams* *click*"], timeout: ["Battery at two percent. Bye."],
        },
        bicker: ["Mum, you are SO embarrassing!", "Nobody says “polite” any more, Mum!", "Can you please leave my phone call?", "Mum! They can HEAR you!"],
        almost: ["I'm in. Mum's about to ask whether you eat enough vegetables.", "Whatever, sure. Mum is the final boss."],
      },
    ],
    tips: ["Thank you so much for listening! And dude, there's free pizza with it!", "I understand you very well, Mrs Puddle. And bro, the wifi will be twice as fast!", "There you are, no stress at all: healthy for Mum, and a chance to chill for Pete!"],
    pay: ["Petra: “With pleasure!” Pete: “Yeah, fine.” Petra sheds a tear. He said yes."],
    timeout: ["The wifi is down! *two screams at once* *click*"],
  },
};
