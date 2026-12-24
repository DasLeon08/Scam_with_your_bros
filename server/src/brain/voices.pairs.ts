/** The two halves of the double calls in shared/src/pairs.ts, German and English. */
import type { Voice } from "./voices";
import type { Words } from "./voices.en";
import { MORE_PAIR_VOICES, MORE_PAIR_WORDS_EN } from "./voices.pairs.more";

export const PAIR_VOICES: Record<string, Voice> = {
  ...MORE_PAIR_VOICES,
  hilde: {
    du: false, proofNeeded: 1, convincers: ["numbers", "reassure", "polite", "like"],
    weights: { numbers: 1.6, reassure: 1.5, polite: 1.3, calm: 0.8, joke: -1.4, gift: -0.4, pressure: 1.2, flatter: 0.3, slang: 1.4 }, annoyLimit: 5, payTrust: 60,
    ask: { who: ["Mit wem spreche ich, bitte? Vor- und Nachname."], what: ["Und worum geht es? Der Reihe nach."], proof: ["Haben Sie dafür einen Beleg?", "Und das ist amtlich?"], price: ["Was kostet das? Ich hole die Haushaltskasse."], pay: ["Gut. Und die Quittung?"] },
    ok: { who: ["Aha. Notiert."], what: ["{Echo}? Horst, hast DU das angefasst?"], proof: ["Das ist ein Argument. Mit Zahlen. Schön."], price: ["{price} Bro-Bucks. Das trage ich ins Haushaltsbuch ein."] },
    lines: {
      like: ["{w}! Endlich sagt das mal jemand."], dislike: ["{w}? Nicht in meinem Haus."], pressure: ["Hetzen lasse ich mich nicht, junger Mensch."], joke: ["Das ist ein ernstes Telefonat."], numbers: ["Zahlen! Weiter so."],
      gift: ["Geschenkt ist nur der Tod."], flatter: ["Schmeicheln können Sie sich sparen."], reassure: ["Das will ich schriftlich."], polite: ["Manieren! Horst, hör zu, so geht das."], rude: ["Unverschämt!"], data: ["Persönliche Angaben mache ich nicht."],
      tooEarly: ["Moment. Punkt für Punkt."], warn: ["Mein Finger liegt schon auf der Gabel."], story: ["Früher hätte es das nicht gegeben."], fact: ["Ich führe seit 1979 ein Haushaltsbuch. Lückenlos."], payNotReady: ["Nein. Das überzeugt mich noch nicht."],
    },
    proofTips: ["Das ist offiziell geprüft, mit Garantie und Quittung.", "Laut Studie sind exakt 87 Prozent aller {things} betroffen."], sideQuestions: [], facts: [],
  },
  horst: {
    du: false, proofNeeded: 1, convincers: ["joke", "gift", "like", "flatter"],
    weights: { joke: 1.8, gift: 1.7, flatter: 1.1, numbers: -0.9, polite: 0.2, reassure: 0.4, calm: -0.5, pressure: 0.3, slang: -0.4 }, annoyLimit: 5, payTrust: 60,
    ask: { who: ["Und wer sind Sie, Sie Spassvogel?"], what: ["Was gibt's? Kurz bitte, gleich ist Halbzeit."], proof: ["Überzeugen Sie mich! Mit einem Witz vielleicht?", "Und was hab ICH davon?"], price: ["Und was kostet der Spass?"], pay: ["Topp! Und jetzt?"] },
    ok: { who: ["Bros Inc.! Klingt nach Kumpels."], what: ["{Echo}? Hahaha! Hilde, hast du das gehört?"], proof: ["Hahaha, okay, Sie haben mich!"], price: ["{price}? Das ist weniger als eine Grillparty."] },
    lines: {
      like: ["{w}! Jetzt reden wir!"], dislike: ["{w}? Uff."], joke: ["Hahaha! Den erzähl ich beim Stammtisch."], numbers: ["Zahlen? Da schlaf ich ein."], gift: ["Gratis? Ich nehm zwei!"], flatter: ["Hören Sie auf. Nein, weiter!"], calm: ["Schneller, der Ball rollt!"],
      pressure: ["Jaja, immer mit der Ruhe."], rude: ["He! Frech darf hier nur ich sein."], data: ["Das sag ich nicht. Hilde hat's verboten."], tooEarly: ["Langsam, ich bin noch beim Lachen."], warn: ["Gleich schalt ich auf Durchzug."], fact: ["Ich bin Weltmeister im Dösen."], payNotReady: ["Nö. Noch ein Witz, dann vielleicht."],
    },
    proofTips: ["Haha, und wissen Sie was? Ihr {things}-Problem ist der beste Witz des Tages!", "Sie bekommen gratis ein Geschenk dazu!"], sideQuestions: [], facts: [],
  },
  funk: {
    du: true, proofNeeded: 2, convincers: ["empathy", "calm", "reassure", "like"],
    weights: { empathy: 1.6, calm: 1.6, reassure: 1.6, flatter: 0.8, pressure: 1.8, joke: 0.4, gift: 0.7, numbers: 0.3 }, annoyLimit: 5, payTrust: 68,
    ask: { who: ["Wer bist du? Du bist doch kein Ritter, oder?"], what: ["Und was ist passiert? Bitte leise."], proof: ["Und das ist wirklich nicht gefährlich?", "Bist du sicher? Ganz, ganz sicher?"], price: ["Was kostet das? Wir haben nur einen kleinen Schatz."], pay: ["Und wie macht man das? Mit Krallen ist Tippen schwer."] },
    ok: { who: ["Bros Inc.? Das klingt nett."], what: ["{Echo}? Oh nein, die Armen!"], proof: ["Okay. Ich glaube dir."], price: ["{price}? Das schaffen wir."] },
    lines: {
      like: ["{w}? Das mag ich."], dislike: ["{w}?! Ich mach die Augen zu."], pressure: ["Nicht drängeln, sonst niese ich!"], calm: ["Danke. Das ist schön ruhig."], empathy: ["Du verstehst mich. Flamm nie."], reassure: ["Versprochen? Pfoten-Ehrenwort?"],
      joke: ["Hihi. Hicks."], rude: ["Das war gemein."], data: ["Das sag ich nicht, das ist geheim. Auch vor Rittern."], tooEarly: ["Warte, so schnell geht das nicht."], warn: ["Ich kriege gleich Schluckauf. Mit Feuer."], fact: ["Ich bin der linke Kopf. Der nettere."], payNotReady: ["Ich trau mich noch nicht."],
    },
    proofTips: ["Keine Sorge, ich verspreche euch, das ist ganz sanft.", "Ich verstehe euch, wir machen das in aller Ruhe."], sideQuestions: [], facts: [],
  },
  flamm: {
    du: true, proofNeeded: 2, convincers: ["flatter", "gift", "like", "pressure"],
    weights: { flatter: 1.6, gift: 1.4, pressure: -1.4, calm: -1.3, empathy: -0.6, reassure: 0.2, joke: 0.8, slang: -0.5, numbers: 0.4 }, annoyLimit: 5, payTrust: 68, loud: true,
    ask: { who: ["WER WAGT ES?"], what: ["Was willst du? RED SCHON!"], proof: ["Warum sollte ich dir glauben, Winzling?", "Beweis es! Und mach's EPISCH!"], price: ["Wie viel Gold?"], pay: ["JA! Wo unterschreib ich? Ich hab nur Krallen!"] },
    ok: { who: ["Bros Inc.! Klingt nach Kriegern! GUT!"], what: ["{Echo}?! UNERHÖRT!"], proof: ["HA! Überzeugt!"], price: ["{price}? Pah! Kleingeld!"] },
    lines: {
      like: ["{w}! JA! Mehr davon!"], dislike: ["{w}?! Weichei-Wort!"], pressure: ["Endlich mal TEMPO!"], calm: ["RUHE? Ich zeig dir Ruhe!"], empathy: ["Gefühle! Bah!"], flatter: ["Natürlich bin ich das! Sag's nochmal!"], gift: ["Beute! GUT!"],
      joke: ["HARR HARR!"], rude: ["Du hast Mut. Oder einen Todeswunsch."], data: ["Das geht dich nichts an, Mensch!"], tooEarly: ["Erst reden, dann Gold!"], warn: ["Ich hole gerade tief Luft. SEHR tief."], fact: ["Ich bin der RECHTE Kopf. Der bessere."], payNotReady: ["NEIN! Noch nicht gut genug!"],
    },
    proofTips: ["Nur der stärkste Drache bekommt dieses Angebot, schnell!", "Du bist so mächtig, dafür gibt es gratis einen Schatz!"], sideQuestions: [], facts: [],
  },
};

