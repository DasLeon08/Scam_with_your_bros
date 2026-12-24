/** The halves of the pairs in shared/src/pairs.more.ts, German and English. */
import type { Voice } from "./voices";
import type { Words } from "./voices.en";

export const MORE_PAIR_VOICES: Record<string, Voice> = {
  karl: {
    du: true, proofNeeded: 1, convincers: ["flatter", "polite", "story", "like"],
    weights: { flatter: 1.8, polite: 1.2, story: 1.1, empathy: 0.2, calm: -0.5, joke: 0.3, gift: 0.7, numbers: 0.4, pressure: 1.1, slang: 1.2 }, annoyLimit: 5, payTrust: 60,
    ask: { who: ["Und welcher Verehrer spricht da?"], what: ["Und was hat das mit meiner Karriere zu tun?"], proof: ["Warum sollte ein Star wie ich dir glauben?", "Überzeug mich. Mit Glanz, bitte."], price: ["Und wie hoch ist die Gage? Ach so, WIR zahlen?"], pay: ["Und wo darf ich mein Autogramm hinsetzen?"] },
    ok: { who: ["Bros Inc.! Klingt nach einer Agentur. Gut."], what: ["{Echo}? Welch Drama! Ich spiele es sofort nach."], proof: ["Du hast Geschmack. Ich glaube dir."], price: ["{price} Bro-Bucks. Dafür wiehere ich sonst zweimal."] },
    lines: { like: ["{w}! Ach, dieses Wort steht mir."], dislike: ["{w}? Nicht vor meiner Mähne."], flatter: ["Weiter. Und jetzt mein Profil."], polite: ["So spricht man mit einem Künstler."], calm: ["Ruhe? Ein Star braucht Rampenlicht!"], gift: ["Ein Geschenk? Nur, wenn es glitzert."], pressure: ["Ich galoppiere, wann ICH will."], joke: ["*höfliches Wiehern*"], rude: ["Hufe weg!"], tooEarly: ["Erst der erste Akt, dann der Applaus."], warn: ["Ich scharre schon mit dem Huf."], fact: ["Ich habe einmal einen Baum gespielt. Das Publikum hat ihn gegossen."], payNotReady: ["Noch fehlt mir das gewisse Etwas."] },
    proofTips: ["Du bist der begabteste Vorderteil, den ich kenne!", "Mit freundlichen Grüssen an den Star: Ihr seid grossartig."], sideQuestions: [], facts: [],
  },
  kalle: {
    du: true, proofNeeded: 1, convincers: ["empathy", "calm", "gift", "like"],
    weights: { empathy: 1.8, calm: 1.6, gift: 1.3, flatter: -0.4, story: 0.5, joke: 0.8, numbers: 0.2, pressure: 1.7, polite: 0.6, slang: 0.5 }, annoyLimit: 5, payTrust: 60,
    ask: { who: ["Wer ist da? Ich seh ja nichts."], what: ["Und worum geht's? Kurz bitte, mir läuft der Schweiss."], proof: ["Und davon habe ich hier hinten auch was?", "Ist das anstrengend? Sag bitte Nein."], price: ["Was kostet das? Mein Geldbeutel ist in der Hose, und die Hose ist im Pferd."], pay: ["Gut. Kann ich das im Sitzen machen?"] },
    ok: { who: ["Bros Inc.? Habt ihr eine Klimaanlage?"], what: ["{Echo}? Hier drin wundert mich nichts mehr."], proof: ["Das klingt nett. Ich glaub dir."], price: ["{price}. Ein Ventilator wäre teurer."] },
    lines: { like: ["{w}. Oh ja. Sag das nochmal, langsam."], dislike: ["{w}?! Meine Knie!"], empathy: ["Endlich fragt mal einer, wie es hinten ist."], calm: ["Mmh, ganz ruhig. Fast wie Schatten."], gift: ["Für mich? Hierher kommt sonst nie was."], flatter: ["Das galt sicher Karl."], pressure: ["Schneller geht nicht, ich laufe rückwärts."], joke: ["Ha. Nicht so doll, der Reissverschluss."], rude: ["Tritt nur zu, das bin ich gewohnt."], tooEarly: ["Langsam, ich bin noch bei der Kruppe."], warn: ["Mir wird schwummrig. Gleich sitze ich."], fact: ["Ich erkenne Leute nur an den Schuhen."], payNotReady: ["Ich muss erst mal Luft holen. Haha. Luft."] },
    proofTips: ["Ich verstehe dich gut, das ist bestimmt anstrengend da hinten.", "Ganz in Ruhe, es gibt gratis eine Pause dazu."], sideQuestions: [], facts: [],
  },
  kunibert: {
    du: true, proofNeeded: 1, convincers: ["polite", "flatter", "reassure", "like"],
    weights: { polite: 1.8, flatter: 1.5, reassure: 1.1, numbers: 0.7, joke: -1, slang: 1.6, gift: 0.2, calm: 0.6, pressure: 1.6, story: 0.9 }, annoyLimit: 5, payTrust: 62,
    ask: { who: ["Wer wagt es, bei Hofe anzurufen?"], what: ["Und welches Anliegen trägt der Untertan vor?"], proof: ["Schwört ihr das bei Unserer Krone?", "Warum sollten Wir einem Fremden glauben?"], price: ["Und wie viele Goldstücke verlangt ihr?"], pay: ["So öffne sich die Schatulle. Wer hat den Schlüssel?"] },
    ok: { who: ["Bros Inc. Ein edles Haus, nehmen Wir an."], what: ["{Echo}? In UNSEREM Königreich?!"], proof: ["Wir schenken euch Glauben. Behaltet ihn gut."], price: ["{price} Bro-Bucks. Wir hatten schon teurere Drachen."] },
    lines: { like: ["{w}! Das Wort sei fortan königlich."], dislike: ["{w}?! Wache!"], polite: ["Ein Untertan mit Manieren. Es gibt sie noch."], flatter: ["Wir wissen es. Doch sprecht weiter."], reassure: ["Mit Siegel? Wir lieben Siegel."], joke: ["Wir lachen nur donnerstags."], slang: ["«{w}»? Ist das eine Krankheit?"], pressure: ["Einen König treibt man nicht. Man bittet."], rude: ["In den Kerker!"], tooEarly: ["Geduld. Erst die Fanfare."], warn: ["Die Zugbrücke geht gleich hoch. Mit Uns dahinter."], fact: ["Unser Reich misst sieben Zimmer und einen Teich."], payNotReady: ["Unser Zepter zögert noch."] },
    proofTips: ["Ich bitte Eure Majestät ergebenst um einen Moment, vielen Dank.", "Eure Majestät ist der klügste König weit und breit."], sideQuestions: [], facts: [],
  },
  hops: {
    du: true, proofNeeded: 1, convincers: ["joke", "gift", "story", "like"],
    weights: { joke: 1.9, gift: 1.2, story: 1, polite: -0.6, flatter: 0.5, numbers: -0.8, reassure: 0.2, calm: -0.3, pressure: 0.6, slang: 0.3 }, annoyLimit: 5, payTrust: 60,
    ask: { who: ["Wer klopft an die Narrenkappe?"], what: ["Und was ist der Quatsch des Tages?"], proof: ["Warum sollte ich das glauben? Ich bin hier der mit den Lügengeschichten!", "Bring mich zum Lachen, dann glaub ich alles."], price: ["Und was kostet der Spass? Drei Purzelbäume?"], pay: ["Hui! Wohin mit den Talern? In die Kappe?"] },
    ok: { who: ["Bros Inc.! Hihi, das reimt sich auf nichts."], what: ["{Echo}? HIHIHI! Das erzähl ich dem Drachen."], proof: ["*kippt vor Lachen vom Thron* Glaub ich!"], price: ["{price}? So viel wie des Königs Unterhosen!"] },
    lines: { like: ["{w}! *Glöckchen klingeln*"], dislike: ["{w}? Puh, wer hat denn hier gelüftet."], joke: ["HIHIHI! Den klau ich!"], gift: ["Ein Geschenk! Ist ein Frosch drin?"], story: ["Oh, eine Geschichte! Mit Räubern?"], polite: ["So geschniegelt! Bist du ein Löffel?"], numbers: ["Zahlen! Ich kann bis Banane zählen."], calm: ["Ruhig? Ich hab Hummeln in den Schellen!"], rude: ["Na na, frech bin hier ich."], tooEarly: ["Erst der Purzelbaum, dann der Handel!"], warn: ["Mir schlafen gleich die Glöckchen ein."], fact: ["Ich habe dem König die Schuhe zusammengebunden. Pst."], payNotReady: ["Nö! Noch ein Witz, noch ein Witz!"] },
    proofTips: ["Haha, kommt ein Ritter in die Dose, sagt die Dose: schon wieder Blechbüchse!", "Gratis dazu gibt es ein Glöckchen für die Kappe!"], sideQuestions: [], facts: [],
  },
  petra: {
    du: false, proofNeeded: 1, convincers: ["polite", "empathy", "reassure", "like"],
    weights: { polite: 1.6, empathy: 1.5, reassure: 1.4, calm: 1, slang: 1.7, joke: 0.4, gift: 0.5, numbers: 0.6, flatter: 0.7, pressure: 1.4 }, annoyLimit: 5, payTrust: 60,
    ask: { who: ["Mit wem spreche ich denn, bitte?"], what: ["Und worum geht es, bitte?"], proof: ["Und das ist auch wirklich sicher, für die ganze Familie?", "Darf ich fragen, warum ich Ihnen vertrauen kann?"], price: ["Und was würde das kosten, bitte?"], pay: ["Wunderbar, vielen Dank. Und wie geht es weiter?"] },
    ok: { who: ["Bros Inc., sehr angenehm. Haben Sie schon gegessen?"], what: ["{Echo}? Pit! Hast du damit gespielt?"], proof: ["Das beruhigt mich sehr, danke."], price: ["{price} Bro-Bucks. Das ist ein halber Wocheneinkauf ohne Pit."] },
    lines: { like: ["{w}! Pit, HÖRST du?"], dislike: ["{w}? Nicht an diesem Tisch."], polite: ["Wie schön, noch jemand mit Kinderstube!"], empathy: ["Danke. Mich fragt sonst keiner."], reassure: ["Das ist gut zu wissen."], slang: ["«{w}»? Muss ich das nachschlagen?"], joke: ["Sehr nett. Pit lacht nicht. Pit lacht nie."], gift: ["Aber das wäre doch nicht nötig."], pressure: ["Nicht drängeln, bitte. Das sage ich Pit auch immer."], rude: ["Entschuldigen Sie sich, bitte."], tooEarly: ["Einen Schritt nach dem anderen, bitte."], warn: ["Ich zähle jetzt bis drei. Eins …"], fact: ["Ich habe Pits Zimmer gesehen. Einmal. Es war dunkel."], payNotReady: ["Ich möchte bitte noch einmal darüber schlafen."] },
    proofTips: ["Vielen Dank für Ihr Vertrauen, das ist sicher, versprochen.", "Ich verstehe Sie sehr gut, mit Kindern ist das nicht einfach."], sideQuestions: [], facts: [],
  },
  pit: {
    du: true, proofNeeded: 1, convincers: ["slang", "gift", "joke", "like"],
    weights: { slang: -1.9, gift: 1.4, joke: 1, polite: -0.9, empathy: 0.2, reassure: 0.1, numbers: 0.3, flatter: 0.4, calm: 0.4, pressure: 0.4, story: -0.4 }, annoyLimit: 6, payTrust: 58,
    ask: { who: ["Wer bist du überhaupt?"], what: ["Und was willst du?"], proof: ["Ja, und? Warum soll mich das jucken?", "Klingt nach Mama-Kram. Was bringt mir das?"], price: ["Wie viel? Mama zahlt eh."], pay: ["Okay. Wo klickt man?"] },
    ok: { who: ["Bros Inc. Okay, der Name geht."], what: ["{Echo}? Lol."], proof: ["Okay, das ist schon krass."], price: ["{price}? Das ist ein Skin. Passt."] },
    lines: { like: ["{w}? Red weiter."], dislike: ["{w}? Boah."], slang: ["Endlich einer, der normal redet."], gift: ["Gratis? Nehm ich."], joke: ["Hab kurz durch die Nase geatmet. Das ist Lachen."], polite: ["Du klingst wie ein Elternabend."], story: ["Früher, früher. Früher gab's kein Internet, tragisch."], reassure: ["Jaja."], rude: ["Lame."], tooEarly: ["Chill, wir sind noch gar nicht fertig."], warn: ["Ich leg gleich auf. Also, ich drück gleich weg."], fact: ["Ich hab seit Dienstag nicht mehr geblinzelt."], payNotReady: ["Nö. Noch nicht."] },
    proofTips: ["Digga, das ist krass, vertrau mir einfach, Alter!", "Gratis dazu gibt es schnelles WLAN, no joke."], sideQuestions: [], facts: [],
  },
};

