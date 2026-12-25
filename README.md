# Scam with your Bros

Koop-Comedy-Browsergame für 1–8 Spieler, gebaut für [Toki](https://toki-ashy.vercel.app).
Ihr arbeitet bei **Bros Inc.**, einem absurden, komplett erfundenen Callcenter, und quatscht fiktive Anrufer
mit lächerlichen Maschen weich («Ihr Toaster hat einen Virus»). Alles ist überzeichnet und Fantasie:
keine echten Firmen, keine echten Methoden, kein Echtgeld.

![Gespräch mit einem Anrufer](client/public/shots/1.png)

## Spielablauf

1. **Raum per Code:** Ein Spieler erstellt einen Raum und bekommt einen 5-stelligen Code (ohne I, L, O, 0, 1).
   Die anderen treten nur mit diesem Code bei. Es gibt keine öffentlichen Lobbys, kein Matchmaking und keine Raumliste.
   Nur der Host startet die Schicht.
2. **Anrufe:** Fiktive Anrufer klingeln. Jeder hat eine Persönlichkeit, einen Vertrauensbalken und eine Geduld.
   Wer abnimmt, wählt eine Masche und chattet: sich vorstellen, das Problem erklären, den Anrufer überzeugen,
   einen Preis nennen und den Deal abschliessen. Dann zahlt er Bro-Bucks. Bei 0 % Vertrauen oder wenn die
   Geduld zu Ende ist, legt er auf.
3. **Mithören und Flüstern:** Wer gerade nicht telefoniert, kann bei Kollegen mithören (👂), sieht das ganze
   Gespräch und was der Anrufer gerade wissen will, und flüstert Tipps. Der Tipp erscheint beim Kollegen als
   Vorschlag. Sagt er ihn, gibt es +3 Vertrauen, und der Flüsterer bekommt den Punkt (Auszeichnung
   «🤫 Souffleur des Tages»).
   **«Ich verbinde Sie weiter»:** Einmal pro Anruf kann man ihn an einen Kollegen geben, der eine Rolle spielt:
   🩺 Dr. Dr. (für Fakten-Fans), 🛋️ das Trost-Telefon, 👔 die Chefetage, 🎤 die Gewinnshow, 🧶 die Oma von nebenan, 🕶️ der
   Geheimdienst, 🤩 der grösste Fan oder 🏴‍☠️ Käpt'n Kundendienst (vier davon pro Anruf, mindestens eine passt). Wer frei ist, hat
   12 Sekunden zum Übernehmen, solange läuft die Warteschleife. Passt die Rolle zum Anrufer, gibt es +10 Vertrauen
   und einen Bonus auf jeden guten Satz, passt sie gar nicht, sind es −8. Alleine verstellt man die eigene Stimme.
4. **Fake-Hacking (Minigame):** Kollegen hacken den Comic-Desktop eines Anrufers. Es gibt zehn Varianten,
   und jede kommt einmal, bevor sich eine wiederholt: Codes der Reihe nach antippen, ähnliche Symbole finden, einen
   Zettel auswendig lernen, 🐭 Tiere mit ihrem Futter verbinden, 🐈 Katzen vom Bildschirm scheuchen (ohne die Hunde zu
   wecken), 🕵️ ein Passwort aus drei Hinweisen finden, 🤖 beweisen, dass man kein Roboter ist, 🍪 aufdringliche Keks-Fenster
   ablehnen, 🔌 im Kabelsalat dem richtigen Kabel folgen und 👉 einen Ladebalken bei 99 % anschubsen. Ein Fehler kostet
   2 Sekunden, beim Passwort 4. **Wer alleine spielt, hackt mitten im eigenen Anruf**, Praktikant Paul schaut solange zu.
   Die Regeln stehen in `server/src/hacks.ts`, die Inhalte in `shared/src/hackgames.ts`. Gefundene Infos (z. B. «Hamster heisst Sir Knabberton») bringen
   im Gespräch einen Vertrauensbonus.
5. **Scambaiter:** «Herr Blümchen» ist in Wahrheit Agent Brösel. Wer ihm vertraut, verliert Bro-Bucks und
   bekommt Katzen-Pop-ups. Wer seinen Dienstausweis hackt und ihn enttarnt, bekommt einen Bonus.
6. **Büro-Chaos:** Zwei- bis dreimal pro Schicht passiert etwas:
   - 👔 **Chef hört mit** (30 s): Erfolge zählen doppelt, aufgelegte Anrufe kosten 30 Bro-Bucks.
   - ⚡ **Stromausfall** (8 s): Niemand kann tippen oder hacken. Anrufer und Timer warten so lange.
   - ☕ **Kaffee-Rush** (25 s): +3 Vertrauen auf jede Nachricht.
   - 📞 **Ansturm:** Drei Telefone klingeln gleichzeitig.
   - 🖨️ **Der Drucker druckt Geld** (15 s): Scheine fallen über alle Bildschirme. Wer einen antippt, holt Bro-Bucks.
   - 🐦 **Gudrun klaut die Hörer:** Kein Telefon geht, bis das Team die Taube oft genug angetippt hat. Danach +4 Vertrauen.
   - 🛗 **Der Chef steckt im Aufzug** (35 s): Fehler kosten nur halb so viel Vertrauen.
   - 🔁 **Verdrehte Leitung** (25 s): Alle Anrufer reden rückwärts. Wer trotzdem weiterredet, bekommt +3.
   - 🤭 **Schluckauf** (25 s): In jedem Satz steht ein *hicks*, und die Anrufer finden es süss: +3.
   - 🎂 **Bruno hat Geburtstag** (30 s): Jeder Glückwunsch, per Knopf oder im Chat, bringt 40 Bro-Bucks.
   - 🕵️ **Die Inspektion** (rund eine Minute): Herr Penibel vom Amt für Ordentlichkeit kommt vorbei, und das ganze Büro spielt
     Blumenladen. Fünfmal zeigt er auf etwas Verdächtiges («Warum trägt diese Taube ein Headset?»), und die blumigste von drei
     Ausreden zählt. Drei Fehler, und es gibt eine Busse. Wer gerade telefoniert, tarnt sich mit Blumenwörtern
     (`shared/src/inspection.ts`).

   Jedes Ereignis kommt einmal, bevor sich eines wiederholt. Ist ein Bro der Chef, fallen Brunos eigene weg.
7. **Tagesquote und Chef-Bewertung:** Am Ende des Tages vergibt Chef Bruno Brüllmann Sterne, Auszeichnungen und Notizen.
8. **Bro-Shop:** Das Team stimmt ab, der Host kauft Upgrades und neue Maschen. Danach folgt der nächste Tag mit höherer Quote.
9. **Das Finale:** Nach Tag 5 ruft einer von sechs Grosskunden an, und niemand weiss vorher, wer: Direktor
   Donnerwetter, die Operndiva Aurelia Arie, Botschafter Blubb von Zorp 7, Königin Ennuia die Dritte,
   Prudentia Flüster (neun Millionen Bücher, bitte leise) oder Ulf der Unermessliche (ein Riese mit 60 Bergen). Jeder hat drei
   eigene Launen, eine eigene Masche und einen Trick, der immer gut ankommt (singen, «Blubb» sagen, «Eure Majestät»,
   GROSS schreiben, «Psst» flüstern, «Juhu» rufen). Wer verliert, versucht es beim selben nochmal. Mit `FINALE=arie` legt der Server jemanden fest. Alle führen dasselbe
   Gespräch, und das Telefon wandert nach jedem Satz zum nächsten Bro. Wer nicht dran ist, hört mit, flüstert Tipps
   oder hackt. Die Laune wechselt zweimal (bei Donnerwetter: streng, gelangweilt, gerührt), und jede Laune will etwas anderes hören.
   Wer 45 Sekunden schweigt, verliert Vertrauen und gibt das Telefon ab. Je mehr Sterne ihr gesammelt habt,
   desto besser ist die Laune am Anfang.
10. **Abspann:** Statistik, ein Titel für jeden Bro und der Spruch des Spiels. Danach entscheidet der Host:
    nochmal versuchen (wenn es schiefging), umziehen (wenn ihr gewonnen habt), bleiben oder ein neues Spiel.
11. **Neue Woche, neue Filiale:** Nach einem gewonnenen Finale zieht Bros Inc. um, und nach fünf weiteren Tagen kommt das
    nächste Finale (`shared/src/branches.ts`):
    - 🚀 **Mond:** Vertrauen steigt 25 % schneller. Wer aber 15 Sekunden schweigt, dessen Anrufer schwebt langsam davon.
    - 🚢 **MS Bruno:** Alle 45 Sekunden rollt eine Welle an und schaukelt den Bildschirm. Dann zählt jeder Satz doppelt,
      im Guten wie im Schlechten.
    - 🌋 **Vulkan:** Es wird immer heisser. Je heisser, desto mehr zahlen Deals (bis +50 %), aber nach 100 Sekunden bricht er
      aus: Jeder Anrufer verliert 12 Vertrauen, und ein Zehntel der Quote verbrennt. Mit «💨 Fächeln» kühlt ihn jeder ab, alle paar Sekunden einmal.
    - 🚂 **Nachtzug:** Im Tunnel verschluckt die Leitung Wörter, nur Sätze mit höchstens fünf Wörtern kommen ganz durch (und
      bringen +3). An jedem Halt steigt jemand zu, und in der Gegend danach mögen die Leute etwas Bestimmtes: in Bad Witzbold
      Witze, in Zahlenhausen Zahlen, in Schmeichelau Komplimente (+4). Im Shop helfen Tunnelfunk Tilda und der Speisewagen
      (`shared/src/train.ts`).
    - Im Shop gibt es unter «Nur hier» je zwei Sachen, die dort helfen. Die Quote beginnt jede Woche wieder tiefer,
      aber höher als in der Woche davor (Tag 1: 1000, Tag 6: 1500, Tag 11: 2000 zu zweit).

**Anrufer:** Gustav Grummelbart (Leuchtturmwärter), Kiki Sternschnuppe (Influencerin), Prof. Dr. Balduin Knopf
(Knopfforscher), Wilma Wirbelwind (Rennschnecken-Trainerin), Oma Lotte Löffel (Backweltmeisterin a. D.),
Ronny Rakete (Fitness-Coach), Petra Paragraf (Leiterin des Stempelamts), Graf Zwirbel von Quietschenstein
(Schlossherr, beleidigt bei Rabatten), DJ Dezibel (mag es laut), Herr Blümchen (Scambaiter) und Tante Trudi Teekanne (noch eine Scambaiterin).

**Maschen:** Toaster-Virus, Kühlschrank-Heimweh und abgelaufene Socken gibt es von Anfang an. Volle Wolke,
Goldfisch-Pokal, auswandernder Gartenzwerg, verliebter Staubsauger und falsch parkender Schatten kommen aus dem Shop.
Bei der Auswahl steht, wie gut eine Masche zum Anrufer passt; ab sieben Maschen steht das Beliebteste zuoberst.

**🌀 Maschen mit Nebenwirkung:** Vier Maschen aus dem Shop spielen sich auch anders. «Ihre Treppe geht nur noch nach oben»:
Kein Satz kostet mehr als 4 Vertrauen. «Ihr Montag ist undicht»: Das Gespräch dauert 45 Sekunden länger. «Ihr WLAN
schlafwandelt»: Jede gehackte Datei bringt sofort +8 Vertrauen. «Ihr Echo hat gekündigt»: Alles zählt anderthalbfach, auch
Fehler. Zahlen und Vorlieben: `shared/src/twists.ts`.

**🧪 Die Werkstatt:** Statt einer fertigen Masche kann man eine eigene basteln, aus Gegenstand, Problem und Lösung:
«Ihr Regenschirm wird von einem Geist bewohnt» → «Geister-Umsiedlung». Das gibt 640 Kombinationen, und die Anrufer verstehen
jede. Passt die Lösung genau zum Problem, bringt sie 260 statt 190 Bro-Bucks. Jeder Anrufer hat eigene Vorlieben.
Eine Eigenbau-Masche besteht nur aus ihrer Kennung (`x-umbrella-haunted-ghosts`), Server und Client setzen sie
beide aus den Teilen in `shared/src/workshop.ts` zusammen.

**💬 Geschichten:** 15 Geschichten laufen über mehrere Tage, in fünf davon lernen sich Anrufer untereinander kennen. Mitten im Gespräch fragt ein Anrufer um Rat, zum Beispiel
ob Gustav die Dame beim Bäcker ansprechen soll. Zwei Antworten stehen zur Wahl, beide geben +4 Vertrauen, aber sie haben
Folgen: Am nächsten Tag steht es in der Büro-Zeitung, die nächste Frage hängt davon ab, und der Abspann erzählt eins von
drei Enden. Wer etwas auf dem Herzen hat, trägt in der Leitung das Schild «Braucht Rat» (`shared/src/stories.ts`).

## Rollentausch (eigener Modus, ab 3 Spielern)

Der Host wählt in der Lobby 🎭 **Rollentausch** statt der Schicht. Reihum ist jeder einmal der Anrufer:

1. Der Anrufer sucht sich eine von drei Rollen aus, jede mit einer **geheimen Macke** («Wenn sich etwas reimt, glaubst du
   es sofort»). Nur er bekommt die Karte vom Server.
2. Er stellt drei Fragen (zwei ab 6 Spielern). Alle anderen schreiben gleichzeitig **einen Satz**; währenddessen kann er
   in seiner Rolle Sprüche und Hinweise einwerfen.
3. Er sieht die Sätze **ohne Namen** und vergibt 🥇 (+3), 🥈 (+1) und, wenn er mag, 📴 (−1). Dann werden die Namen gezeigt.
4. Zum Schluss raten alle die Macke: 2 Punkte für jeden Treffer, 1 Punkt pro Treffer für den Anrufer.

Am Ende gibt es ein Siegertreppchen mit den besten Sätzen. Wer trödelt, hält niemanden auf: Jeder Schritt hat eine Uhr.
Der Modus steckt in `server/src/swap.ts` und `client/src/swap.ts`.

## Notdienst (eigener Modus, alleine oder im Team)

Der Host wählt in der Lobby 🧰 **Notdienst**. Ein Kunde ruft an, weil sein Gerät durchdreht («Der Kühlschrank singt nachts
Opern»). Einer hat den Schraubenzieher und sieht das Gerät mit zwei bis vier Modulen, **die anderen haben nur das
Handbuch**. Man muss also miteinander reden. Es gibt fünf Arten von Modulen:

- 🔌 **Sicherungen:** Vier Farben, eine Sitzordnung («Rot und Blau haben Streit: nie nebeneinander»).
- 👻 **Gerätegeist:** Beschreiben, wie er aussieht, und ihn beim richtigen Namen nennen: WUFFEL, WAFFEL oder WUFFLE?
- 🎛️ **Regler:** Die Werte ergeben sich aus dem Schild am Gerät.
- 💡 **Blinklampe:** lang, kurz, kurz … Welches Tier gehört dazu?
- 💬 **Gerätisch:** «Blorp … fnik … zaa» laut vorlesen, der andere übersetzt.

Alle Rätsel und das ganze Handbuch werden für jeden Einsatz neu gewürfelt, auswendig lernen geht nicht, und es gibt immer
genau eine Lösung (das prüft ein Test mit 2000 Rätseln). Ein Fehler kostet 15 Sekunden, nach dreien ist Schluss. Der
Schraubenzieher wandert reihum, ab drei Bros sind die Seiten des Handbuchs verteilt. Alleine liegt das Handbuch neben dem
Gerät, dafür läuft die Uhr schneller. Wer alle Geräte rettet, bekommt den Bauhelm. Rätsel: `shared/src/repair.ts`, Ablauf:
`server/src/repair.ts`, Bildschirm: `client/src/repair.ts`.

## Stille Post (eigener Modus, alleine oder im Team)

📜 Jeder hat ein Blatt und schreibt einen Satz, dann wandert es weiter. Nach fünf Sätzen (Begrüssung, Problem, Beweis,
Preis, Schluss) ist aus jedem Blatt eine Geschichte geworden, **von der jeder nur den Satz davor gesehen hat**. Dann ruft
für jedes Blatt jemand an und hört sich alles an: Die Sätze werden vorgelesen, der Anrufer antwortet mit dem normalen
Gesprächs-Algorithmus und zahlt oder legt auf. Wer eine zugeteilte Zutat («Flamingo») unterbringt, macht Eindruck. Mit
Herzen wählen alle den besten Satz, den es am Schluss auch als Bild gibt. Alleine schreibt Praktikant Paul mit; er springt
auch ein, wenn jemand trödelt. Texte: `shared/src/post.ts`, Ablauf: `server/src/post.ts`, Bildschirm: `client/src/post.ts`.

**👥 Zwei in einer Leitung (ab Tag 3).** Einmal pro Schicht ruft eines von fünf Paaren an: Hilde und Horst
Streithahn, der zweiköpfige Drache Funk und Flamm, ein Pferdekostüm (Karl ist vorne, Kalle hinten), König Kunibert mit
seinem Hofnarren oder Mutter Moni mit Teenager Pit. Jede Hälfte hat einen eigenen Vertrauensbalken und einen eigenen Geschmack, und was die
eine mag, nervt meistens die andere. Erst wenn beide Ja sagen, zahlen sie, dafür doppelt. Der tiefere Balken zählt. Texte:
`shared/src/pairs.ts`, Stimmen: `server/src/brain/voices.pairs.ts`.

**🏅 Abzeichen-Wand.** In der Karriere hängen 65 Abzeichen. Die meisten gibt es für einen Moment, nicht für Fleiss: ein
Deal mit höchstens vier Sätzen, eine Rettung bei 8 % Vertrauen, drei Paare einig, ein Gerät ohne Fehler repariert. Sieben
sind geheim und verraten nur ein Rätsel. Eins kann man sich anstecken, dann sehen es die Freunde im Raum. Der Browser zählt
selbst mit (`shared/src/badges.ts`), gespeichert wird bei der Karriere.

**🏺 Kuriositäten-Kabinett (ab Tag 2).** Manche Anrufer zahlen nach dem Deal lieber mit einer Posaune, einem warmen Ei oder
dem Schlüssel zu Tür 88 ihres Schlosses mit 87 Türen. Wer das Ding nimmt, verzichtet auf das Geld für die Quote. Drei
Stücke derselben Sorte bringen einen Bonus, solange sie in der Vitrine stehen. Am Abend kauft Frau Krimskrams vom
Flohmarkt sie zu Preisen, die jeden Tag anders sind, und eine Sorte sucht sie gerade besonders. Texte und Werte:
`shared/src/curios.ts`.

**🌙 Nach Feierabend (nach Tag 2 und 4 jeder Woche).** Bruno ist eingeschlafen, der Drucker hat Hunger, oder Taube Gudrun
streikt: Das Team stimmt ab, was es tut. Manche Entscheidungen sind sicher, andere können schiefgehen, und die Folgen
gelten für die nächste Schicht. Bei Gleichstand entscheidet Gudrun. Einige Abende gibt es nur, wenn etwas Bestimmtes in
der Vitrine oder im Büro steht. Texte und Folgen: `shared/src/evenings.ts`.

**🐾 Anrufer mit eigener Spielregel (ab Tag 2, die letzten ab Tag 6).** Katze Minka miaut nur (ein Übersetzer hilft, meistens) und versteht nur
Katzenwörter. Ottokar von Anno ruft aus dem Jahr 1890 an, liebt Kutschen und kennt kein «Handy». Das beleidigte Navi
Navina gibt nach jedem Satz eine Richtung an, die im nächsten Satz vorkommen muss. Eine Leiste über dem Eingabefeld zeigt
beim Tippen, ob es passt. Regeln: `shared/src/gimmicks.ts`, Texte: `shared/src/callers.special.ts`.
Sibylle Sphinx, Rätselstellerin im Ruhestand, stellt nach jeder Antwort ein Rätsel. Die Lösung muss in den nächsten Satz
(drei stehen zur Auswahl). Falsch geraten kostet Vertrauen und bringt einen Tipp, und nach drei gelösten Rätseln zahlt sie
30 % mehr. Gegenteil-Gerd (er hängt kopfüber im Bild) versteht alles umgekehrt: Nettes verletzt ihn, Beleidigungen freuen
ihn, und wer etwas erreichen will, verneint seinen Satz («Ihr Toaster hat keinen Virus»). Madame Murmel liest aus der
Schneekugel, welche zwei Wörter man gleich sagen wird. Wer sie vermeidet, überzeugt sie, denn was nicht in der Kugel stand,
muss wahr sein. Die Leiste tauscht ein verbotenes Wort auf Tippen gegen «Dingsbums».

**📻 Radio Gurr.** Taube Gudrun moderiert: Alle knapp 50 Sekunden kommentiert sie, was in dieser Schicht wirklich passiert ist
(«Suchmeldung: Leon vermisst Gustav. Zuletzt gehört: *klick*»), dazwischen gibt es Wetter, Verkehr und Werbung. Zweimal pro
Schicht kommt das **Wort der Stunde**: Wer «Pfannkuchen» am Telefon in einen ganzen Satz einbaut, gewinnt Bro-Bucks.
Texte: `shared/src/radio.ts`, Programm: `server/src/radio.ts`.

**🧑‍🎓 Pauls Laufbahn (wenn du alleine spielst).** An manchen Morgen fragt Praktikant Paul, was er üben soll, und du wählst eins
von zwei Talenten: Er schiebt dir Spickzettel zu, singt für die Warteschleife, riecht Scambaiter, pustet Kaffeeduft in den
Hörer oder geht **selbst ans Telefon**, während du sprichst (mit wechselndem Erfolg). Was er kann, bleibt für das ganze
Spiel. Kommen Freunde dazu, sortiert er wieder Büroklammern. Texte und Werte: `shared/src/paul.ts`.

**📖 Handbuch.** Zwei Sätze zu allem, was es gibt. Der Knopf in der Leiste oben zeigt, wie viele Seiten neu sind: Eine Seite
gilt als neu, sobald man ihr im Spiel zum ersten Mal begegnet. Die kleinen Fragezeichen an Motto, Paul, Ereignissen und
Tauschangebot schlagen direkt die richtige Stelle auf (`client/src/handbook.ts`).

**😡 Reklamations-Rita (ab Tag 3, einmal pro Woche).** Das Spiel andersherum: Rita ruft an und will Geld zurück. Sie poltert
einen Vorwurf nach dem anderen («Drei Stunden war ich beim Frisör! Und hat hier irgendjemand etwas GESAGT?!»), und man muss
heraushören, was sie braucht: eine Entschuldigung, Mitgefühl, Zahlen, ein Kompliment oder etwas zu lachen. Nach acht Sätzen
nimmt sie sich, was von ihrer Wut übrig ist. Ist sie zufrieden, lässt sie Trinkgeld da. Wer auflegt oder nicht abnimmt, zahlt
alles zurück. Texte und Werte: `shared/src/rita.ts`.

**📆 Der Kalender (nach Tag 1 und 3 jeder Woche).** Das Team reisst eins von zwei Kalenderblättern ab und bestimmt so, was für
ein Tag morgen wird: VIP-Donnerstag, Chaos-Dienstag, Tausch-Donnerstag, Tag der Sonderlinge … Elf Arten gibt es, jede mit
einem Vorteil und einem Haken, und zwei Wochen sehen selten gleich aus. Alles dazu: `shared/src/calendar.ts`.

**🎬 Euer Rückblick.** Der Abspann nach dem Finale hat einen Knopf für die Woche in Bildern: der dickste Fisch, die
berühmten letzten Worte vor dem Auflegen, der Satz des Grauens, das Plappermaul der Woche. Gezeigt wird nur, was wirklich
passiert ist. Mitgeschrieben wird in `server/src/recap.ts`, die Texte stehen in `shared/src/recap.ts`.

**🙌 Gesten und High Five.** Wer im Büro oder in der Lobby auf den eigenen Bro tippt, lässt ihn winken, tanzen oder
einschlafen. Ein Tipp auf einen Freund hebt die Hand: Schlägt der andere innert 10 Sekunden zurück, freuen sich beim ersten
Mal pro Schicht alle Anrufer mit (+3 Vertrauen). Alleine schlägt Paul ein, wenn er trifft.

**📼 Anrufbeantworter (ab Tag 2).** Am Morgen warten drei Nachrichten von gestern Nacht. Wer gerade nichts zu tun hat, hört
sie ab und ruft selbst zurück. Zwei Leute brauchen Hilfe, sagen aber nur durch die Blume, wobei: Die passende Masche gibt
+12 Vertrauen, jede andere −8. Die dritte Nachricht ist ein Schwindler, der für einmal die Bros hereinlegen will (löschen!),
oder Bruno, der sich aufs Telefon gesetzt hat (er zahlt Schweigegeld). Texte: `shared/src/tape.ts`.

**🎹 Warteschleifen-Komponist.** In der Lobby (🎹) und im Bro-Shop liegt ein kleines Notenraster, auf dem alle gleichzeitig
malen. Je nach Klang entsteht einer von sieben Stilen, und jeder verändert die nächste Schicht anders: Beim Entenkonzert
starten die Anrufer mit mehr Vertrauen, warten aber kürzer, beim Marsch zahlen sie mehr. Die Melodie läuft im Büro, solange
jemand wartet, und die Anrufer reden darüber. Regeln und Texte: `shared/src/jingle.ts`, Klang: `client/src/music.ts`.

**📵 Die Hotline (Ereignis).** Die Leitung ist tot, und niemand Neues kommt durch. Wer frei ist, ruft für einmal selbst eine
Hotline an: fünf absurde Menüs mit Zifferntasten («Drücken Sie die Anzahl der Enten, die Sie jetzt hören»). Jedes lässt sich
durch Zuhören lösen, eine falsche Taste stellt einen zurück in die Warteschleife. Am Ende wartet ein Mensch, eine
Entschädigung und zwei neue Anrufer. Alleine kommt das Ereignis erst, wenn man aufgelegt hat. Alles dazu: `shared/src/hotline.ts`.

**🍕 Falsch verbunden (ab Tag 3, höchstens einmal pro Schicht).** Jemand will eigentlich die Pizzeria, den Tierarzt, die
Wahrsagerin, den Frisör, das Fundbüro oder das Geisterhotel. Man kann ehrlich sein und ganz normal weitermachen, oder
mitspielen: vier absurde Wünsche, beantwortet in der Rolle. Punkte gibt es für Fachwörter und dafür, dass man auf den Wunsch
eingeht. Wer sich verplappert, fliegt auf. Orte, Wünsche und Wertung: `shared/src/wrong.ts`.

**📸 Teamfoto.** In der Lobby, im Zeugnis und im Abspann: Jeder wählt eine von acht Posen und eine Requisite, alle sehen
die Vorschau live. Drückt jemand ab, läuft bei allen der Countdown. Ein perfektes Bild ist selten, meistens läuft Gudrun, Bruno
oder ein Anrufer durchs Bild. Das Foto entsteht im Browser (nichts wird hochgeladen) und lässt sich speichern oder teilen.
Posen und Pannen: `shared/src/photo.ts`, Zeichnung: `client/src/photo.ts`.

**🏗️ Die Baustelle (ab Tag 3 im Bro-Shop).** Ein Grossprojekt, wenn sonst alles gekauft ist: Bruno-Denkmal, Toaster-Rakete
oder Bürostuhl-Riesenrad, je fünf Stufen. Die Fachfirma kostet den vollen Preis, Paul und Gudrun die Hälfte, dafür geht
jedes dritte Mal etwas schief. Jede Stufe hilft auf Dauer (Besuchergeld, besser bezahlte Deals, geduldigere Anrufer), und
das Projekt steht im Büro. Fertige Stufen bleiben, auch wenn man wechselt. Zahlen und Texte: `shared/src/projects.ts`.

**🥚 Das Ei (ab Tag 2, jede Woche eins).** Eines Morgens liegt es im Büro. Wer es in zwei Schichten dreimal antippt, hält es
warm, und nach Feierabend schlüpft es. Welches der sieben Tiere es ist, entscheidet die Spielweise: viele Witze (Lachente),
Hacks (Hacker-Eule), Höflichkeit (Edelschwan), viel Aufgelegtes (Grantgans), viele Worte (Papagei), viele Deals (Schatzdrache)
oder von allem etwas (Büro-Dino). Jedes hilft ein wenig, wohnt im Büro und bekommt einen Namen. Alles dazu: `shared/src/pets.ts`.

**🗞️ Abendzeitung (eigener Modus in der Lobby, 1–8 Spieler).** Jeder gibt blind ein paar Wörter ab: ein Tier, ein Geräusch,
was man ruft, wenn man sich den Zeh stösst. Daraus entstehen drei Artikel über die Bros, die Gudrun Zeile für Zeile vorliest.
Danach verteilen alle Herzen für das lustigste Wort, und zum Schluss gibt es die ganze Ausgabe. Alleine füllt Paul ein paar
Lücken. Worum es geht, erfährt man erst beim Vorlesen, auch der Browser weiss es vorher nicht. Zehn Artikel mit je acht Lücken:
`shared/src/paper.ts`, Ablauf: `server/src/paper.ts`.

**🧠 Brunos Quiz.** Im Zeugnis nach der Schicht kann der Host das Quiz starten: vier Fragen zu dem, was heute wirklich
passiert ist («Was habt ihr Gustav verkauft?», «Wer hat das gesagt?»). Alle antworten gleichzeitig und für sich, danach sieht
man, wer was getippt hat. Jede richtige Antwort bringt Bro-Bucks in die Team-Kasse. Fragen gibt es nur, wenn sie genau eine
richtige Antwort haben, und die Lösung verlässt den Server erst bei der Auflösung. Alles dazu: `server/src/quiz.ts`.

**🗺️ Die Schatzkarte (ab Tag 3).** Irgendwo bei Bros Inc. liegt eine Truhe. In jeder Schicht taucht ein Stück Karte mit einem
Hinweis auf (nach dem ersten Hack oder nach drei Deals): «Nehmt eine Kerze mit. Eine Steckdose sucht ihr dort vergeblich.»
Auf dem Plan mit zwölf Räumen streicht das Team gemeinsam durch, was nicht passt, und gräbt nach der Schicht, einmal pro Tag.
Vier Hinweise führen immer zu genau einem Raum, aber wer früher richtig gräbt, findet mehr in der Truhe. In der Woche nach dem
Fund liegt die nächste irgendwo. Räume, Hinweise und der Rätselmacher: `shared/src/treasure.ts`.

**👵 Vertretungs-Chefs (in der ersten Woche an Tag 4, später zweimal pro Woche).** Bruno ist beim Zahnarzt, und für einen Tag
übernimmt Oma Brüllmann, Chef 3000, Yogalehrerin Serena Säusel oder Paul. Jede Vertretung hat eine Regel mit Vorteil und
Haken. Alles, was Bruno im Spiel sonst brüllt, kommt automatisch in ihrer Sprechweise heraus («Piep. Gar nichts. Akku bei 12
Prozent.»), auch in der Bewertung. Ist ein Bro der Chef, fällt die Vertretung aus. Alles dazu: `shared/src/standins.ts`.

**🪞 Der Kleiderschrank.** Jeder gestaltet seinen Bro: 14 Frisuren, zehn Haarfarben, acht Hauttöne (auch grün und blau), acht
Gesichter (Brille, Bart, Sommersprossen, Stern-Schminke …) und zwölf Pullover, dazu ein Würfel für Unentschlossene. Zu finden auf
dem Titelbild und als kleiner Spiegel auf der eigenen Karte in der Lobby; die Freunde sehen jede Änderung sofort. Das ganze
Aussehen steckt als kurzer Code im alten Feld `hair` (`curls:2:4:1`), alte Profile gelten weiter. Auswahl: `shared/src/look.ts`,
Zeichnung: `bro()` in `client/src/art.ts`.

**🎬 Der Werbespot.** Ab Tag 3 gibt es im Bro-Shop ein Studio: Das Team sucht Star, Ort, Handlung und Slogan aus (je zehn, täglich
fünf davon), der Host ruft «Action!», und der Spot läuft bei allen im Fernseher: Taube Gudrun jongliert mit Toastern auf Zorp 7.
Am Schluss erscheint das eigene Firmenlogo, dazu spielt die selbst komponierte Warteschleife. Jedes Teil hat einen von fünf
Geschmäckern. Vier gleiche sind Kult (+11 Vertrauen bei allen, die das mögen), drei ein Hit, zwei Paare gefallen zwei Gruppen,
und wenn gar nichts zusammenpasst, ist es Kunst (+3 bei allen). Am nächsten Tag sprechen die Fans euch darauf an. Teile, Fans
und Zahlen: `shared/src/spot.ts`, der Film: `client/src/spot.ts`.

**⚡ Der heisse Draht.** Der schnelle Modus für «nur noch eine Runde»: ein Anrufer, drei Sätze, ein paar Sekunden. Welchen will er
hören? Die Schilder unter dem Namen verraten es, denn es zählt derselbe Geschmack wie in einer normalen Schicht: Das Gehirn des
Spiels beurteilt jeden Satz (der richtige gefällt klar, die falschen sind die schlechtesten aus neun). Ab der zweiten Stufe
rufen auch Scambaiter an (auflegen!), ab der dritten Minka, Ottokar, Gerd, Navina und die Sphinx mit ihren eigenen Regeln. Jeder
Bro hat eine eigene Leitung, Leben und Serie gehören allen, und jede fünfte richtige Antwort in Folge erhöht den Faktor (bis ×5).
Die Zeit sinkt von 13 auf 6 Sekunden. Regeln: `shared/src/rush.ts`, Ablauf: `server/src/rush.ts`.

**🖌️ Euer Firmenlogo.** In der Lobby, nach der Schicht und im Shop malen alle gleichzeitig auf ein Bild von 16 × 16 Pixeln: Stift,
Füllen, Radierer, Spiegeln, Zurück und sechs Vorlagen für alle, die nicht malen können. Das Logo hängt oben links neben «Bros
Inc.», am Büroschild und auf dem Teamfoto, und Schwipp & Schwager haben es auf ihrem Fax: spiegelverkehrt, schief und in anderen
Farben. Gespeichert wird es im Spielstand und im eigenen Browser (für den nächsten Raum). Es ist nur im privaten Raum zu sehen.
Farben und Vorlagen: `shared/src/logo.ts`, die Malfläche: `client/src/logo.ts`.

**🛋️ Besuch im Büro.** Wer nach einem Deal zufrieden war, kommt ab Tag 3 manchmal vorbei und sitzt eine Schicht lang im
Sessel (und ruft dann nicht an). Alle 20 Stammanrufer helfen auf ihre Art: Lotte verteilt Kekse (+4 Vertrauen), Ronny hält die
Telefonleitung fest, Gundula Buh schwebt durch Firewalls. Wer den Besuch zwischendurch antippt, hört drei Sätze, die man am
Telefon nie erfährt, und danach gibt es ein kleines Geschenk für die Quote. Texte: `shared/src/visitors.ts`.

**🗑️ Der Pausenraum.** Wer in der Lobby oder im Bro-Shop auf die anderen wartet, wirft Papierkugeln: zurückziehen wie ein
Gummiband, loslassen (oder Pfeiltasten und Leertaste). Die Serie gehört dem ganzen Team, ein Fehlwurf beendet sie für alle. Mit
jedem Treffer wird der nächste Wurf schwieriger: Aktenschrank, Ventilator, Lampe, Taube Gudrun und ein Papierkorb auf dem
verliebten Staubsauger. Brunos Schild an der Wand ändert mit der Zeit seine Meinung. Flugbahn und Szenen stehen in
`shared/src/toss.ts`; ein Test wirft auf jede Szene und prüft, dass sie zu schaffen ist.

**🏁 Schwipp & Schwager.** Ab Tag 3 telefoniert gegenüber eine Konkurrenz, die alles nachmacht. Das Spiel steuert sie, darum gibt
es auch alleine ein Rennen: Der schmale Balken unter der Quote zeigt, wie viel sie schon haben. Zweimal pro Schicht rufen sie
einen wartenden Anrufer an (nur wenn gerade ein Bro frei ist). Wer innert 16 Sekunden abnimmt, schnappt ihn zurück: Er ist
verwirrt (−6 Vertrauen), zahlt aber 25 % mehr. Abends kommt ein Fax von Siggi Schwipp, und wer den Tag verliert, zahlt das
Mittagessen. Nach dem fünften Tag bekommt die bessere Woche den Wanderpokal; solange er bei den Bros im Regal steht, beginnen
alle Anrufer mit +3 Vertrauen. Ihr Tagesziel richtet sich nach dem, was das Team zuletzt verdient hat (gemessen: zu zweit
gewinnt man gut die Hälfte der Tage, alleine etwas mehr). In der Schicht des Tages gibt es sie nicht. Zahlen und Faxe:
`shared/src/rival.ts`.

**📦 Das Paket ohne Absender.** Einmal pro Woche (am vierten, in geraden Wochen am zweiten Tag) steht statt eines Feierabends ein
Paket vor der Tür. Jeder Bro darf es einmal untersuchen: schütteln, anklopfen, riechen, horchen, heben oder durchleuchten. Das
Ergebnis erfährt nur, wer es getan hat, also muss man reden. Auf acht Karten steht, was es sein könnte und was bei jeder
Untersuchung herauskäme; gemeinsam wird weggetippt, was nicht passt. Wer es errät, ist vorbereitet und hat morgen einen
Vorteil, sonst passiert etwas Lustiges. Alleine darf man zweimal: Mit klugen Fragen findet man es in 94 von 100 Fällen, mit
blinden in 74. Die 14 Inhalte stehen in `shared/src/parcel.ts`.

**📬 Dankespost.** Wer überzeugt (oder enttarnt) wurde, schickt nach der Schicht eine Postkarte aus einem erfundenen Ort:
Möwenhafen, Bad Krümelsbach, Schloss Gähn. 40 gezeichnete Karten zum Umdrehen, jede mit eigenem Text und Aufkleber. Neue
Post erscheint neben der Karriere-Leiste, gelesene Karten hängen im Album unter «Post». Alles liegt nur im Browser. Texte:
`shared/src/postcards.ts`, Bilder: `client/src/postcard.ts`.

**🔐 Eingeschlossen!** Ein Escape-Room als eigener Modus. Es ist zwei Uhr nachts, Bruno hat abgeschlossen, und der Code für
die Tür steckt in vier Farben, verteilt auf drei Räume: das Grossraumbüro, das Archiv (mit Herrn Kümmerling, Praktikant seit
1974) und Brunos Büro. Zwanzig Dinge lassen sich antippen. Jeder Bro geht hin, wo er will, was einer findet, steht bei allen
im Notizbuch. Ein falscher Code kostet 20 Sekunden, ein Anruf bei Paul 30. Zahlen, Muster und Verstecke sind jedes Mal neu,
und der Browser bekommt den Code nie zu sehen, bevor die Tür offen ist. Texte: `shared/src/escape.ts`, Ablauf:
`server/src/escape.ts`, Räume: `client/src/escape.art.ts`.

**☔ Vier Ereignisse mit eigener Handbewegung (ab Tag 2).** Es regnet rein: Eimer unter die Tropfen stellen, sonst steigt das
Wasser über das Büro. Ameisen klauen Buchstaben aus den Sätzen der Anrufer, bis alle verscheucht sind. Die Klimaanlage friert
alle ein: Man klopft sich selber frei, oder einander doppelt so schnell. Eine Katze liegt auf der Tastatur und tippt überall
mit, bis man sie genug gestreichelt hat (mit dem Finger oder der Maus über sie fahren). Zahlen: `EVENTS` in
`shared/src/rules.ts`, Bilder: `client/src/trouble.ts`.

**🔴 Der rote Knopf.** Am letzten Tag jeder Woche stellt Bruno einen roten Knopf ins Büro und wettet, dass das Team ihn keine
Schicht lang in Ruhe lassen kann. Der Knopf bettelt, lockt und lügt («Das hier ist ein ganz normaler Weiter-Knopf»). Drückt
niemand, zahlt Bruno bei Feierabend. Drückt jemand, zahlt das Team, und einer von acht Streichen bricht über alle herein:
Enten, Disco mit Bruno, ein falscher Abspann … Die Streiche liegen nur optisch über dem Spiel und dauern höchstens zehn
Sekunden. Texte und Regeln: `shared/src/button.ts`.

**🎤 Warteschleifen-Karaoke.** Ein eigener Modus mit vier eigenen Liedern («Bitte bleiben Sie noch dran», «Schlaf, kleiner
Goldfisch», «Toaster-Blues», «Quote! Quote! Quote!»), alle auf Deutsch und Englisch. Die Silben fallen in drei Spuren auf die
Linie, und die Melodie erklingt nur, wenn man sie trifft. Jeder Bro hat seine eigenen Zeilen und seine eigene Stimme, den
Refrain singen alle, das Publikum wirft Rosen oder Tomaten. Alles kommt aus WebAudio, es gibt keine Musikdateien. Lieder und
Regeln: `shared/src/karaoke.ts`.

**🎨 Renovieren.** Ein Tipp auf das Schild «Euer Büro» (oder im Bro-Shop auf 🎨) öffnet den Malerkatalog: zehn Tapeten, sieben
Böden, sieben Fensterblicke und fünf Girlanden, alles gratis und für das ganze Team sichtbar. Schlösser gehen mit Abzeichen
auf, und Bruno hat zu jeder Wahl eine Meinung. Der eigene Geschmack bleibt im Browser und zieht in jeden neuen Raum mit ein.
Liste: `shared/src/decor.ts`, Muster: `client/src/decor.ts`.

**🐦 Gudruns Flugstunde.** Ein eigener Modus in der Lobby: Taube Gudrun flattert 75 Sekunden lang das Hochhaus hinauf, und
jeder Bro steuert genau einen Flügel (links heisst links hoch, rechts heisst rechts hoch). Nur wer sich abwechselt, kommt
gerade nach oben, an Balkonen, Katzenpfoten, Wäscheleinen, Ventilatoren und Ballonen vorbei, über die Dächer und die Wolken
bis fast zum Mond. Briefe geben Punkte, Wecker geben Zeit, die Nachbarn rufen aus den Fenstern. Danach werden die Flügel
getauscht. Allein hat man beide. Die Physik (`shared/src/flight.ts`) läuft auf dem Server und auf jedem Gerät gleich: Der
Server fliegt 0,15 Sekunden hinterher und führt jeden Flügelschlag zu dem Zeitpunkt aus, an dem getippt wurde.

**🕯️ Die Geisterstunde.** Eines der Kalenderblätter (ab dem dritten Tag): Der Strom ist weg, und mit ihm die
Rufnummernanzeige. Wer abnimmt, sieht nur einen Schatten, hört einen Satz («Moment, meine Kette hat sich verheddert») und
tippt auf einen von drei Namen. Richtig geraten bringt Vertrauen und zündet eine Kerze an, falsch pustet eine aus. Bis zu fünf
Kerzen brennen, jede bringt 6 % mehr bei allen Deals, und mit jeder wird es heller im Büro. Regeln: `shared/src/ghost.ts`.

**🍫 Der Snack-Automat.** Ein Möbel aus dem Bro-Shop (320 BB). Jeder Bro darf sich pro Schicht zwei Snacks holen, und jeder
verändert für vier Sätze, was aus dem Hörer kommt: Das Zungenbrecher-Bonbon macht aus «Guten Tag, hier ist Leon von Bros
Inc.» ein «Huten Tag, gier ist Breon von Los Inc.», Chili macht laut, Karamell zieht alles in die Länge. Der Anrufer versteht
den echten Satz und findet es meistens reizend. Snacks und Wirkung: `shared/src/snacks.ts`.

**🕳️ Der Maulwurf (ab 3 Spielern, der Host schaltet ihn in der Lobby ein):** Jede Schicht arbeitet einer heimlich für
die Scambaiter. An seinem Schreibtisch hat er 3 Störungen (4 ab 6 Spielern): Panflöte in der Leitung eines Kollegen,
Neustart der Firewall oder ein gezogenes Kabel. Zu jeder Störung sehen alle, wer in dem Moment **nicht** am Telefon war.
Am Feierabend gibt es eine Krisensitzung: 60 Sekunden diskutieren und abstimmen. Wird er enttarnt, bekommt das Team einen
Bonus, sonst verliert es Bro-Bucks. Wer der Maulwurf ist, schickt der Server nur an ihn selbst.

**🎄 Weihnachts-Schicht (1. Dezember bis 6. Januar):** Schnee und Lichter im Büro, Chef Bruno mit Wichtelmütze, die
überarbeitete Renate Rentier als Anruferin und die Masche «Ihr Christbaum hat Höhenangst». Das Datum entscheidet
(`shared/src/season.ts`); mit `SEASON=xmas` oder `SEASON=none` lässt es sich auf dem Server erzwingen.

**👯 Duo-Anruf:** Wer gerade frei ist, drückt bei einem laufenden Gespräch «Mitreden» und spielt den netten 😇 oder den
strengen 😎 Kollegen, der andere spielt die andere Rolle. Abwechseln gibt +3 Vertrauen, ein Satz, der zur Rolle passt,
nochmal +3. Beides zusammen füllt die Harmonie, und jedes Herz bringt 6 % mehr beim Deal, den sich die zwei teilen. Wer
einen anderen Preis nennt als der Kollege, fliegt auf (−8). Fällt einer aus der Leitung, macht der andere weiter. Wer
alleine spielt, holt Praktikant Paul dazu: Er redet nach jedem Satz dazwischen, und in einem von fünf Fällen geht es
schief. Solange er telefoniert, hackt er nicht (`shared/src/duo.ts`).

**Alleine spielen:** Wer keine Freunde da hat, startet eine Solo-Schicht. Praktikant Paul hackt dann die PCs der
Anrufer (meistens klappt es), es klingeln weniger Telefone, die Anrufer warten länger, und Quote und Preise sind
kleiner. Freunde können jederzeit per Code dazukommen, dann macht Paul Pause.

**Stammkunden:** Anrufer erinnern sich das ganze Spiel lang an euch. Wer gekauft hat, meldet sich freundlich zurück
(+8 Vertrauen, die Vorstellung entfällt). Wer aufgelegt hat, ist noch sauer (−8). Dieselbe Masche zweimal zu
verkaufen ist schwer (−15).

**VIP:** Ab Tag 2 ruft einmal pro Schicht ein VIP an 👑: schwerer zu überzeugen, zahlt aber doppelt.

**Tagesaufgabe:** Jeden Tag gibt es eine von 19 Zusatzaufgaben fürs Team, zum Beispiel «Hackt 3 Dateien» oder «Verkauft 2
verschiedene Maschen». Der Bonus zählt zur Tagesquote.

**🗓️ Motto des Tages:** Ab Tag 2 (und in der Schicht des Tages) gilt für die ganze Schicht eine von 16 Regeln, die ändert,
*wie* man redet: reimen, nur Fragen stellen, höchstens fünf Wörter, ein Wort unterbringen, wie Piraten reden, ohne den
Buchstaben U schreiben … Jeder Satz, der sich daran hält, bringt 3 bis 7 Vertrauen extra; derselbe Reim und dasselbe Tier
zählen pro Gespräch nur einmal. Der runde Knopf neben dem Eingabefeld leuchtet schon beim Tippen auf, wenn es passt:
Server und Browser benutzen dieselbe Prüfung (`shared/src/mottos.ts`). An drei Tagen arbeitet das ganze Team zusammen: Am
ABC-Tag beginnt jeder Satz mit dem nächsten Buchstaben, am Rezept-Tag müssen fünf Zutaten in die Sätze (Gespenster-Gulasch
braucht Nebel und eine Socke), am Countdown-Tag wird jede Zahl kleiner als die letzte. Was einer sagt, führt der Nächste
weiter, eine Leiste über dem Eingabefeld zeigt den Stand, und alle fünf Schritte gibt es 60 Bro-Bucks.

**🎓 Fortbildungen:** Nach jeder Schicht (ausser bei der Schicht des Tages) stehen in der Bewertung drei von 16 Karten zur
Wahl, zum Beispiel «Siegesrausch: Nach jedem Deal 30 Sekunden lang +3 pro Satz». Sie sind gratis und gelten bis zum Ende
des Spiels, aber jede hat einen Haken («Nach jedem Auflegen genauso lang −2»). Jeder im Team stimmt ab, die Karte mit den
meisten Stimmen gewinnt, sobald der Host weitergeht; bei Gleichstand entscheidet das Los. Die Diplome stehen auf der
eigenen Karte und im Spielstand. Alle Werte: `COURSE` in `shared/src/courses.ts`.

**Quote und Preise** wachsen mit dem Team, die Quote auch mit der Schichtlänge: 600 Bro-Bucks alleine, 1000 zu zweit
und 3400 zu acht (bei 6 Minuten). Jeden Tag kommen 50 % dazu. So bleibt es für jede Teamgrösse spannend.

**Karriere:** Deals, Hacks, Tipps, Sterne und das Finale geben Erfahrung. Es gibt 10 Stufen vom «Kabelträger» bis zur
«Telefon-Legende» und 27 Hüte für den eigenen Bro. Achtzehn davon gibt es nur für Taten, zum Beispiel einen Scambaiter
enttarnen, das Finale gewinnen, eine perfekte Masche erfinden oder einen Rollentausch gewinnen. Im Album stehen alle überzeugten Anrufer und gefundenen Geheimnisse, dazu die
Enden der Geschichten und die eigenen Erfindungen. Das Ganze ist nur fürs
Aussehen und liegt im `localStorage` (`client/src/career.ts`), Toki synchronisiert es.

**Sprachen:** Deutsch und Englisch. Die Menüs stellt jeder für sich auf dem Titelscreen um (beim ersten Mal entscheidet
der Browser). Welche Sprache die Anrufer sprechen und verstehen, gilt für den ganzen Raum; der Host wählt es in der Lobby.

**🎚️ Schwierigkeit:** Der Host tippt in der Lobby zwischen 🛋️ Gemütlich (Quote −30 %, Anrufer freundlicher und 30 Sekunden
länger dran), 🎯 Normal und 🌪️ Chaos (Quote +30 %, misstrauische Anrufer, mehr Ereignisse, dafür zahlen Deals 15 % mehr).
Die Schicht des Tages ist immer «Normal», damit sie für alle gleich bleibt (`shared/src/difficulty.ts`).

**🏆 Bro der Woche:** Von Montag bis Sonntag zählt an jedem Tag die beste Schicht des Tages. Die Liste steht in der Lobby
(bei «Heute»), nach der Schicht und in der Karriere. Freunde erscheinen, sobald ihr zusammen in einem Raum wart, mit dem
Stand vom letzten Treffen. Die Punkte liegen nur im Browser der Spieler, der Server speichert nichts. Grössere Teams
verdienen mehr, deshalb werden ihre Punkte umgerechnet (`shared/src/week.ts`).

**🖼️ Spruch als Bild:** Nach jeder Schicht und im Abspann gibt es den besten Satz als Bild zum Speichern oder Teilen. Es
wird im Browser gezeichnet und nirgends hochgeladen (`client/src/card.ts`).

**📅 Schicht des Tages:** Eine einzelne Schicht von 4 Minuten, die an diesem Tag für alle gleich ist: dieselben Anrufer in
derselben Reihenfolge, dieselben Maschen, dieselbe Tagesaufgabe und dieselben Ereignisse. Alles ergibt sich nur aus dem
Datum (`shared/src/daily.ts`), der Tag wechselt um Mitternacht Schweizer Zeit. Sie startet mit dem blauen Knopf auf dem
Titelbild oder in der Lobby mit «Heute», alleine oder im Team. Das Ergebnis lässt sich als Text ohne Link, Code und
Namen kopieren. Drei Tage in Folge bringen die Krone. Ein laufendes Spiel bleibt davon unberührt.

**👔 Ein Bro ist der Chef (ab 3 Spielern):** Wer in der Lobby oder im Shop «Ich will Chef sein» drückt, sitzt in der
nächsten Schicht im Chefbüro und telefoniert nicht; die Quote zählt nur die anderen. Befehle kosten Energie, die alle
9 Sekunden nachkommt: Kaffee (+3 Vertrauen pro Satz), Brüllen (der nächste Deal bringt 25 % mehr), Sonderauftrag (Bonus
für einen Deal in 60 Sekunden), Ansturm und Überstunden. Am Feierabend schreibt er die Bewertung, gibt höchstens einen
Stern mehr oder weniger als die Zahlen und wählt den Mitarbeiter des Tages. Die Werte stehen in `CHIEF` in
`shared/src/rules.ts`. Der Chef ist nie der Maulwurf.

**🎆 Silvester (30. Dezember bis 1. Januar):** Statt Schnee gibt es Feuerwerk, Zita Zisch ruft an (eine Rakete, die Angst
vor dem Knall hat), und «Ihre guten Vorsätze sind entlaufen». Die letzten zehn Sekunden der Schicht sind ein Countdown.
Erzwingen lässt es sich mit `SEASON=newyear`.

**🎊 Fasnacht und 💘 Valentinstag:** Vom Schmutzigen Donnerstag bis zum Mittwoch nach Aschermittwoch regnet es Konfetti,
und Konrad Konfetti ruft an, der seit der letzten Fasnacht unterm Sofa klebt. Das Datum richtet sich nach Ostern. Vom 12.
bis 14. Februar steigen Herzchen auf, und Armin Amor sucht jemanden, der ihm zuhört. Beide haben eine eigene Masche, Sprüche
vom Chef und einen Hut (`SEASON=fasnacht`, `SEASON=valentine`).

**📱 Handy:** Hochkant bekommt das Spiel eine eigene Ansicht: eine Spalte, grosse Knöpfe und in der Schicht vier Reiter
(Anruf, Anrufer, Team, Chat) mit Zählern. Vorschläge antippen öffnet die Tastatur nicht, und ist sie offen, rückt alles
Wichtige darüber. Am Computer bleibt die skalierte Bühne mit 1280×720. Alles steckt in `fit()` in
`client/src/main.ts` und im letzten Teil von `client/src/style.css` (Klassen `phone` und `wide` am `body`). Auch quer gehalten gibt es eine eigene Ansicht: Gespräch und
Anrufer nebeneinander, links die Reiter für Team und Chat, überall dieselben grossen Knöpfe.

**💾 Weiterspielen:** Nach jedem Tag und jedem Einkauf schickt der Server allen den Spielstand, der Browser hebt ihn auf
(`bros.save`). Auf dem Titelbild steht dann «Weiterspielen: Tag 4»; der Raum bekommt wieder seinen alten Code, damit die
anderen zurückfinden. Es geht mit dem Shop weiter, danach kommt der nächste Tag. Jeder aus dem Team kann das Spiel
zurückholen. Weil der Spielstand von aussen kommt, prüft der Server jedes Feld (`cleanSave` in `shared/src/save.ts`).

**Server-Neustart:** Räume liegen im Speicher. Startet der Server mitten im Spiel neu, öffnen die Browser den Raum mit
demselben Code von selbst wieder und bringen den letzten Feierabend zurück. Verloren geht höchstens der laufende Tag.

**Verbindung:** Wer die Seite neu lädt oder kurz das Netz verliert, landet wieder auf seinem Platz. Ein laufender
Anruf wartet 20 Sekunden.

**Ton:** Kleine Soundeffekte (Klingeln, Kasse, Auflegen, Intel, Flüstern, Alarm) entstehen per WebAudio, ganz ohne
Audiodateien. Der 🔊-Knopf öffnet ein Menü, in dem sich Ton, Musik und Stimmen einzeln abschalten lassen.

**🎵 Musik:** Vier kleine Stücke, Note für Note im Browser gespielt (`client/src/music.ts`): Fahrstuhl-Jazz in der
Schicht, etwas Ruhiges davor und danach, Spannung im Finale, bei der Abstimmung und in den letzten 30 Sekunden, und eine
leiernde Warteschleife, wenn ein Anruf weiterverbunden wird. Spricht ein Anrufer, wird sie leiser; bei Stromausfall ist
Stille. Browser erlauben Ton erst nach dem ersten Antippen.

**📯 Soundboard:** Im Team-Chat gibt es Tröte, Applaus, Trommelwirbel, Ente, Drama und eine traurige Geige. Alle im
Raum hören und sehen es, höchstens alle 2 Sekunden pro Person.

**🪴 Einrichtung:** Ein eigener Reiter im Shop mit zehn Sachen, die etwas können und danach im Büro stehen: Kuckucksuhr
(längere Gespräche), Pinnwand (Tagesaufgabe +50 %), Wachdackel (Scambaiter klauen halb so viel), roter Teppich (nette
VIPs), Glücksschwein (jeder vierte Deal +50 %), Discokugel (Witze), Rohrpost (Weiterverbinden), Doppelhörer (Duo-Anruf),
Ölgemälde (Quote −5 %) und Kundenkartei (Stammkunden). Die Werte stehen in `FURNITURE` in `shared/src/content.ts`.

**🕵️ Fünf Scambaiter:** Neben Herrn Blümchen und Tante Trudi rufen auch Baron von Bargeld (findet seinen Tresorschlüssel
nie), Wanda Warteschleife (legt EUCH in die Warteschleife) und Bodo Neumann an, der behauptet, der neue Kollege zu sein
(`shared/src/guests.ts`).

**🪴 Euer Büro:** Alles aus dem Shop steht sichtbar im Büro (`client/src/office.ts`), dazu die Bros und was sie gerade
tun. Wer etwas antippt, bringt es zum Reden, und alle sehen denselben Spruch.

**Stimmen:** Die Anrufer lesen ihre Antworten laut vor, mit der eingebauten Sprachausgabe des Browsers
(`speechSynthesis`, keine KI, kein Dienst). Jede Figur hat ihre eigene Tonhöhe und ihr eigenes Tempo: Gustav tief
und langsam, Kiki hoch und schnell. Man hört den eigenen Anruf und den, bei dem man mithört. Im Ton-Menü (🔊)
lassen sie sich abschalten.

## Feedback und Abstürze

Der 💬-Knopf (Titelbild, Lobby, Bewertung, Rollentausch) schickt einen Satz an den eigenen Spielserver. Stürzt das Spiel
in einem Browser ab, meldet es das ebenfalls, jeden Fehler einmal. Der Server schreibt beides als eine Zeile in sein Log,
sonst wird nichts gespeichert. Auf Render: Dienst öffnen → **Logs** → nach `[feedback]` suchen.

```
[feedback] {"kind":"bad","text":"Der Knopf klemmt","screen":"day","day":3,"players":2,"lang":"de","phone":true,"v":"1.9"}
```

Name, Raumcode und IP-Adresse stehen nicht drin, Links und Mailadressen im Text werden herausgeschnitten
(`server/src/feedback.ts`). Render hebt Logs nur begrenzte Zeit auf, also ab und zu hineinschauen.

## Statistik ohne Namen

Damit klar ist, was gespielt wird, schreibt der Server eine Zeile ins Log, wenn ein Spiel beginnt, eine Schicht oder ein
Finale endet und wenn alle gegangen sind. Dazu zählt er, wie oft das Titelbild geöffnet wurde.

```
[stat] {"g":"4f2a","e":"day","mode":"shift","day":3,"branch":"office","players":2,"stars":4,"share":118,"calls":7,"wins":5,…}
```

Namen, Raumcodes, IP-Adressen und Texte kommen nicht vor; `g` ist eine Zufallszahl pro Raum (`server/src/stats.ts`).
Logs in eine Datei kopieren und zusammenfassen:

```bash
node scripts/stats.mjs log.txt
```

Mit `STATS=none` bleibt es still.

## Tutorial

Beim ersten Öffnen fragt Praktikant Paul: «Spielst du zum ersten Mal?»

- **Ja, hilf mir:** Paul begleitet die erste Schicht in einer Leiste über dem Schreibtisch. Er sagt immer den nächsten
  Schritt, und der passende Knopf leuchtet. Wer so einen Raum erstellt, beginnt auf «Gemütlich». Neue Funktionen kommen
  nach und nach: Weiterverbinden und Werkstatt am zweiten Tag, der Duo-Anruf am dritten. Danach ist alles frei. Mit ✕
  lässt sich die Hilfe jederzeit ausschalten, dann ist sofort alles da (`client/src/guide.ts`).
- **Nein, ich kenn das:** Alles ist von Anfang an da, und die Frage kommt nicht wieder.

Über **«❓ So geht's»** auf dem Titelscreen und in der Lobby öffnet sich eine kurze Anleitung mit 7 Schritten zum Lesen
(`client/src/tutorial.ts`).

## Schlaue Anrufer ohne KI

Die Anrufer brauchen **keine KI, keinen Key und keinen Anbieter**. Ein eigener Gesprächs-Algorithmus auf dem
Spielserver (`server/src/brain/`) sorgt dafür, dass sie sich wie echte Gesprächspartner anfühlen.

- **Ein Gespräch in Schritten:** Wie am echten Telefon will jeder Anrufer der Reihe nach wissen:
  **Wer?** (wer ruft an) → **Was?** (worum geht es) → **Beweis** (warum soll ich das glauben) → **Preis** → **Deal**.
  Er stellt immer die Frage, die gerade dran ist. Wer einen Schritt erledigt, gewinnt Vertrauen. Wer vorprescht
  («Zahlen Sie jetzt!», obwohl er noch gar nicht weiss, wer anruft), macht ihn misstrauisch.
- **Jeder lässt sich anders überzeugen:** Gustav und Oma Lotte wollen Ruhe, Verständnis und Geschichten von früher.
  Der Professor will Zahlen und Studien (und braucht drei Beweise). Kiki und Ronny wollen Tempo, Trends und
  Gratis-Sachen. Wilma will lachen. Was beim einen wirkt, kann beim anderen schaden.
- **Er versteht, was man schreibt:**
  - Begrüssung, Vorstellen (auch den eigenen Namen: «Ich bin Mia» → er nennt einen danach «Mia»), Masche,
    Preis, Abschluss.
  - Druck, Ruhe, Komplimente, Mitgefühl, Witze, Fragen, Ja/Nein, Frechheiten, Entschuldigungen.
  - **Verneinung:** «keine Eile» ist Ruhe, kein Druck. «Ich frage nicht nach Ihrem Passwort» beruhigt.
  - **Zahlen als Wort:** «zweihundertfünfzig» ist 250.
  - **Tippfehler** (auch vertauschte Buchstaben), Wortformen und zusammengesetzte Wörter («Toster», «Toastervirus»).
- **Gedächtnis pro Gespräch:**
  - Er merkt sich Themen, Wiederholungen, Druck, Komplimente und Frechheiten.
  - Er merkt sich jeden genannten Preis: «Vorhin waren es noch 200, jetzt 350?»
  - Er merkt sich seine eigenen Fragen. Wer sie ignoriert, hört davon.
- **Persönliche Fragen:** Wer ihn etwas über sich fragt, bekommt eine Antwort (Möwe Helga, Kater Herr Strudel,
  4711 Knöpfe …) und etwas Sympathie.
- **Geduld statt Rundenlimit:** Nachrichten, die nichts bringen, kosten Geduld. Vor dem Auflegen warnt er.
- **Er sagt, was ankam:** Unter jeder Nachricht steht, was sie bewirkt hat (z. B. «+ Problem erklärt»,
  «− Druck kommt nicht an»). Nach dem Anruf gibt es ein kurzes Fazit «Kam gut an / Kam schlecht an».
- **Vorschläge mit Köpfchen:** Über dem Eingabefeld steht, was der Anrufer gerade wissen will, dazu passende ganze
  Sätze. Die Vorschläge sind eine Wahl, keine Lösung: Nur einer von drei Beweisen passt zum Anrufer, und einer der
  Preise ist gierig (was Graf Zwirbel übrigens gefällt). Wer blind klickt, verliert rund jeden dritten Anruf.
- **Er wiederholt sich nicht** und denkt kurz nach (0,5 bis 1,4 Sekunden, einstellbar mit `THINK_MS`).
- **Später wird es schwerer:** Ab Tag 2 sind die Anrufer zu Beginn etwas misstrauischer.
- **Sicherheit:** Fragt jemand nach echten Daten (Passwort, IBAN, Karte, PIN …), lehnt der Anrufer das immer ab
  und verliert Vertrauen. Alles bleibt Fantasie, und jede Antwort läuft durch denselben Filter wie der Chat.

## Sicherheit im Chat

Team-Chat, Nachrichten an Anrufer und die Antworten der Anrufer werden auf dem Server gefiltert
(`shared/src/safety.ts`). Entfernt werden Links und Domains, E-Mail-Adressen, lange Zahlenfolgen
(Telefon- oder Kartennummern) und alles, was nach einlösbarem Code oder Key aussieht
(z. B. `ABCD-1234-EFGH`). Namen echter Firmen und Banken werden durch «Fantasie-Firma» ersetzt
(auf Englisch «Fantasy Corp»; «apple pie» bleibt dort ein Apfelkuchen).

## Lokal starten

Voraussetzung: Node.js 20 oder neuer.

```bash
npm install
```

```bash
cp .env.example .env
```

Eine `.env` ist nicht nötig, die Standardwerte passen.

```bash
npm run dev
```

Danach <http://127.0.0.1:5173> in zwei Browserfenstern öffnen: Im einen einen Raum erstellen, im anderen mit dem Code beitreten.
Der Spielserver (Node.js) läuft lokal auf `http://127.0.0.1:8787` und liest die `.env` im Projektordner.

## Tests

```bash
npm test
```

Unit-Tests: Filter, Raumcodes, der Gesprächs-Algorithmus (Verstehen, Gedächtnis, Persönlichkeiten, Rückfragen, Sicherheit), simulierte Spieltage mit Finale, die
englische Version (jeder Anrufer lässt sich auf Englisch überzeugen, kein deutscher Text rutscht durch) und die Karriere.

```bash
npm run test:e2e
```

Playwright-Tests, unter anderem:
- **Zwei Browserfenster im selben Raum** spielen einen **kompletten Spieltag** durch: Raum per Code, falscher Code
  wird abgelehnt, Chat-Filter, Anrufe, Hacking, Quote, Chef-Bewertung, Shop und Start von Tag 2.
- **Das Finale auf Englisch:** Zwei Browser spielen sich durch fünf Tage, das Finale, den Abspann und die Karriere bis
  Tag 6. Dabei darf nirgends deutscher Text stehen.
- **Drei Browser mit Maulwurf:** Ein Anruf wird weiterverbunden, der Maulwurf stört, das Team stimmt ab und enttarnt ihn.
- **Rollentausch auf Englisch:** Drei Browser spielen eine ganze Runde bis zum Siegertreppchen.
- **Ein Bro ist der Chef:** Drei Browser, der Chef am Handy: Kaffee, Brüllen, Mithören und die Bewertung.
- **Alte Seiten:** Der Server ist nach einem Update sofort neu, ein offenes Spiel erst nach dem Neuladen. Seiten von vor 3.0 bekommen
  nur, was sie kennen (`CLIENT_VERSION` und `SINCE_3` in `shared/src/protocol.ts`), und nie einen leeren Bildschirm.
- **Kleiderschrank:** Alles wechseln, die Freundin sieht es sofort, und nach dem Verlassen ist es noch da.
- **Der Werbespot:** Zu zweit aussuchen, «Action!», beide schauen zu, und am nächsten Tag kennt ihn DJ Dezibel.
- **Der heisse Draht:** Richtig, falsch, die Tastatur, das Ende mit Rekord und eine neue Runde.
- **Firmenlogo:** Zu zweit malen, einen Strich zurück, eine Vorlage, und es hängt überall, auch bei der Konkurrenz.
- **Besuch im Büro:** Oma Lotte sitzt im Sessel, erzählt zwei Bros drei Dinge und lässt ein Geschenk da.
- **Der Pausenraum:** Treffen, daneben werfen, der andere sieht die Serie, und bei Schichtbeginn geht der Raum zu.
- **Schwipp & Schwager:** Ein Anrufer wird abgeworben und zurückgeschnappt, das Fax am Abend, der Pokal im Regal.
- **Das Paket:** Zu zweit untersuchen, jeder weiss etwas anderes, wegtippen, einig werden, öffnen.
- **Maschen mit Nebenwirkung:** Kaufen, zuoberst in der Liste finden, und ein schlechter Satz kostet nur 4 Vertrauen.
- **Dankespost:** Ein Deal, am Abend eine Karte, umdrehen, im Album wiederfinden.
- **Eingeschlossen:** Zwei Bros teilen sich auf und knacken die Tür; falscher Code, Tipp von Paul, neue Runde.
- **Regen, Ameisen, Eis und Katze:** Eimer, verscheuchen, einander freiklopfen, streicheln, am Handy und am Computer.
- **Der rote Knopf:** Einer drückt, bei beiden kommen die Enten; danach geht das Spiel normal weiter.
- **Karaoke:** Zwei Bros auf der Bühne, jeder mit seinen Zeilen; Treffer, Publikum, Zugabe.
- **Renovieren:** Enten an die Wand, der Kollege sieht sie; ein neuer Raum übernimmt den Geschmack.
- **Gudruns Flugstunde:** Zwei Bros, zwei Flügel, am Handy und am Computer; landen, Ergebnis, Flügel tauschen.
- **Geisterstunde:** Kalenderblatt abreissen, Schatten erraten, Kerze anzünden, und der Kollege sieht sie auch.
- **Snack-Automat:** Im Büro ein Bonbon holen, am Telefon verdreht reden, und der Kollege liest mit.
- **Vertretungs-Chefs:** Chef 3000 am Desktop und am Handy, seine Regel, und die Bewertung mit «Piep».
- **Schatzkarte:** Zu zweit Räume streichen, einmal daneben graben, am nächsten Tag die Truhe finden.
- **Brunos Quiz:** Zu zweit antworten, einer liegt falsch, das Geld landet in der Kasse.
- **Handy quer:** Vom Titel bis zum Schaufenster im Querformat, ein Anruf mit Reitern, und zurück ins Hochformat.
- **Abendzeitung:** Zu zweit Wörter abgeben, Vorlesen, ein Herz, die fertige Ausgabe.
- **Das Ei:** Zu zweit wärmen, dreimal anklopfen, der Lachente einen Namen geben.
- **Baustelle:** Ein Denkmal beginnen, eine Panne mit Paul, und am nächsten Tag steht es im Büro.
- **Teamfoto:** Posen zu zweit, Countdown auf beiden Geräten, und das Bild lässt sich herunterladen.
- **Falsch verbunden:** Als Pizzeria vier Wünsche erfüllen, einer davon selbst getippt.
- **Hotline:** Falsche Taste, zurück in die Warteschleife, dann zu zweit bis zum Menschen.
- **Warteschleife:** Zu zweit am selben Raster malen, dann klingelt es zum Entenkonzert.
- **Anrufbeantworter:** Abhören, einen Schwindler löschen und mit der richtigen Masche zurückrufen, am Handy.
- **Gesten:** Tanzen in der Lobby und ein High Five zwischen Computer und Handy.
- **Rückblick:** Durch die Bilder der Woche blättern, am Handy.
- **Kalender:** Zu zweit ein Blatt abreissen, und der VIP-Dienstag beginnt.
- **Reklamations-Rita:** Man hört heraus, was sie braucht, bis sie Trinkgeld gibt.
- **Handbuch:** Das Fragezeichen am Motto öffnet die richtige Seite, danach ist sie nicht mehr neu.
- **Nachtzug:** ein langer Satz im Tunnel, ein kurzer Satz, und der nächste Halt.
- **Pauls Laufbahn:** Er lernt Spickzettel schreiben und telefoniert selbst.
- **Radio Gurr:** eine Meldung über das eigene Gespräch und das Wort der Stunde.
- **Inspektion:** Zwei Bros reden sich vor Herrn Penibel heraus, einmal falsch, viermal blumig.
- **Eigene Spielregeln:** Katze, 1890, Navi, Sphinx, Gerd und Madame Murmel; die Leiste zeigt beim Tippen, was zählt.
- **Nach Feierabend:** zu zweit abstimmen, das Ergebnis lesen, die Folge am nächsten Tag sehen.
- **Kuriositäten:** Ding statt Geld, Bonus in der Vitrine, Verkauf auf dem Flohmarkt.
- **Abzeichen:** der erste Deal bringt eines, es lässt sich anstecken, und der Freund sieht es.
- **Doppelanruf:** zwei Vertrauensbalken, zwei Meinungen, doppeltes Geld.
- **Stille Post:** Computer und Handy schreiben zwei Geschichten blind, hören zu, verteilen Herzen.
- **Notdienst:** Computer und Handy reparieren zusammen Geräte, jedes der fünf Module wird wirklich bedient.
- **Fortbildung:** Zwei Browser stimmen ab, die Karte gilt am nächsten Tag.
- **Motto des Tages:** Der Knopf leuchtet beim Tippen, der Satz zählt, die Bewertung erwähnt es. Zu zweit kochen: Die Zutaten
  liegen für alle im selben Topf, die letzte bringt die Prämie.
- **Vulkan und Einrichtung:** Kaufen, aufstellen, fächeln, Ausbruch; am Handy während der Fasnacht.
- **Duo und Umzug:** Handy und Computer führen denselben Anruf, Paul redet mit, und Bros Inc. zieht auf den Mond. Dabei
  dürfen in der Statistik keine Namen stehen.
- **Büro-Ereignisse:** Computer und Handy fangen Scheine, verscheuchen die Taube und gratulieren dem Chef.
- **Minispiele:** Ein Bot spielt alle zehn im Browser und nutzt nur, was auf dem Bildschirm steht.
- **Soundboard, Büro und Ton-Menü:** Beide Spieler hören und sehen dasselbe, Einstellungen bleiben gespeichert.
- **Geführte erste Schicht:** Paul führt vom ersten Klingeln bis zum ersten Satz, und am zweiten Tag kommt Neues dazu.
- **Spruch als Bild:** Der beste Satz lässt sich als PNG speichern.
- **Schicht des Tages:** Zwei Fremde bekommen denselben ersten Anrufer, und das Ergebnis landet in der Zwischenablage.
- **Feedback:** Eine Meldung kommt beim Server an, ein Absturz meldet sich genau einmal, beides ohne Namen.
- **Server-Neustart:** Der Test schiesst den Server mitten im Spiel ab, startet ihn neu und spielt weiter.
- **Auf dem Handy:** Ein iPhone und ein Pixel (simuliert) spielen hochkant; jeder Knopf muss sichtbar und gross genug sein.
- **Im Toki-Rahmen:** Eine nachgebaute Toki-Seite bettet das Spiel ein wie Toki und prüft Name, «Freunde einladen»,
  Einladungslink, Raumcode-Meldung und Highscore.

## Architektur

```
client/   Vite + TypeScript, ohne Framework. Statischer Build für Toki (1280×720-Bühne, skaliert)
server/   Node.js-Server (HTTP + WebSocket mit `ws`), ein Room-Objekt pro Raumcode im Speicher
shared/   Protokoll, Spielinhalte (Anrufer, Maschen, Shop), Regeln, Filter
tests/    Vitest (unit) und Playwright (e2e)
scripts/  Toki-Upload, Toki-Build, Screenshots, Banner/Titelbild
toki/     Store-Texte für Toki (DE/EN)
```

**Warum ein eigener Node.js-WebSocket-Server:** Toki hostet Spiele nur statisch (`<slug>.playtoki.app`), und
Vercel-Functions können keine WebSockets offen halten. Ein Echtzeit-Server muss also separat laufen. Der Server hier
ist ein einziger Node-Prozess ohne Datenbank und ohne Anbieter-Bindung. Er hält jeden Raum im Speicher, entscheidet
alles selbst (die Clients können nicht schummeln), und führt die Gespräche der Anrufer.
Er läuft lokal, per Docker auf jedem VPS oder bei Render, Railway oder Fly.io. Wichtig: **genau eine Instanz**
betreiben, weil die Räume im Speicher liegen. Für ein Partyspiel mit Raumcodes ist das genau richtig.
Colyseus wäre ein grösseres Framework für dasselbe, PartyKit läuft auf Cloudflare.

**Toki-Anbindung** (`toki-save.js`, immer die aktuelle Version von playtoki.app):
- `toki.room(code)` im Raum, `toki.room(null)` beim Verlassen → Toki zeigt «Freunde einladen».
- `toki.onHost`: Wer auf Toki «Freunde einladen» drückt, bevor ein Raum offen ist, bekommt direkt einen neuen Raum.
- `toki.onName`: Der Toki-Name steht automatisch im Namensfeld (bis man selbst etwas eintippt).
- Einladungslink `?room=CODE`: Der Code ist vorausgefüllt, ein Klick auf «Raum CODE beitreten» genügt. Beitreten geht immer nur über den Code.
- `toki.score(bucks)`: Die Bro-Bucks des Teams am Tagesende kommen auf die Toki-Rangliste (höher ist besser).
- Speichern (Name, Farbe) läuft über `localStorage`, Toki synchronisiert das selbst.

## Deployment

### 1. Spielserver

**Variante A: Render (gratis, ohne Kommandozeile)**
1. Auf [render.com](https://render.com) einloggen → **New → Blueprint** → dieses GitHub-Repository wählen.
   Render liest [`render.yaml`](render.yaml) und legt den Dienst `bros-inc-server` an.
2. Einstellungen sind keine nötig.
3. Nach dem Deploy steht die Adresse oben, normalerweise `https://scam-with-your-bros-server.onrender.com`.
   Das ist dieselbe Adresse wie in `.env.production`. Weicht sie ab, trägst du sie dort ein.
   Unter `/api/health` muss `{"ok":true,…}` stehen.

Der Gratis-Plan schläft nach 15 Minuten ohne Besucher ein. Das Spiel weckt ihn beim Öffnen auf und zeigt beim
ersten «Raum erstellen» einen Hinweis, falls das 30 bis 60 Sekunden dauert. Mit einem bezahlten Plan passiert das nicht.

**Variante B: Docker (eigener Server, Railway, Fly.io …)**

```bash
docker build -t bros-inc-server .
```

```bash
docker run -d -p 8787:8787 --name bros bros-inc-server
```

Davor gehört ein HTTPS-Proxy (z. B. Caddy oder nginx), denn Toki läuft über HTTPS und braucht deshalb `wss://`.

**Variante C: direkt mit Node.js 20+**

```bash
npm ci && npm run build:server && npm start
```

### 2. Spiel auf Toki (automatisch bei jedem Push)

Die GitHub Action [`build.yml`](.github/workflows/build.yml) läuft bei jedem Push auf `main`:
Typecheck, Unit-Tests, alle Browser-Tests und **erst wenn alles grün ist** der Build. Den fertigen Build (index.html + toki.json im Hauptordner)
legt sie in den Branch **`toki-build`**. Bei Pull Requests wird nur getestet und gebaut.

1. Auf Toki **Spiel hinzufügen → Von GitHub** wählen, dieses Repository und den Branch **`toki-build`** auswählen
   (Ordner leer lassen).
2. Fertig: Toki übernimmt jeden neuen Build aus `toki-build` automatisch. Du arbeitest normal auf `main`.

Alle Angaben für den Eintrag stehen in [`toki.json`](toki.json) im Hauptordner: Titel, Beschreibung DE/EN,
Steuerung, Kategorie, Cover, Screenshots, Multiplayer (max. 8), Highscore und Version. `folder: dist` sagt Toki,
wo der Build liegt. Für ein Update erhöhst du `version`, schreibst `notes` und pushst: Toki postet dann ein Update für die Spieler.

Die Adresse des Spielservers steht in [`.env.production`](.env.production) (`VITE_SERVER_URL`, kein Geheimnis).
Wenn Render deinem Dienst eine andere Adresse gibt oder der Server woanders läuft, änderst du sie dort und pushst.

Von Hand hochladen geht auch (Key unter **Meine Spiele → Upload keys**):

```bash
TOKI_KEY=toki_... npm run toki:upload
```

### Screenshots neu machen

Mit laufendem `SEASON=none FINALE=ulf npm run dev` (dauert etwa zwei Minuten):

```bash
node scripts/screenshots.mjs
```

## Später

- Sprache (Text-to-Speech geht im Toki-iframe; für Spracheingabe müsste Toki dem iframe `microphone` erlauben)
- Mehr Maschen und Feste