export const PAIR_WORDS_EN: Record<string, Words> = {
  ...MORE_PAIR_WORDS_EN,
  hilde: {
    ask: { who: ["Who am I speaking to, please? First and last name."], what: ["And what is it about? One thing at a time."], proof: ["Do you have proof of that?", "And that's official?"], price: ["What does it cost? I'll get the housekeeping money."], pay: ["Good. And the receipt?"] },
    ok: { who: ["I see. Noted."], what: ["{Echo}? Horace, did YOU touch it?"], proof: ["That's an argument. With numbers. Lovely."], price: ["{price} Bro-Bucks. I'm putting that in the housekeeping book."] },
    lines: {
      like: ["{w}! Finally somebody says it."], dislike: ["{w}? Not in my house."], pressure: ["I won't be rushed, young person."], joke: ["This is a serious phone call."], numbers: ["Numbers! Go on."],
      gift: ["Nothing in life is free."], flatter: ["You can save the flattery."], reassure: ["I want that in writing."], polite: ["Manners! Listen, Horace, that's how it's done."], rude: ["How dare you!"], data: ["I do not give out personal details."],
      tooEarly: ["One moment. Point by point."], warn: ["My finger is already on the hook."], story: ["We didn't have that in my day."], fact: ["I've kept a housekeeping book since 1979. Without a gap."], payNotReady: ["No. That doesn't convince me yet."],
    },
    proofTips: ["It's officially tested, with a guarantee and a receipt.", "According to a study, exactly 87 percent of all {things} are affected."], sideQuestions: [],
  },
  horst: {
    ask: { who: ["And who are you, you joker?"], what: ["What's up? Make it short, it's almost half-time."], proof: ["Convince me! With a joke, maybe?", "And what's in it for ME?"], price: ["And how much is the fun?"], pay: ["Great! And now?"] },
    ok: { who: ["Bros Inc.! Sounds like mates."], what: ["{Echo}? Hahaha! Hilda, did you hear that?"], proof: ["Hahaha, okay, you've got me!"], price: ["{price}? That's less than a barbecue."] },
    lines: {
      like: ["{w}! Now we're talking!"], dislike: ["{w}? Ugh."], joke: ["Hahaha! I'll tell that one at the pub."], numbers: ["Numbers? They send me to sleep."], gift: ["Free? I'll take two!"], flatter: ["Stop it. No, go on!"], calm: ["Faster, the match is on!"],
      pressure: ["Yes, yes, keep your hair on."], rude: ["Hey! I'm the cheeky one here."], data: ["I'm not saying. Hilda told me not to."], tooEarly: ["Slow down, I'm still laughing."], warn: ["In a minute I'll stop listening."], fact: ["I'm the world champion in dozing."], payNotReady: ["Nope. One more joke, then maybe."],
    },
    proofTips: ["Haha, and you know what? Your {things} problem is the best joke of the day!", "You get a free present on top!"], sideQuestions: [],
  },
  funk: {
    ask: { who: ["Who are you? You're not a knight, are you?"], what: ["And what happened? Quietly, please."], proof: ["And that's really not dangerous?", "Are you sure? Really, really sure?"], price: ["What does it cost? We only have a small treasure."], pay: ["And how does that work? Typing is hard with claws."] },
    ok: { who: ["Bros Inc.? That sounds nice."], what: ["{Echo}? Oh no, poor things!"], proof: ["Okay. I believe you."], price: ["{price}? We can manage that."] },
    lines: {
      like: ["{w}? I like that."], dislike: ["{w}?! I'm closing my eyes."], pressure: ["Don't push or I'll sneeze!"], calm: ["Thank you. That's nice and quiet."], empathy: ["You understand me. Flame never does."], reassure: ["Promise? Paw on your heart?"],
      joke: ["Heehee. Hic."], rude: ["That was mean."], data: ["I'm not telling, it's a secret. From knights, too."], tooEarly: ["Wait, not so fast."], warn: ["I'm about to get the hiccups. With fire."], fact: ["I'm the left head. The nicer one."], payNotReady: ["I don't dare yet."],
    },
    proofTips: ["Don't worry, I promise you it's very gentle.", "I understand you, we'll do this nice and calmly."], sideQuestions: [],
  },
  flamm: {
    ask: { who: ["WHO DARES?"], what: ["What do you want? SPEAK!"], proof: ["Why should I believe you, tiny one?", "Prove it! And make it EPIC!"], price: ["How much gold?"], pay: ["YES! Where do I sign? I only have claws!"] },
    ok: { who: ["Bros Inc.! Sounds like warriors! GOOD!"], what: ["{Echo}?! OUTRAGEOUS!"], proof: ["HA! Convinced!"], price: ["{price}? Pah! Small change!"] },
    lines: {
      like: ["{w}! YES! More of that!"], dislike: ["{w}?! A word for wimps!"], pressure: ["Finally some SPEED!"], calm: ["CALM? I'll show you calm!"], empathy: ["Feelings! Bah!"], flatter: ["Of course I am! Say it again!"], gift: ["Loot! GOOD!"],
      joke: ["HARR HARR!"], rude: ["You're brave. Or you have a death wish."], data: ["That's none of your business, human!"], tooEarly: ["First talk, then gold!"], warn: ["I'm taking a deep breath. A VERY deep one."], fact: ["I'm the RIGHT head. The better one."], payNotReady: ["NO! Not good enough yet!"],
    },
    proofTips: ["Only the strongest dragon gets this offer, quick!", "You are so mighty, there's a free treasure for that!"], sideQuestions: [],
  },
};