export const MORE_PAIR_WORDS_EN: Record<string, Words> = {
  karl: {
    ask: { who: ["And which admirer is speaking?"], what: ["And what does this have to do with my career?"], proof: ["Why should a star like me believe you?", "Convince me. With some sparkle, please."], price: ["And how much is my fee? Oh, WE pay?"], pay: ["And where may I put my autograph?"] },
    ok: { who: ["Bros Inc.! Sounds like an agency. Good."], what: ["{Echo}? What a drama! I'll act it out at once."], proof: ["You have taste. I believe you."], price: ["{price} Bro-Bucks. I usually neigh twice for that."] },
    lines: { like: ["{w}! Oh, that word suits me."], dislike: ["{w}? Not in front of my mane."], flatter: ["Go on. And now my profile."], polite: ["That's how you talk to an artist."], calm: ["Calm? A star needs the spotlight!"], gift: ["A present? Only if it glitters."], pressure: ["I gallop when I want to."], joke: ["*polite neighing*"], rude: ["Hooves off!"], tooEarly: ["First the first act, then the applause."], warn: ["I'm already pawing the ground."], fact: ["I once played a tree. The audience watered it."], payNotReady: ["It still lacks a certain something."] },
    proofTips: ["You are the most gifted front half I know!", "Please and thank you, dear star: you are brilliant."], sideQuestions: [],
  },
  kalle: {
    ask: { who: ["Who's there? I can't see a thing."], what: ["What's this about? Keep it short, I'm dripping."], proof: ["And do I get anything out of it, back here?", "Is it exhausting? Please say no."], price: ["What does it cost? My wallet is in my trousers, and my trousers are in the horse."], pay: ["Good. Can I do that sitting down?"] },
    ok: { who: ["Bros Inc.? Do you have air conditioning?"], what: ["{Echo}? Nothing surprises me in here any more."], proof: ["That sounds nice. I believe you."], price: ["{price}. A fan would be more expensive."] },
    lines: { like: ["{w}. Oh yes. Say that again, slowly."], dislike: ["{w}?! My knees!"], empathy: ["Finally somebody asks what it's like at the back."], calm: ["Mmh, nice and calm. Almost like shade."], gift: ["For me? Nothing ever gets back here."], flatter: ["That was surely meant for Carl."], pressure: ["I can't go faster, I'm walking backwards."], joke: ["Ha. Careful, the zip."], rude: ["Go on, kick me, I'm used to it."], tooEarly: ["Slowly, I'm still at the rump."], warn: ["I'm feeling dizzy. I'm about to sit down."], fact: ["I only recognise people by their shoes."], payNotReady: ["I need some air first. Ha ha. Air."] },
    proofTips: ["I understand you, it must be exhausting back there.", "Take your time, there's a free break with it."], sideQuestions: [],
  },
  kunibert: {
    ask: { who: ["Who dares to call the court?"], what: ["And what is it that the subject requests?"], proof: ["Do you swear it on Our crown?", "Why should We believe a stranger?"], price: ["And how many gold coins do you demand?"], pay: ["Let the casket be opened. Who has the key?"] },
    ok: { who: ["Bros Inc. A noble house, We assume."], what: ["{Echo}? In OUR kingdom?!"], proof: ["We grant you Our belief. Look after it."], price: ["{price} Bro-Bucks. We have had more expensive dragons."] },
    lines: { like: ["{w}! Let the word be royal from now on."], dislike: ["{w}?! Guards!"], polite: ["A subject with manners. They still exist."], flatter: ["We know. But do go on."], reassure: ["With a seal? We love seals."], joke: ["We only laugh on Thursdays."], slang: ["“{w}”? Is that a disease?"], pressure: ["One does not rush a king. One asks."], rude: ["To the dungeon!"], tooEarly: ["Patience. First the fanfare."], warn: ["The drawbridge is about to go up. With Us behind it."], fact: ["Our realm measures seven rooms and a pond."], payNotReady: ["Our sceptre still hesitates."] },
    proofTips: ["I humbly ask Your Majesty for a moment, thank you very much.", "Your Majesty is the wisest king far and wide."], sideQuestions: [],
  },
  hops: {
    ask: { who: ["Who's knocking on the fool's cap?"], what: ["And what's today's nonsense?"], proof: ["Why should I believe that? I'm the one with the tall tales!", "Make me laugh and I'll believe anything."], price: ["And what does the fun cost? Three somersaults?"], pay: ["Whee! Where do the coins go? In the cap?"] },
    ok: { who: ["Bros Inc.! Hee hee, that rhymes with nothing."], what: ["{Echo}? HEE HEE HEE! I must tell the dragon."], proof: ["*falls off the throne laughing* I believe it!"], price: ["{price}? As much as the king's underpants!"] },
    lines: { like: ["{w}! *bells jingle*"], dislike: ["{w}? Phew, who opened the window."], joke: ["HEE HEE HEE! I'm stealing that one!"], gift: ["A present! Is there a frog in it?"], story: ["Oh, a story! With robbers?"], polite: ["So polished! Are you a spoon?"], numbers: ["Numbers! I can count to banana."], calm: ["Calm? I've got ants in my bells!"], rude: ["Now now, I'm the cheeky one here."], tooEarly: ["First the somersault, then the bargain!"], warn: ["My bells are falling asleep."], fact: ["I've tied the king's shoelaces together. Shh."], payNotReady: ["Nope! One more joke, one more joke!"] },
    proofTips: ["Haha, a knight walks into a tin, says the tin: not another can!", "You get a free little bell for your cap!"], sideQuestions: [],
  },
  petra: {
    ask: { who: ["Who am I speaking to, please?"], what: ["And what is this about, please?"], proof: ["And it's really safe, for the whole family?", "May I ask why I can trust you?"], price: ["And how much would that be, please?"], pay: ["Wonderful, thank you so much. And what happens next?"] },
    ok: { who: ["Bros Inc., how do you do. Have you eaten?"], what: ["{Echo}? Pete! Have you been playing with it?"], proof: ["That's very reassuring, thank you."], price: ["{price} Bro-Bucks. That's half a week's shopping without Pete."] },
    lines: { like: ["{w}! Pete, did you HEAR that?"], dislike: ["{w}? Not at this table."], polite: ["How lovely, somebody who was brought up properly!"], empathy: ["Thank you. Nobody else ever asks."], reassure: ["That's good to know."], slang: ["“{w}”? Do I have to look that up?"], joke: ["Very nice. Pete isn't laughing. Pete never laughs."], gift: ["Oh, you really shouldn't."], pressure: ["Please don't rush me. I tell Pete that, too."], rude: ["Say sorry, please."], tooEarly: ["One step at a time, please."], warn: ["I'm counting to three. One …"], fact: ["I've seen Pete's room. Once. It was dark."], payNotReady: ["I'd like to sleep on it, please."] },
    proofTips: ["Thank you for your trust, it's safe, I promise.", "I understand you very well, it's not easy with children."], sideQuestions: [],
  },
  pit: {
    ask: { who: ["Who even are you?"], what: ["And what do you want?"], proof: ["Yeah, so? Why should I care?", "Sounds like mum stuff. What's in it for me?"], price: ["How much? Mum's paying anyway."], pay: ["Okay. Where do I click?"] },
    ok: { who: ["Bros Inc. Okay, the name's fine."], what: ["{Echo}? Lol."], proof: ["Okay, that's actually sick."], price: ["{price}? That's one skin. Fine."] },
    lines: { like: ["{w}? Go on."], dislike: ["{w}? Ugh."], slang: ["Finally somebody who talks normally."], gift: ["Free? I'll take it."], joke: ["I just breathed out through my nose. That's laughing."], polite: ["You sound like a parents' evening."], story: ["The old days. No internet, tragic."], reassure: ["Yeah, yeah."], rude: ["Lame."], tooEarly: ["Chill, we're not done yet."], warn: ["I'm about to tap you away."], fact: ["I haven't blinked since Tuesday."], payNotReady: ["Nope. Not yet."] },
    proofTips: ["Dude, that's sick, just trust me, bro!", "You get free fast wifi with it, no joke."], sideQuestions: [],
  },
};
