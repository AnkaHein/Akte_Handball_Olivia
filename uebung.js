"use strict";

/* Übungen für Englisch und Deutsch (ohne Ton).
   Aufgabenarten:
   - "choice": eine Antwort antippen (Wort, Bild, Farbe, Zahl, Buchstabe, Satz)
   - "bauen":  Buchstaben oder Silben der Reihe nach antippen
   Fehler: 1. "Nochmal", 2. Tipp (richtige Antwort leuchtet), 3. Lösung wird gezeigt. */
(function () {
  // Name und Anreden für diese App
  const P = /*PERSON*/ {
    N: "Olivia", Detektiv: "Detektivin",
    sie: "sie", Sie: "Sie", ihr: "ihr", Ihr: "Ihr", ihre: "ihre", ihren: "ihren"
  }; /*ENDE*/
  const T = s => s.replace(/\{(\w+)\}/g, (m, k) => P[k] !== undefined ? P[k] : m);

  const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  function shuffle(a) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const pick = (a, n) => shuffle(a).slice(0, n);

  // Strenges Hin-und-Her (ABAB…) vermeiden: die Reihenfolge soll unregelmäßig sein.
  function isAbab(t) {
    if (t.length < 4) return false;
    for (let i = 0; i < t.length; i++) {
      if (i + 1 < t.length && t[i] === t[i + 1]) return false;
      if (i + 2 < t.length && t[i] !== t[i + 2]) return false;
    }
    return true;
  }
  function mischeTypen(t) {
    let x, n = 0;
    do { x = shuffle(t); n++; } while (isAbab(x) && n < 100);
    return x;
  }
  // Wörter/Dinge: dasselbe nicht zweimal direkt hintereinander
  function ohneNachbarn(liste, key) {
    let x, n = 0;
    do { x = shuffle(liste); n++; } while (x.some((e, i) => i && key(e) === key(x[i - 1])) && n < 200);
    return x;
  }

  /* ================= ENGLISCH ================= */
  const FARBEN = [
    { en: "red", css: "#E53935" }, { en: "blue", css: "#1E88E5" },
    { en: "yellow", css: "#FDD835" }, { en: "green", css: "#43A047" },
    { en: "orange", css: "#FB8C00" }, { en: "purple", css: "#8E24AA" },
    { en: "brown", css: "#6D4C41" }, { en: "black", css: "#212121" }
  ];
  const ZAHL_EN = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
    "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
  const TIERE = [
    { en: "dog", e: "🐶", a: "a" }, { en: "cat", e: "🐱", a: "a" }, { en: "bird", e: "🐦", a: "a" },
    { en: "fish", e: "🐟", a: "a" }, { en: "horse", e: "🐴", a: "a" }, { en: "cow", e: "🐮", a: "a" },
    { en: "pig", e: "🐷", a: "a" }, { en: "rabbit", e: "🐰", a: "a" }, { en: "frog", e: "🐸", a: "a" }, { en: "mouse", e: "🐭", a: "a" }, { en: "bear", e: "🐻", a: "a" },
    { en: "monkey", e: "🐵", a: "a" }, { en: "lion", e: "🦁", a: "a" }, { en: "elephant", e: "🐘", a: "an" },
    { en: "sheep", e: "🐑", a: "a" }
  ];

  const DINGE = ["ball", "shirt", "bag", "cap", "book"];

  function farbenAufgaben() {
    let typen, farben, n = 0;
    do {
      typen = mischeTypen(["w2f", "w2f", "w2f", "w2f", "f2w", "f2w", "f2w", "f2w", "satz", "satz", "satz", "satz"]);
      farben = ohneNachbarn(FARBEN.concat(pick(FARBEN, 4)), f => f.en);
      n++;
    } while (n < 300 && new Set(farben.map((f, i) => typen[i] + f.en)).size < 12);
    return farben.map((f, i) => {
      const andere = shuffle(FARBEN.filter(x => x !== f));
      if (typen[i] === "w2f") {
        return {
          art: "choice", frage: "Tippe auf die richtige Farbe.",
          anzeige: { k: "wort", t: f.en },
          opts: shuffle([f, ...andere.slice(0, 3)]).map(x => ({ k: "farbe", t: x.css, richtig: x === f })),
          log: "Farbe lesen: " + f.en
        };
      }
      if (typen[i] === "f2w") {
        return {
          art: "choice", frage: "Welche Farbe ist das?",
          anzeige: { k: "farbe", t: f.css },
          opts: shuffle([f, ...andere.slice(0, 2)]).map(x => ({ k: "wort", t: x.en, richtig: x === f })),
          log: "Farbe sehen: " + f.en
        };
      }
      const ding = DINGE[rnd(0, DINGE.length - 1)];
      return {
        art: "choice", kontext: "The " + ding + " is " + f.en + ".", frage: "Welche Farbe hat es?",
        opts: shuffle([f, ...andere.slice(0, 3)]).map(x => ({ k: "farbe", t: x.css, richtig: x === f })),
        log: "Farbe im Satz: The " + ding + " is " + f.en
      };
    });
  }

  function zahlOptionen(n, min, max, anzahl) {
    const kand = [];
    for (let d = min; d <= max; d++) if (Math.abs(d - n) >= 2 && d % 10 !== n % 10) kand.push(d);
    return shuffle([n, ...pick(kand, anzahl - 1)]);
  }

  function zahlenAufgaben() {
    const typen = mischeTypen(["w2z", "w2z", "w2z", "z2w", "z2w", "z2w", "zaehle", "zaehle", "reihe", "reihe", "rechne", "rechne"]);
    const zahlen = ohneNachbarn([5, 1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20], n => n).slice(0, 12);
    return typen.map((typ, i) => {
      let n = zahlen[i];
      if (typ === "zaehle") n = rnd(1, 10);
      if (typ === "reihe") n = rnd(4, 20);
      if (typ === "rechne") n = rnd(3, 10);
      const max = n > 10 ? 20 : 10, min = n > 10 ? 11 : 1;
      const w = ZAHL_EN[n];
      if (typ === "w2z") {
        return {
          art: "choice", frage: "Tippe auf die richtige Zahl.",
          anzeige: { k: "wort", t: w },
          opts: zahlOptionen(n, min, max, 4).map(x => ({ k: "zahl", t: String(x), richtig: x === n })),
          log: "Zahl lesen: " + w + " (" + n + ")"
        };
      }
      if (typ === "z2w") {
        return {
          art: "choice", frage: "Welches Wort passt zur Zahl?",
          anzeige: { k: "zahl", t: String(n) },
          opts: zahlOptionen(n, min, max, 3).map(x => ({ k: "wort", t: ZAHL_EN[x], richtig: x === n })),
          log: "Zahl sehen: " + n + " (" + w + ")"
        };
      }
      if (typ === "zaehle") {
        return {
          art: "choice", frage: "Wie viele Bälle siehst du?",
          anzeige: { k: "baelle", t: n },
          opts: zahlOptionen(n, 1, 10, 3).map(x => ({ k: "zahl", t: String(x), richtig: x === n })),
          log: "Bälle zählen: " + n + " (" + w + ")"
        };
      }
      if (typ === "reihe") {
        const s = n - 3;
        const folge = [s, s + 1, s + 2].map(x => ZAHL_EN[x]).join(", ") + ", ?";
        return {
          art: "choice", kontext: folge, frage: "Welche Zahl kommt als Nächstes?",
          opts: zahlOptionen(n, Math.max(1, n > 10 ? 11 : 1), n > 10 ? 20 : 10, 3).map(x => ({ k: "wort", t: ZAHL_EN[x], richtig: x === n })),
          log: "Zahlenreihe: " + folge.replace("?", ZAHL_EN[n])
        };
      }
      // rechne: kleine Plus-Aufgabe mit englischen Zahlwörtern
      const a = rnd(1, n - 1), b = n - a;
      return {
        art: "choice", kontext: ZAHL_EN[a] + " + " + ZAHL_EN[b] + " = ?", frage: "Was kommt heraus?",
        opts: zahlOptionen(n, 1, 10, 3).map(x => ({ k: "zahl", t: String(x), richtig: x === n })),
        log: "Zahl-Plus: " + ZAHL_EN[a] + " + " + ZAHL_EN[b] + " = " + ZAHL_EN[n]
      };
    });
  }

  function tiereAufgaben() {
    const typen = mischeTypen(["b2w", "b2w", "b2w", "w2b", "w2b", "w2b", "satz", "satz", "satz", "jn", "jn", "jn"]);
    const tiere = ohneNachbarn(TIERE.concat(pick(TIERE, 0)), t => t.en).slice(0, 12);
    return typen.map((typ, i) => {
      const t = tiere[i];
      const andere = shuffle(TIERE.filter(x => x !== t));
      if (typ === "b2w") {
        return {
          art: "choice", frage: "Welches Tier ist das?",
          anzeige: { k: "emoji", t: t.e },
          opts: shuffle([t, ...andere.slice(0, 2)]).map(x => ({ k: "wort", t: x.en, richtig: x === t })),
          log: "Tier sehen: " + t.en
        };
      }
      if (typ === "w2b") {
        return {
          art: "choice", frage: "Tippe auf das richtige Tier.",
          anzeige: { k: "wort", t: t.en },
          opts: shuffle([t, ...andere.slice(0, 3)]).map(x => ({ k: "emoji", t: x.e, richtig: x === t })),
          log: "Tier lesen: " + t.en
        };
      }
      if (typ === "satz") {
        return {
          art: "choice", kontext: "I see " + t.a + " " + t.en + ".", frage: "Welches Tier ist es?",
          opts: shuffle([t, ...andere.slice(0, 3)]).map(x => ({ k: "emoji", t: x.e, richtig: x === t })),
          log: "Tier im Satz: I see " + t.a + " " + t.en
        };
      }
      // jn: passt der Satz zum Bild?
      const stimmt = Math.random() < 0.5;
      const genannt = stimmt ? t : andere[0];
      return {
        art: "choice", anzeige: { k: "emoji", t: t.e },
        kontext: "It is " + genannt.a + " " + genannt.en + ".", frage: "Stimmt das?",
        opts: [{ k: "wort", t: "Ja", richtig: stimmt }, { k: "wort", t: "Nein", richtig: !stimmt }],
        log: "Ja/Nein Tier: It is " + genannt.a + " " + genannt.en + " (Bild: " + t.en + ")"
      };
    });
  }

  function englischMix() {
    const quellen = mischeTypen(["f", "f", "f", "f", "z", "z", "z", "z", "t", "t", "t", "t"]);
    const f = pick(farbenAufgaben(), 4), z = pick(zahlenAufgaben(), 4), t = pick(tiereAufgaben(), 4);
    const q = { f, z, t };
    return quellen.map(k => q[k].pop());
  }

  /* ================= DEUTSCH ================= */
  const WOERTER = [
    { w: "Ball", e: "⚽" }, { w: "Tor", e: "🥅" }, { w: "Schuh", e: "👟" }, { w: "Trikot", e: "👕" },
    { w: "Pokal", e: "🏆" }, { w: "Medaille", e: "🏅" }, { w: "Uhr", e: "⏰" }, { w: "Tasche", e: "👜" },
    { w: "Brille", e: "👓" }, { w: "Hand", e: "✋" }, { w: "Apfel", e: "🍎" }, { w: "Haus", e: "🏠" },
    { w: "Baum", e: "🌳" }, { w: "Sonne", e: "☀️" }, { w: "Katze", e: "🐱" }, { w: "Hund", e: "🐶" },
    { w: "Buch", e: "📖" }, { w: "Schere", e: "✂️" }, { w: "Mütze", e: "🧢" }, { w: "Auto", e: "🚗" },
    { w: "Fisch", e: "🐟" }, { w: "Blume", e: "🌸" }, { w: "Banane", e: "🍌" }, { w: "Fahrrad", e: "🚲" }
  ];

  function woerterAufgaben() {
    const typen = mischeTypen(["w2b", "w2b", "w2b", "b2w", "b2w", "b2w", "anlaut", "anlaut", "anlaut", "anlaut"]);
    const worte = ohneNachbarn(pick(WOERTER, 10), x => x.w);
    return worte.map((f, i) => {
      const andere = shuffle(WOERTER.filter(x => x !== f && x.w[0] !== f.w[0]));
      if (typ(typen, i) === "w2b") {
        return {
          art: "choice", frage: "Welches Bild passt zum Wort?",
          anzeige: { k: "wort", t: f.w },
          opts: shuffle([f, ...andere.slice(0, 3)]).map(x => ({ k: "emoji", t: x.e, richtig: x === f })),
          log: "Wort zu Bild: " + f.w
        };
      }
      if (typ(typen, i) === "b2w") {
        return {
          art: "choice", frage: "Welches Wort passt zum Bild?",
          anzeige: { k: "emoji", t: f.e },
          opts: shuffle([f, ...andere.slice(0, 2)]).map(x => ({ k: "wort", t: x.w, richtig: x === f })),
          log: "Bild zu Wort: " + f.w
        };
      }
      const buchst = shuffle(["A", "B", "D", "F", "G", "H", "K", "L", "M", "S", "T", "U"].filter(b => b !== f.w[0].toUpperCase()));
      return {
        art: "choice", frage: "Mit welchem Buchstaben fängt das Wort an?",
        anzeige: { k: "emoji", t: f.e },
        opts: shuffle([f.w[0].toUpperCase(), ...buchst.slice(0, 2)]).map(x => ({ k: "wort", t: x, richtig: x === f.w[0].toUpperCase() })),
        log: "Anfangsbuchstabe: " + f.w
      };
    });
  }
  const typ = (arr, i) => arr[i];

  const SILBEN = [
    { w: "Ball", s: ["Ball"], e: "⚽" }, { w: "Tor", s: ["Tor"], e: "🥅" },
    { w: "Schuh", s: ["Schuh"], e: "👟" }, { w: "Hand", s: ["Hand"], e: "✋" },
    { w: "Trikot", s: ["Tri", "kot"], e: "👕" }, { w: "Pokal", s: ["Po", "kal"], e: "🏆" },
    { w: "Tasche", s: ["Ta", "sche"], e: "👜" }, { w: "Brille", s: ["Bril", "le"], e: "👓" },
    { w: "Fußball", s: ["Fuß", "ball"], e: "⚽" }, { w: "Handball", s: ["Hand", "ball"], e: "🤾" },
    { w: "Banane", s: ["Ba", "na", "ne"], e: "🍌" }, { w: "Tomate", s: ["To", "ma", "te"], e: "🍅" },
    { w: "Medaille", s: ["Me", "dail", "le"], e: "🏅" }, { w: "Elefant", s: ["E", "le", "fant"], e: "🐘" },
    { w: "Fahrrad", s: ["Fahr", "rad"], e: "🚲" }, { w: "Schokolade", s: ["Scho", "ko", "la", "de"], e: "🍫" },
    { w: "Torwart", s: ["Tor", "wart"], e: "🧤", zeigeNur: true },
    { w: "Mannschaft", s: ["Mann", "schaft"], e: "👥", zeigeNur: true },
    { w: "Turnschuhe", s: ["Turn", "schu", "he"], e: "👟", zeigeNur: true },
    { w: "Schiedsrichter", s: ["Schieds", "rich", "ter"], e: "🧑‍⚖️", zeigeNur: true }
  ];

  function silbenAufgaben() {
    const ein = SILBEN.filter(x => x.s.length === 1);
    const zwei = SILBEN.filter(x => x.s.length === 2);
    const drei = SILBEN.filter(x => x.s.length === 3);
    const vier = SILBEN.filter(x => x.s.length === 4);
    // Zählen: Wort steht dabei (kein Ton). Je 1, 2, 3 und 4 Silben.
    const zaehlen = [pick(ein, 1)[0], pick(zwei, 1)[0], pick(drei, 1)[0], pick(vier, 1)[0]];
    // Bauen: nur Wörter, deren Bild eindeutig ist
    const rest = shuffle(SILBEN.filter(x => x.s.length >= 2 && !x.zeigeNur && !zaehlen.includes(x)));
    const bauen = rest.slice(0, 4);
    const typen = mischeTypen(["zaehle", "zaehle", "zaehle", "zaehle", "bauen", "bauen", "bauen", "bauen"]);
    let zi = 0, bi = 0;
    const zReihe = shuffle(zaehlen);
    return typen.map(t => {
      if (t === "zaehle") {
        const x = zReihe[zi++];
        return {
          art: "choice", frage: "Wie viele Silben hat das Wort?",
          anzeige: { k: "emojiwort", e: x.e, t: x.w },
          opts: [1, 2, 3, 4].map(n => ({ k: "zahl", t: String(n), richtig: n === x.s.length })),
          log: "Silben zählen: " + x.w + " (" + x.s.length + ")"
        };
      }
      const x = bauen[bi++];
      return {
        art: "bauen", frage: "Setze das Wort aus den Silben zusammen.",
        anzeige: { k: "emoji", t: x.e },
        ziel: x.s, tokens: mischeToken(x.s),
        log: "Silben legen: " + x.w
      };
    });
  }

  function mischeToken(ziel) {
    let t, n = 0;
    do { t = shuffle(ziel); n++; } while (ziel.length > 1 && t.join("|") === ziel.join("|") && n < 50);
    return t;
  }

  // Wörter legen: nur Dinge mit eindeutigem Bild (kein Ton mehr)
  const LEGEN = {
    leicht: [{ w: "Tor", e: "🥅" }, { w: "Uhr", e: "⏰" }, { w: "Ball", e: "⚽" }, { w: "Hand", e: "✋" }, { w: "Haus", e: "🏠" }],
    mittel: [{ w: "Pokal", e: "🏆" }, { w: "Brille", e: "👓" }, { w: "Tasche", e: "👜" }, { w: "Schuh", e: "👟" }, { w: "Apfel", e: "🍎" }, { w: "Sonne", e: "☀️" }],
    schwer: [{ w: "Trikot", e: "👕" }, { w: "Medaille", e: "🏅" }, { w: "Banane", e: "🍌" }, { w: "Fahrrad", e: "🚲" }, { w: "Schere", e: "✂️" }, { w: "Blume", e: "🌸" }]
  };

  function legenAufgaben() {
    const w = [...pick(LEGEN.leicht, 2), ...pick(LEGEN.mittel, 3), ...pick(LEGEN.schwer, 3)];
    return w.map(x => {
      const ziel = x.w.split("");
      return {
        art: "bauen", frage: "Lege das Wort mit den Buchstaben.",
        anzeige: { k: "emoji", t: x.e },
        ziel, tokens: mischeToken(ziel),
        log: "Wort legen: " + x.w
      };
    });
  }

  /* ----- Lesetexte ----- */
  const frage = (q, r, f) => ({ q: T(q), r: T(r), f: f.map(T) });

  const TEXTE = [
    { text: T("{N} spielt Handball. Heute ist Training. {N} hat {ihren} Ball dabei."),
      fragen: [frage("Was spielt {N}?", "Handball", ["Klavier", "Schach"]), frage("Was hat {N} dabei?", "{Ihren} Ball".replace("{Ihren}", P.ihren.charAt(0).toUpperCase() + P.ihren.slice(1)), ["Einen Hund", "Ein Auto"])] },
    { text: "Der Trainer pfeift. Die Mannschaft läuft in die Halle. Alle haben Spaß.",
      fragen: [frage("Wer pfeift?", "Der Trainer", ["Der Mond", "Die Banane"]), frage("Wohin läuft die Mannschaft?", "In die Halle", ["Ins Meer", "Auf den Berg"])] },
    { text: T("{N} wirft den Ball ins Tor. Tor! Alle jubeln. {N} ist stolz."),
      fragen: [frage("Wohin wirft {N} den Ball?", "Ins Tor", ["Ins Bett", "In den Schrank"]), frage("Wer jubelt?", "Alle", ["Der Tisch", "Das Auto"])] },
    { text: T("Das Spiel ist aus. {N} geht zur Bank. {Sie} trinkt Wasser und isst einen Apfel."),
      fragen: [frage("Wohin geht {N}?", "Zur Bank", ["Zum Mond", "In den Wald"]), frage("Was isst {N}?", "Einen Apfel", ["Einen Stuhl", "Eine Wolke"])] },
    { text: "Am Mittwoch ist Training. Es beginnt um vier Uhr. Der Trainer hat viele Bälle mitgebracht.",
      fragen: [frage("Wann ist Training?", "Am Mittwoch", ["Im Mond", "Am Berg"]), frage("Was hat der Trainer mitgebracht?", "Viele Bälle", ["Viele Fische", "Viele Betten"])] }
  ].map(t => Object.assign(t, { text: T(t.text) }));

  function lesenAus(texte, offset) {
    const out = [];
    texte.forEach((t, ti) => {
      t.fragen.forEach(f => {
        out.push({
          art: "choice", kontext: t.text, frage: f.q,
          opts: shuffle([f.r, ...f.f]).map(x => ({ k: "wort", t: x, richtig: x === f.r })),
          log: "Text " + (ti + 1 + (offset || 0)) + ": " + f.q + " → " + f.r
        });
      });
    });
    return out;
  }
  const lesenAufgaben = () => lesenAus(TEXTE, 0);

  const TEXTE2 = [
    { text: T("{N} packt {ihre} Tasche. {Sie} legt die Turnschuhe hinein. Dann nimmt {sie} {ihre} Trinkflasche mit."),
      fragen: [frage("Was legt {N} in die Tasche?", "Die Turnschuhe", ["Einen Kuchen", "Einen Stuhl"]), frage("Was nimmt {sie} noch mit?", "Die Trinkflasche", ["Das Fahrrad", "Den Hund"])] },
    { text: "Es ist Samstag. Das Spiel beginnt um zehn Uhr. Die Halle ist voll. Viele Eltern schauen zu.",
      fragen: [frage("Welcher Tag ist es?", "Samstag", ["Der Mond", "Der Winter"]), frage("Wer schaut zu?", "Viele Eltern", ["Die Fische", "Die Wolken"])] },
    { text: "Die Torwartin springt nach links. Sie hält den Ball fest. Die Mannschaft klatscht und ruft: Super!",
      fragen: [frage("Wer hält den Ball fest?", "Die Torwartin", ["Der Bäcker", "Die Katze"]), frage("Was macht die Mannschaft?", "Sie klatscht", ["Sie schläft", "Sie kocht Suppe"])] },
    { text: T("Nach dem Spiel gibt es einen Apfel. {N} trinkt Wasser. Dann fährt {sie} mit der Familie nach Hause."),
      fragen: [frage("Was gibt es nach dem Spiel?", "Einen Apfel", ["Einen Schneemann", "Ein Sofa"]), frage("Wohin fährt {N}?", "Nach Hause", ["Zum Mond", "In den Zoo der Fische"])] },
    { text: "Die Halle ist groß und hell. An der Wand hängt eine Uhr. Auf dem Boden liegen viele Bälle.",
      fragen: [frage("Was hängt an der Wand?", "Eine Uhr", ["Ein Fisch", "Ein Schuh aus Eis"]), frage("Was liegt auf dem Boden?", "Viele Bälle", ["Viele Wolken", "Viele Sterne"])] }
  ].map(t => Object.assign(t, { text: T(t.text) }));

  const TEXTE3 = [
    { text: T("Heute regnet es. {N} zieht {ihre} gelbe Jacke an. {Sie} nimmt einen Schirm mit."),
      jn: [[T("{N} zieht eine gelbe Jacke an."), true], ["Heute scheint die Sonne.", false]],
      mc: frage("Was nimmt {N} mit?", "Einen Schirm", ["Einen Ball aus Eis", "Eine Gitarre"]) },
    { text: "Das Training ist am Mittwoch. Der Trainer heißt Tom. Er hat viele Bälle in einem Netz.",
      jn: [["Der Trainer heißt Tom.", true], ["Das Training ist am Sonntag.", false]],
      mc: frage("Wo hat der Trainer die Bälle?", "In einem Netz", ["In einer Tasse", "In einem Buch"]) },
    { text: T("{N} hat Durst. {Sie} geht zur Bank und nimmt {ihre} Flasche. {Sie} trinkt einen großen Schluck."),
      jn: [[T("{N} trinkt aus der Flasche."), true], [T("{N} isst eine Pizza."), false]],
      mc: frage("Warum geht {N} zur Bank?", "{Sie} hat Durst".replace("{Sie}", P.Sie), ["Zum Schlafen im Schnee", "Zum Schwimmen"]) },
    { text: "Die Mannschaft hat gewonnen. Alle machen ein Foto. Der Kapitän hält den Pokal hoch und lacht.",
      jn: [["Die Mannschaft hat gewonnen.", true], ["Der Kapitän weint.", false]],
      mc: frage("Was hält der Kapitän hoch?", "Den Pokal", ["Den Kühlschrank", "Den Regenwurm"]) },
    { text: "Im Winter ist es kalt. Die Spieler tragen lange Hosen und warme Jacken. Nach dem Training gibt es Tee.",
      jn: [["Im Winter ist es kalt.", true], ["Nach dem Training gibt es Eis im Sand.", false]],
      mc: frage("Was gibt es nach dem Training?", "Tee", ["Sand", "Schnee in der Tasche"]) }
  ];

  function lesen3Aufgaben() {
    const out = [];
    TEXTE3.forEach((t, ti) => {
      const w = t.jn[Math.floor(Math.random() * 2)];
      out.push({
        art: "choice", kontext: t.text, frage: "Stimmt das? " + w[0],
        opts: [{ k: "wort", t: "Ja", richtig: w[1] }, { k: "wort", t: "Nein", richtig: !w[1] }],
        log: "Ja/Nein Text " + (ti + 1) + ": " + w[0] + " → " + (w[1] ? "Ja" : "Nein")
      });
      out.push({
        art: "choice", kontext: t.text, frage: t.mc.q,
        opts: shuffle([t.mc.r, ...t.mc.f]).map(x => ({ k: "wort", t: x, richtig: x === t.mc.r })),
        log: "Text " + (ti + 1) + ": " + t.mc.q + " → " + t.mc.r
      });
    });
    return out;
  }

  // Lückentexte: falsche Wörter passen eindeutig nicht
  const LUECKEN = [
    ["{N} wirft den ___ ins Tor.", "Ball", ["Schrank", "Mond"]],
    ["Die Mannschaft läuft in die ___.", "Halle", ["Suppe", "Wolke"]],
    ["{N} trinkt Wasser aus der ___.", "Flasche", ["Schaufel", "Wand"]],
    ["Der Torwart fängt den ___.", "Ball", ["Regen", "Berg"]],
    ["Nach dem Spiel gibt es einen ___.", "Apfel", ["Mond", "Stuhl"]],
    ["Die Zuschauer ___ laut.", "klatschen", ["backen", "rosten"]],
    ["{N} bindet die ___ zu.", "Schuhe", ["Fenster", "Sterne"]],
    ["Der Trainer pfeift auf der ___.", "Pfeife", ["Gabel", "Wiese aus Glas"]],
    ["Die Mannschaft hat das Spiel ___.", "gewonnen", ["gebacken", "gepflanzt"]],
    ["{N} trägt ein rotes ___.", "Trikot", ["Haus", "Berg"]]
  ];

  function lueckenAufgaben() {
    return pick(LUECKEN, 8).map(([satz, r, f]) => ({
      art: "choice", kontext: T(satz), frage: "Welches Wort passt in die Lücke?",
      opts: shuffle([r, ...f]).map(x => ({ k: "wort", t: x, richtig: x === r })),
      log: "Lücke: " + T(satz).replace("___", r)
    }));
  }

  // Sätze und Bilder: zum Bild den passenden Satz ankreuzen
  const SZENEN = [
    ["⚽🥅", "Der Ball ist im Tor."], ["🏆", "Die Mannschaft hat den Pokal."],
    ["⏰", "Es ist Zeit fürs Training."], ["🌧️☂️", "Es regnet. {N} nimmt den Schirm."],
    ["🍎", "Nach dem Spiel isst {N} einen Apfel."], ["👟👟", "{N} zieht die Schuhe an."],
    ["🚲", "{N} fährt mit dem Fahrrad."], ["☀️", "Die Sonne scheint."]
  ];

  function szenenAufgaben() {
    return shuffle(SZENEN).map(([e, s]) => {
      const andere = shuffle(SZENEN.filter(x => x[1] !== s)).slice(0, 2).map(x => T(x[1]));
      return {
        art: "choice", anzeige: { k: "emoji", t: e }, frage: "Welcher Satz passt zum Bild?",
        opts: shuffle([T(s), ...andere]).map(x => ({ k: "wort", t: x, richtig: x === T(s) })),
        log: "Satz zum Bild: " + T(s)
      };
    });
  }

  /* ================= Ablauf ================= */
  let st = null;
  const root = () => document.getElementById("aufgabe-root");
  const el = id => document.getElementById(id);

  // Dieselbe Aufgabe nicht zweimal in einem Durchgang
  function einmalig(fn) {
    let a, n = 0;
    do { a = fn(); n++; } while (n < 80 && new Set(a.map(t => t.log)).size < a.length);
    return a;
  }

  function start(def) {
    st = { def, aufgaben: einmalig(def.erzeuge), idx: 0 };
    baueGeruest();
    laden();
    App.zeige("view-aufgabe");
  }

  function baueGeruest() {
    root().innerHTML =
      '<header class="akte-head">' +
        '<button class="btn-back" id="u-zurueck" aria-label="Zurück">←</button>' +
        '<div class="akte-title">' +
          '<span class="akte-label">' + st.def.fachName + ' · ' + st.def.titel + '</span>' +
          '<h2>' + st.def.kopf + '</h2>' +
        '</div>' +
      '</header>' +
      '<div class="punkte" id="u-punkte"></div>' +
      '<div class="uebung">' +
        '<div id="u-body"></div>' +
        '<div class="meldung" id="u-meldung"></div>' +
        '<button class="btn btn-weiter" id="u-weiter" hidden>Weiter →</button>' +
      '</div>';
    el("u-zurueck").addEventListener("click", () => App.zeigeFach(st.def.fach));
    el("u-weiter").addEventListener("click", weiter);
  }

  function anzeigeHtml(t) {
    const a = t.anzeige;
    if (!a) return "";
    switch (a.k) {
      case "farbe": return '<div class="farbkreis" style="background:' + a.t + '"></div>';
      case "emoji": return '<div class="gross-emoji">' + a.t + '</div>';
      case "emojiwort": return '<div class="gross-emoji">' + a.e + '</div><div class="gross-wort">' + a.t + '</div>';
      case "zahl": return '<div class="gross-zahl">' + a.t + '</div>';
      case "baelle": return '<div class="baelle">' + "⚽".repeat(a.t) + '</div>';
      case "wort": return '<div class="gross-wort">' + a.t + '</div>';
    }
    return "";
  }

  function optHtml(o, i) {
    let inner;
    if (o.k === "farbe") inner = '<span class="opt-kreis" style="background:' + o.t + '"></span>';
    else inner = o.t;
    return '<button class="opt opt-' + o.k + '" data-i="' + i + '">' + inner + '</button>';
  }

  function laden() {
    const t = st.aufgaben[st.idx];
    st.fehler = 0; st.gesperrt = false; st.gesperrtOpts = new Set();
    st.pos = 0; st.benutzt = new Set();

    let pk = "";
    for (let i = 0; i < st.aufgaben.length; i++) {
      pk += '<span class="punkt' + (i < st.idx ? " ok" : i === st.idx ? " jetzt" : "") + '"></span>';
    }
    el("u-punkte").innerHTML = pk;

    let h = "";
    if (t.kontext) h += '<div class="kontext">' + t.kontext + '</div>';
    h += '<div class="frage">' + t.frage + '</div>';
    h += anzeigeHtml(t);
    if (t.art === "choice") {
      h += '<div class="optionen n' + t.opts.length + '">' + t.opts.map(optHtml).join("") + '</div>';
    } else {
      h += '<div class="slots">' + t.ziel.map((_, i) => '<span class="slot" data-s="' + i + '"></span>').join("") + '</div>';
      h += '<div class="tokens">' + t.tokens.map((x, i) => '<button class="token' + (x.length > 1 ? " lang" : "") + '" data-i="' + i + '">' + x + '</button>').join("") + '</div>';
    }
    el("u-body").innerHTML = h;
    el("u-meldung").textContent = ""; el("u-meldung").className = "meldung";
    el("u-weiter").hidden = true;

    if (t.art === "choice") {
      el("u-body").querySelectorAll(".opt").forEach(b => b.addEventListener("click", () => waehle(Number(b.dataset.i))));
    } else {
      el("u-body").querySelectorAll(".token").forEach(b => b.addEventListener("click", () => tippeToken(Number(b.dataset.i))));
    }
  }

  function meldung(text, art) {
    const m = el("u-meldung");
    m.textContent = text;
    m.className = "meldung" + (art ? " " + art : "");
  }

  function wackel(node) {
    node.classList.remove("wackeln");
    void node.offsetWidth;
    node.classList.add("wackeln");
  }

  function protokoll(t, geloest) {
    App.logAufgabe({ id: st.def.id, aufgabe: t.log, ergebnis: "", fehler: geloest ? st.fehler : 3, geloest });
  }

  function fertigeAufgabe(t, geloest) {
    protokoll(t, geloest);
    st.gesperrt = true;
    el("u-weiter").hidden = false;
    if (geloest) meldung("Richtig! 🎉", "gut");
    else meldung("So ist es richtig. Weiter geht's!", "info");
  }

  /* ----- Auswahl ----- */
  function waehle(i) {
    const t = st.aufgaben[st.idx];
    if (st.gesperrt || st.gesperrtOpts.has(i)) return;
    const btns = el("u-body").querySelectorAll(".opt");
    const b = btns[i];
    if (t.opts[i].richtig) {
      b.classList.add("richtig");
      fertigeAufgabe(t, true);
      return;
    }
    st.fehler++;
    st.gesperrtOpts.add(i);
    b.classList.add("falsch");
    b.disabled = true;
    wackel(b);
    if (st.fehler >= 3 || st.gesperrtOpts.size >= t.opts.length - 1) {
      if (st.fehler < 3) st.fehler = 3;
      btns.forEach((x, k) => { if (t.opts[k].richtig) x.classList.add("richtig"); });
      fertigeAufgabe(t, false);
    } else if (st.fehler === 2) {
      btns.forEach((x, k) => { if (t.opts[k].richtig) x.classList.add("tipp"); });
      meldung("Tipp: Probier es hier!", "tipp");
    } else {
      meldung("Nochmal! Du schaffst das. 💪", "nochmal");
    }
  }

  /* ----- Bauen (Buchstaben oder Silben der Reihe nach) ----- */
  function setzeSlot(pos, text, klasse) {
    const s = el("u-body").querySelector('.slot[data-s="' + pos + '"]');
    s.textContent = text;
    s.classList.add("gefuellt");
    if (klasse) s.classList.add(klasse);
  }

  function tippeToken(i) {
    const t = st.aufgaben[st.idx];
    if (st.gesperrt || st.benutzt.has(i)) return;
    const toks = el("u-body").querySelectorAll(".token");
    const b = toks[i];
    if (t.tokens[i] === t.ziel[st.pos]) {
      st.benutzt.add(i);
      b.classList.add("benutzt");
      b.disabled = true;
      setzeSlot(st.pos, t.tokens[i]);
      st.pos++;
      toks.forEach(x => x.classList.remove("tipp"));
      meldung("", "");
      if (st.pos >= t.ziel.length) {
        el("u-body").querySelectorAll(".slot").forEach(s => s.classList.add("richtig"));
        fertigeAufgabe(t, true);
      }
      return;
    }
    st.fehler++;
    wackel(b);
    if (st.fehler >= 3) {
      for (; st.pos < t.ziel.length; st.pos++) setzeSlot(st.pos, t.ziel[st.pos], "loesung");
      toks.forEach(x => { x.disabled = true; });
      fertigeAufgabe(t, false);
    } else if (st.fehler === 2) {
      const richtig = [...toks].findIndex((x, k) => !st.benutzt.has(k) && t.tokens[k] === t.ziel[st.pos]);
      if (richtig >= 0) toks[richtig].classList.add("tipp");
      meldung("Tipp: Nimm das leuchtende Teil!", "tipp");
    } else {
      meldung("Nochmal! Du schaffst das. 💪", "nochmal");
    }
  }

  function weiter() {
    st.idx++;
    if (st.idx >= st.aufgaben.length) { fertig(); return; }
    laden();
  }

  function fertig() {
    App.markiereErledigt(st.def.id);
    root().innerHTML =
      '<div class="fertig">' +
        '<div class="fertig-stern">⭐</div>' +
        '<h2>Super, ' + P.Detektiv + ' ' + P.N + '!</h2>' +
        '<p>Beweisstück gesichert.</p>' +
        '<button class="btn btn-big" id="u-fertig-ok">Weiter</button>' +
      '</div>';
    el("u-fertig-ok").addEventListener("click", () => App.zeigeFach(st.def.fach));
  }

  /* ================= Aufträge registrieren ================= */
  const englisch = [
    { id: "englisch-1", icon: "🎨", titel: "Colours", untertitel: "Farben", kopf: "Lies und tippe", erzeuge: farbenAufgaben },
    { id: "englisch-2", icon: "🔢", titel: "Numbers", untertitel: "Zahlen von 1 bis 20", kopf: "Lies und tippe", erzeuge: zahlenAufgaben },
    { id: "englisch-3", icon: "🐾", titel: "Animals", untertitel: "Tiere", kopf: "Lies und tippe", erzeuge: tiereAufgaben },
    { id: "englisch-4", icon: "🕵️", titel: "Detective Mix", untertitel: "Farben, Zahlen und Tiere", kopf: "Lies und tippe", erzeuge: englischMix }
  ].map(d => Object.assign(d, { fach: "englisch", fachName: "Englisch" }));

  const deutsch = [
    { id: "deutsch-1", icon: "🖼️", titel: "Wörter und Bilder", untertitel: "Was passt zusammen?", kopf: "Schau genau hin", erzeuge: woerterAufgaben },
    { id: "deutsch-2", icon: "👏", titel: "Silben", untertitel: "Wörter in Silben", kopf: "Schau genau hin", erzeuge: silbenAufgaben },
    { id: "deutsch-3", icon: "🔤", titel: "Wörter legen", untertitel: "Mit Buchstaben", kopf: "Lege das Wort", erzeuge: legenAufgaben },
    { id: "deutsch-4", icon: "📰", titel: "Lesen und verstehen", untertitel: "Kurze Texte", kopf: "Lies den Text", erzeuge: lesenAufgaben },
    { id: "deutsch-5", icon: "📖", titel: "Lesen 2", untertitel: "Kurze Texte zum Ankreuzen", kopf: "Lies den Text", erzeuge: () => lesenAus(TEXTE2, 0) },
    { id: "deutsch-6", icon: "✅", titel: "Lesen 3", untertitel: "Stimmt das? Ja oder Nein", kopf: "Lies den Text", erzeuge: lesen3Aufgaben },
    { id: "deutsch-7", icon: "✏️", titel: "Lückentexte", untertitel: "Welches Wort passt?", kopf: "Lies den Satz", erzeuge: lueckenAufgaben },
    { id: "deutsch-8", icon: "🖍️", titel: "Sätze und Bilder", untertitel: "Welcher Satz passt?", kopf: "Schau und lies", erzeuge: szenenAufgaben }
  ].map(d => Object.assign(d, { fach: "deutsch", fachName: "Deutsch" }));

  window.AUFTRAEGE.englisch = englisch.map(d => Object.assign({}, d, { start: () => start(d) }));
  window.AUFTRAEGE.deutsch = deutsch.map(d => Object.assign({}, d, { start: () => start(d) }));

  // Für Tests im Browser
  window.__uebung = { aktuell: () => st && st.aufgaben[st.idx], defs: englisch.concat(deutsch).map(d => Object.assign({}, d, { erzeuge: () => einmalig(d.erzeuge) })) };
})();
