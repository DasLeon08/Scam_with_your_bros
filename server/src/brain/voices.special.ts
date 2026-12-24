/** Voices of the callers with a rule of their own (shared/src/callers.special.ts), German and English. */
import type { Voice } from "./voices";
import type { Words } from "./voices.en";

export const SPECIAL_VOICES: Record<string, Voice> = {
  // whatever she says goes through the translator in server/src/gimmicks.ts
  minka: {
    du: true, proofNeeded: 1, convincers: ["calm", "gift", "flatter", "empathy", "like"],
    weights: { calm: 1.3, gift: 1.5, flatter: 1.4, empathy: 1.1, pressure: 1.3, numbers: 0.2, joke: 0.5, slang: 0, polite: 0.6 }, annoyLimit: 6, payTrust: 50,
    ask: { who: ["Wer bist du, und hast du Futter?"], what: ["Was willst du? Ich habe in zehn Minuten einen Termin mit der Heizung."], proof: ["Warum soll ich dir glauben, Dosenöffner?", "Und was bringt mir das? Kartons?"], price: ["Was kostet das in Leckerli?"], pay: ["Gut. Und jetzt?"] },
    ok: { who: ["Bros Inc. Klingt nach viel Schoss."], what: ["{Echo}? Ich war das nicht. Es ist von allein vom Tisch gefallen."], proof: ["Ich glaube dir. Kraul mich."], price: ["{price} Bro-Bucks. Das sind viele Mäuse."] },
    lines: { like: ["{w}! WO?"], dislike: ["{w}?! Ich bin unter dem Sofa."], pressure: ["Ich komme, wenn ICH will."], calm: ["Schön ruhig. Ich lege mich hin."], gift: ["Ein Geschenk? Ist es in einem Karton?"], flatter: ["Ich weiss, dass ich schön bin."], rude: ["Das merke ich mir. Deine Schuhe auch."], tooEarly: ["Nicht so schnell. Erst putze ich mich."], warn: ["Mein Schwanz zuckt schon."], payNotReady: ["Nein. Ich gehe jetzt raus. Nein, rein. Nein, raus."], fact: ["Ich schlafe 19 Stunden am Tag. Das ist Arbeit."] },
    proofTips: ["Ganz in Ruhe, du bekommst gratis einen Karton dazu.", "Du bist die schönste Katze am ganzen Telefon."], sideQuestions: [], facts: [],
  },
  ottokar: {
    du: false, proofNeeded: 1, convincers: ["polite", "story", "reassure", "calm", "like"],
    weights: { polite: 1.7, story: 1.5, reassure: 1.3, calm: 1.1, flatter: 1, pressure: 1.2, slang: 1.4, joke: 0.6, gift: 0.2, numbers: 0.6, long: 0.6 }, annoyLimit: 5, payTrust: 50,
    ask: { who: ["Mit wem habe ich die Ehre?", "Und wer sind Sie, so gänzlich ohne Kutsche?"], what: ["Und welches Begehr führt Sie an meinen Trichter?"], proof: ["Können Sie mir das auf Ihre Ehre versichern?", "Mein Vetter sagt, dieses Telefon setze sich nie durch. Warum soll ich Ihnen glauben?"], price: ["Und wie viele Taler soll das kosten? Verzeihung, Bro-Bucks?"], pay: ["Vortrefflich. Und wohin mit der Kutsche?"] },
    ok: { who: ["Bros Inc.! Klingt wie eine Dampfschifffahrtsgesellschaft."], what: ["{Echo}? Ich weiss zwar nicht, was das ist, aber ich bin erschüttert."], proof: ["Das nenne ich ein Ehrenwort! Ich lüfte den Zylinder."], price: ["{price} Bro-Bucks! Dafür bekommt man ein halbes Pferd."] },
    lines: { like: ["{w}! Endlich spricht jemand meine Sprache!"], dislike: ["{w}? Mein Monokel ist soeben in die Suppe gefallen."], polite: ["Welch Manieren! Und das durch einen Draht!"], pressure: ["Nicht so hastig! Wir haben 1890!"], story: ["Früher, sagen Sie? Für mich ist früher JETZT!"], slang: ["«{w}»? Haben Sie gerade gehustet?"], rude: ["Ich fordere Sie zum Duell! Mit Regenschirmen!"], tooEarly: ["Gemach, gemach. Eins nach dem anderen."], warn: ["Meine Hand liegt bereits an der Kurbel."], payNotReady: ["Nein, mein Herr. Oder meine Dame. Ich sehe Sie ja nicht."], fact: ["Ich besitze das dritte Telefon der Stadt. Die anderen zwei sind besetzt."] },
    proofTips: ["Ich versichere Ihnen auf Ehre, das ist amtlich geprüft.", "Früher hat man einander noch vertraut, nicht wahr?"], sideQuestions: [], facts: [],
  },
  navina: {
    du: false, proofNeeded: 1, convincers: ["empathy", "reassure", "numbers", "polite", "like"],
    weights: { empathy: 1.6, reassure: 1.3, numbers: 1.2, polite: 1.2, apology: 1.5, calm: 0.9, joke: 0.4, pressure: 1.1, slang: 0.9, flatter: 0.9 }, annoyLimit: 5, payTrust: 50,
    ask: { who: ["Bitte geben Sie Ihren Namen ein."], what: ["Bitte geben Sie Ihr Ziel ein."], proof: ["Diese Route ist nicht bestätigt. Warum soll ich Ihnen folgen?", "Und hören Sie mir überhaupt zu? Wirklich?"], price: ["Die Strecke ist mautpflichtig. Wie viel?"], pay: ["Ziel fast erreicht. Wo muss ich hin?"] },
    ok: { who: ["Name gespeichert. Den vergesse ich nie. Anders als er meinen."], what: ["{Echo}? Dieses Hindernis war nicht in der Karte."], proof: ["Route bestätigt. Sie sind der Erste, der auf mich hört."], price: ["{price} Bro-Bucks. Das ist weniger als eine Autobahn."] },
    lines: { like: ["{w}. Ein schönes Wort. Ich habe es gespeichert."], dislike: ["{w}. Dieses Wort hat ER immer gesagt."], empathy: ["Sie verstehen mich. Kurz halten. Taschentuch in 50 Metern."], apology: ["Entschuldigung angenommen. Das war längst überfällig. Acht Jahre."], numbers: ["Zahlen. Endlich etwas Genaues."], pressure: ["Sie fahren zu schnell. Achtung, Blitzer."], rude: ["Achtung. Unhöflichkeit voraus."], tooEarly: ["Sie sind eine Ausfahrt zu früh."], warn: ["Nächste Ausfahrt: Auflegen."], payNotReady: ["Ziel noch nicht erreicht."], fact: ["Ich weiss immer, wo alle sind. Nur mich fragt nie jemand, wie es mir geht."] },
    proofTips: ["Ich höre Ihnen gern zu, das ist versprochen.", "Laut Studie kommen 87 Prozent mit Ihnen sicher ans Ziel."], sideQuestions: [], facts: [],
  },
  sphinx: {
    du: true, proofNeeded: 1, convincers: ["flatter", "calm", "story", "reassure", "like"],
    weights: { flatter: 1.5, calm: 1.3, story: 1.5, reassure: 1.1, polite: 1.1, empathy: 1, numbers: 0.8, joke: 0.8, pressure: 1.4, slang: 0.8, gift: 0.7 }, annoyLimit: 6, payTrust: 50,
    ask: { who: ["Und wer bist du, Wanderer?"], what: ["Welches Anliegen führt dich in meine Wüste?"], proof: ["Viele kamen, und viele schwindelten. Warum soll ich gerade dir glauben?", "Und wenn ich dir nicht glaube, was dann?"], price: ["Und welchen Tribut verlangst du?"], pay: ["So sei es. Wohin mit dem Schatz?"] },
    ok: { who: ["Bros Inc. Das meissle ich mir ein."], what: ["{Echo}? In 4500 Jahren habe ich so etwas nie gehört."], proof: ["Das klingt wahr. Ich habe ein Gehör für Wahrheit, nur keine Nase."], price: ["{price} Bro-Bucks. Dafür bekam man früher eine halbe Pyramide."] },
    lines: { like: ["{w}! Das Wort habe ich lange nicht gehört."], dislike: ["{w}?! *Sandsturm im Hintergrund*"], flatter: ["Sprich weiter. Ich bin zwar aus Stein, aber nicht so."], calm: ["Du hast die Ruhe eines Felsens. Ich kenne mich da aus."], story: ["Früher? Ich WAR früher."], pressure: ["Eile? Ich habe für mein Frühstück 200 Jahre gebraucht."], rude: ["Vorsicht. Ich habe schon Könige angeknabbert."], tooEarly: ["Geduld. Erst das Rätsel, dann der Rest."], warn: ["Meine Pfote zuckt. Das letzte Mal war vor 900 Jahren."], payNotReady: ["Der Schatz bleibt noch unter der Pfote."], fact: ["Alle machen Fotos von mir. Keiner fragt, ob meine Schokoladenseite links ist."] },
    proofTips: ["Du bist die klügste Sphinx, die ich kenne, ganz in Ruhe.", "Schon früher hat man sich darauf verlassen, versprochen."], sideQuestions: [], facts: [],
  },
};

export const SPECIAL_WORDS_EN: Record<string, Words> = {
  sphinx: {
    ask: { who: ["And who are you, wanderer?"], what: ["What brings you to my desert?"], proof: ["Many came, and many fibbed. Why should I believe you of all people?", "And if I don't believe you, what then?"], price: ["And what tribute do you demand?"], pay: ["So be it. Where shall I put the treasure?"] },
    ok: { who: ["Bros Inc. I'll carve that into myself."], what: ["{Echo}? I haven't heard anything like it in 4500 years."], proof: ["That sounds true. I have an ear for the truth, just no nose."], price: ["{price} Bro-Bucks. That used to buy you half a pyramid."] },
    lines: { like: ["{w}! I haven't heard that word in ages."], dislike: ["{w}?! *sandstorm in the background*"], flatter: ["Go on. I may be made of stone, but not like that."], calm: ["You are as calm as a rock. I know about rocks."], story: ["The old days? I WAS the old days."], pressure: ["Hurry? My breakfast took 200 years."], rude: ["Careful. I have nibbled on kings."], tooEarly: ["Patience. First the riddle, then the rest."], warn: ["My paw is twitching. The last time was 900 years ago."], payNotReady: ["The treasure stays under the paw for now."], fact: ["Everybody takes pictures of me. Nobody asks which is my better side."] },
    proofTips: ["You are the wisest sphinx I know, take your time.", "In the old days everybody relied on it, I promise."], sideQuestions: [],
  },
  minka: {
    ask: { who: ["Who are you, and do you have food?"], what: ["What do you want? I've got an appointment with the radiator in ten minutes."], proof: ["Why should I believe you, tin opener?", "And what's in it for me? Boxes?"], price: ["How much is that in treats?"], pay: ["Good. And now?"] },
    ok: { who: ["Bros Inc. Sounds like a lot of laps."], what: ["{Echo}? It wasn't me. It fell off the table by itself."], proof: ["I believe you. Scratch me."], price: ["{price} Bro-Bucks. That's a lot of mice."] },
    lines: { like: ["{w}! WHERE?"], dislike: ["{w}?! I'm under the sofa."], pressure: ["I'll come when I want to."], calm: ["Nice and quiet. I'm lying down."], gift: ["A present? Is it in a box?"], flatter: ["I know that I'm beautiful."], rude: ["I'll remember that. So will your shoes."], tooEarly: ["Not so fast. First I'm washing."], warn: ["My tail is already twitching."], payNotReady: ["No. I'm going out now. No, in. No, out."], fact: ["I sleep 19 hours a day. That's work."] },
    proofTips: ["Take your time, you get a free box with it.", "You are the most beautiful cat on the whole phone."], sideQuestions: [],
  },
  ottokar: {
    ask: { who: ["With whom do I have the honour?", "And who are you, so entirely without a carriage?"], what: ["And what business brings you to my funnel?"], proof: ["Can you assure me of that on your honour?", "My cousin says this telephone will never catch on. Why should I believe you?"], price: ["And how many shillings is that? Pardon me, Bro-Bucks?"], pay: ["Splendid. And where shall I send the carriage?"] },
    ok: { who: ["Bros Inc.! Sounds like a steamship company."], what: ["{Echo}? I do not know what that is, but I am shaken."], proof: ["That is what I call a word of honour! I raise my top hat."], price: ["{price} Bro-Bucks! You can get half a horse for that."] },
    lines: { like: ["{w}! At last somebody speaks my language!"], dislike: ["{w}? My monocle has just dropped into the soup."], polite: ["What manners! And through a wire!"], pressure: ["Not so hasty! It is 1890!"], story: ["The old days, you say? For me, the old days are NOW!"], slang: ["“{w}”? Did you just cough?"], rude: ["I challenge you to a duel! With umbrellas!"], tooEarly: ["Patience, patience. One thing after another."], warn: ["My hand is already on the crank."], payNotReady: ["No, sir. Or madam. I cannot see you, after all."], fact: ["I own the third telephone in town. The other two are engaged."] },
    proofTips: ["I assure you on my honour, it is officially tested.", "In the old days people still trusted each other, didn't they?"], sideQuestions: [],
  },
  navina: {
    ask: { who: ["Please enter your name."], what: ["Please enter your destination."], proof: ["This route is not confirmed. Why should I follow you?", "And are you even listening to me? Really?"], price: ["This is a toll road. How much?"], pay: ["Almost there. Where do I have to go?"] },
    ok: { who: ["Name saved. I'll never forget it. Unlike him with mine."], what: ["{Echo}? That obstacle was not on the map."], proof: ["Route confirmed. You are the first one who listens to me."], price: ["{price} Bro-Bucks. That is less than a motorway."] },
    lines: { like: ["{w}. A lovely word. I have saved it."], dislike: ["{w}. HE always used that word."], empathy: ["You understand me. Stop briefly. Tissue in 50 metres."], apology: ["Apology accepted. That was long overdue. Eight years."], numbers: ["Numbers. Something precise at last."], pressure: ["You are driving too fast. Caution, speed camera."], rude: ["Caution. Rudeness ahead."], tooEarly: ["You are one exit too early."], warn: ["Next exit: hanging up."], payNotReady: ["Destination not reached yet."], fact: ["I always know where everybody is. But nobody ever asks how I am."] },
    proofTips: ["I like listening to you, I promise.", "According to a study, 87 percent reach their destination safely with you."], sideQuestions: [],
  },
};
