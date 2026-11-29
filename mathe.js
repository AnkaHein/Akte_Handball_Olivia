"use strict";

/* Mathe für Olivia: Zahlenraum bis 100, Rechnen von links nach rechts
   (erst Zehner, dann Einer, wie bei "Yes, we can!"). Plus ohne Zehnerübergang,
   Minus ohne Entbündeln. Dazu Malaufgaben (2er-, 5er-, 10er-Reihe).
   Olivia rechnet mit ihren Händen / Material und gibt nur das Ergebnis ein. */
(function () {
  const ANZAHL = 6;
  const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // Aufgabentypen pro Position: Z = Zehner, E = Einer, ZE = Zehner+Einer
  const TYPEN = ["Z.Z", "ZE.E", "ZE.Z", "ZE.E", "ZE.Z", "ZE.ZE"];

  function genPlus(typ) {
    let a, b, t = 0;
    do {
      const [ta, tb] = typ.split(".");
      const teil = k => k === "Z" ? [rnd(1, 9), 0] : k === "E" ? [0, rnd(1, 9)] : [rnd(1, 9), rnd(1, 9)];
      const [az, ae] = teil(ta), [bz, be] = teil(tb);
      a = az * 10 + ae; b = bz * 10 + be; t++;
      if (ae + be <= 9 && a + b <= 100 && a >= 10) return { op: "+", a, b, ergebnis: a + b };
    } while (t < 200);
    return { op: "+", a: 34, b: 25, ergebnis: 59 };
  }

  function genMinus(typ) {
    let a, b, t = 0;
    do {
      const [ta, tb] = typ.split(".");
      const teil = k => k === "Z" ? [rnd(1, 9), 0] : k === "E" ? [0, rnd(1, 9)] : [rnd(1, 9), rnd(1, 9)];
      const [az, ae] = teil(ta), [bz, be] = teil(tb);
      a = az * 10 + ae; b = bz * 10 + be; t++;
      if (b < a && (ae >= be) && a >= 10) return { op: "-", a, b, ergebnis: a - b };
    } while (t < 200);
    return { op: "-", a: 58, b: 23, ergebnis: 35 };
  }

  // Muster wie ABAB verhindern, damit die Reihenfolge unregelmäßig bleibt
  const istAbab = arr => arr.some((x, i) => i >= 3 && arr[i] === arr[i - 2] && arr[i - 1] === arr[i - 3] && arr[i] !== arr[i - 1]);

  function mischeOps() {
    let ops;
    do { ops = shuffle(["+", "+", "+", "-", "-", "-"]); }
    while (ops.every((o, i) => i === 0 || o !== ops[i - 1]) || istAbab(ops));
    return ops;
  }

  function genMal(reihe, anzahl) {
    return { op: "·", a: anzahl, b: reihe, ergebnis: anzahl * reihe };
  }

  function erzeugeMal() {
    let reihen, anz;
    do {
      reihen = shuffle([2, 2, 5, 5, 10, 10]);
      anz = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 6);
    } while (reihen.some((r, i) => i && r === reihen[i - 1]) || istAbab(reihen));
    return reihen.map((r, i) => genMal(r, anz[i]));
  }

  function erzeugeAufgaben(modus) {
    if (modus === "mal") return erzeugeMal();
    const ops = modus === "plus" ? Array(ANZAHL).fill("+")
              : modus === "minus" ? Array(ANZAHL).fill("-")
              : mischeOps();
    const gesehen = new Set();
    return ops.map((op, i) => {
      let t, v = 0;
      do {
        t = op === "+" ? genPlus(TYPEN[i]) : genMinus(TYPEN[i]);
        v++;
      } while (gesehen.has(t.a + op + t.b) && v < 50);
      gesehen.add(t.a + op + t.b);
      return t;
    });
  }

  /* ---------- Zustand ---------- */
  let st = null;
  const root = () => document.getElementById("aufgabe-root");
  const el = id => document.getElementById(id);

  function start(auftrag) {
    st = { auftrag, aufgaben: erzeugeAufgaben(auftrag.modus), idx: 0, fehler: 0, ein: [], aktiv: 0, gesperrt: false, hilfe: false };
    baueGeruest();
    zeichne();
    App.zeige("view-aufgabe");
  }

  function baueGeruest() {
    root().innerHTML =
      '<header class="akte-head">' +
        '<button class="btn-back" id="m-zurueck" aria-label="Zurück">←</button>' +
        '<div class="akte-title">' +
          '<span class="akte-label">Mathe · ' + st.auftrag.titel + '</span>' +
          '<h2>Rechne mit deinen Händen</h2>' +
        '</div>' +
        '<button class="btn-speak" id="m-sprich" aria-label="Vorlesen">🔊</button>' +
      '</header>' +
      '<div class="punkte" id="m-punkte"></div>' +
      '<div class="aufgabe-layout">' +
        '<section class="zettel" id="m-zettel"></section>' +
        '<section class="eingabe">' +
          '<div class="meldung" id="m-meldung"></div>' +
          '<div class="tastatur" id="m-tastatur"></div>' +
          '<button class="btn btn-weiter" id="m-weiter" hidden>Weiter →</button>' +
        '</section>' +
      '</div>';

    const tast = el("m-tastatur");
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "loeschen", "0", "pruefen"].forEach(k => {
      const b = document.createElement("button");
      b.className = "taste" + (k === "loeschen" ? " taste-loeschen" : k === "pruefen" ? " taste-ok" : "");
      b.textContent = k === "loeschen" ? "⌫" : k === "pruefen" ? "✓" : k;
      b.setAttribute("aria-label", k === "loeschen" ? "Löschen" : k === "pruefen" ? "Prüfen" : k);
      b.addEventListener("click", () => { if (k === "loeschen") loesche(); else if (k === "pruefen") pruefe(); else tippe(k); });
      tast.appendChild(b);
    });
    el("m-zurueck").addEventListener("click", () => App.zeigeFach("mathe"));
    el("m-sprich").addEventListener("click", () => App.sprich(aufgabenText()));
    el("m-weiter").addEventListener("click", weiter);
  }

  const OPNAME = { "+": " plus ", "-": " minus ", "·": " mal " };
  const OPZEICHEN = { "+": "+", "-": "−", "·": "·" };
  const aufgabeKurz = t => t.a + " " + OPZEICHEN[t.op] + " " + t.b;
  const aufgabenText = () => { const t = st.aufgaben[st.idx]; return "Rechne " + t.a + OPNAME[t.op] + t.b + ". Rechne mit deinen Händen und gib das Ergebnis ein."; };
  const laenge = n => String(n).length;

  /* ---------- Material: Zehnerstäbe und Punkte ---------- */
  const stab = () => '<span class="stab">' + '<i></i>'.repeat(10) + '</span>';
  const punkte = n => '<span class="pkt"></span>'.repeat(n);
  function zahlMaterial(n) {
    const z = Math.floor(n / 10), e = n % 10;
    return '<span class="mat">' + '<span class="stabreihe">' + stab().repeat(z) + '</span>' +
           (e ? '<span class="punktreihe">' + punkte(e) + '</span>' : '') + '</span>';
  }
  function malMaterial(t) {
    let h = '<span class="gruppen">';
    for (let g = 0; g < t.a; g++) {
      h += '<span class="gruppe">' + (t.b === 10 ? '<span class="stabreihe">' + stab() + '</span>' : '<span class="punktreihe">' + punkte(t.b) + '</span>') + '</span>';
    }
    return h + '</span>';
  }

  function zeichne() {
    const t = st.aufgaben[st.idx];
    const len = laenge(t.ergebnis);
    let pk = "";
    for (let i = 0; i < st.aufgaben.length; i++) pk += '<span class="punkt' + (i < st.idx ? " ok" : i === st.idx ? " jetzt" : "") + '"></span>';
    el("m-punkte").innerHTML = pk;

    let z = '<div class="rechnung">' + t.a + ' ' + OPZEICHEN[t.op] + ' ' + t.b + ' =</div>';
    if (t.op === "·") {
      z += '<div class="material">' + malMaterial(t) + '</div>';
      z += '<div class="mat-hinweis">' + t.a + ' × ' + t.b + '</div>';
    } else {
      z += '<div class="material">' + zahlMaterial(t.a) + '<span class="mat-op">' + OPZEICHEN[t.op] + '</span>' + zahlMaterial(t.b) + '</div>';
    }
    z += '<div class="ergebnis-reihe">';
    for (let p = 0; p < len; p++) {
      const v = st.ein[p];
      const kl = "box" + (st.aktiv === p && !st.gesperrt ? " aktiv" : "") + (st.gesperrt ? (st.gesperrt === "loesung" ? " loesung" : " richtig") : "");
      z += '<button class="' + kl + '" data-p="' + p + '">' + (v === undefined ? "" : v) + '</button>';
    }
    z += '</div>';
    el("m-zettel").innerHTML = z;
    el("m-zettel").querySelectorAll(".box").forEach(b => b.addEventListener("click", () => {
      if (st.gesperrt) return;
      st.aktiv = Number(b.dataset.p);
      zeichne();
    }));
  }

  function meldung(text, art, sprechen) {
    const m = el("m-meldung");
    m.textContent = text;
    m.className = "meldung" + (art ? " " + art : "");
    if (sprechen) App.sprich(sprechen === true ? text : sprechen);
  }

  function tippe(d) {
    if (st.gesperrt) return;
    const len = laenge(st.aufgaben[st.idx].ergebnis);
    st.ein[st.aktiv] = d;
    if (st.aktiv + 1 < len) st.aktiv++;
    meldung("", "");
    zeichne();
  }

  function loesche() {
    if (st.gesperrt) return;
    if (st.ein[st.aktiv] !== undefined) {
      st.ein[st.aktiv] = undefined;
    } else if (st.aktiv > 0) {
      st.aktiv--;
      st.ein[st.aktiv] = undefined;
    }
    zeichne();
  }

  function tippText(t) {
    if (t.op === "·") {
      const schritte = [];
      for (let i = 1; i <= t.a; i++) schritte.push(i * t.b);
      return "Zähle in " + t.b + "er-Schritten: " + schritte.join(", ");
    }
    const bz = Math.floor(t.b / 10) * 10, be = t.b % 10;
    const z = t.op === "+" ? "+" : "−";
    const w = t.op === "+" ? " plus " : " minus ";
    let s = "Starte bei " + t.a + ".";
    if (bz) s += " Zuerst die Zehner: " + z + " " + bz + ".";
    if (be) s += (bz ? " Dann" : " Jetzt") + " die Einer: " + z + " " + be + ".";
    let sp = "Starte bei " + t.a + ".";
    if (bz) sp += " Zuerst die Zehner: " + w + bz + ".";
    if (be) sp += (bz ? " Dann" : " Jetzt") + " die Einer: " + w + be + ".";
    return { text: s, sprich: sp };
  }

  function pruefe() {
    if (st.gesperrt) return;
    const t = st.aufgaben[st.idx];
    const len = laenge(t.ergebnis);
    let eingabe = "";
    for (let p = 0; p < len; p++) {
      if (st.ein[p] === undefined) { meldung("Fülle alle Kästchen aus.", "info", true); return; }
      eingabe += st.ein[p];
    }

    if (Number(eingabe) === t.ergebnis) {
      App.logAufgabe({ id: st.auftrag.id, aufgabe: aufgabeKurz(t), ergebnis: t.ergebnis, fehler: st.fehler, geloest: true });
      st.gesperrt = "richtig";
      zeichne();
      zeigeWeiter();
      meldung("Richtig! 🎉", "gut", "Richtig! Super!");
      return;
    }

    st.fehler++;
    st.ein = [];
    st.aktiv = 0;

    if (st.fehler >= 3) {
      App.logAufgabe({ id: st.auftrag.id, aufgabe: aufgabeKurz(t), ergebnis: t.ergebnis, fehler: 3, geloest: false });
      const s = String(t.ergebnis);
      for (let p = 0; p < len; p++) st.ein[p] = s[p];
      st.gesperrt = "loesung";
      zeichne();
      zeigeWeiter();
      meldung("So ist es richtig. Weiter geht's!", "info", "So ist es richtig. Weiter geht's!");
      return;
    }

    if (st.fehler === 2) {
      const tp = tippText(t);
      const text = typeof tp === "string" ? tp : tp.text;
      const sp = typeof tp === "string" ? tp : tp.sprich;
      zeichne();
      meldung("Tipp: " + text, "tipp", "Tipp: " + sp);
      return;
    }

    zeichne();
    el("m-zettel").classList.remove("wackeln");
    void el("m-zettel").offsetWidth;
    el("m-zettel").classList.add("wackeln");
    meldung("Nochmal! Du schaffst das. 💪", "nochmal", "Nochmal! Du schaffst das.");
  }

  function zeigeWeiter() { el("m-tastatur").hidden = true; el("m-weiter").hidden = false; }

  function weiter() {
    st.idx++;
    if (st.idx >= st.aufgaben.length) { fertig(); return; }
    st.fehler = 0; st.ein = []; st.aktiv = 0; st.gesperrt = false; st.hilfe = false;
    el("m-tastatur").hidden = false;
    el("m-weiter").hidden = true;
    meldung("", "");
    zeichne();
  }

  function fertig() {
    App.markiereErledigt(st.auftrag.id);
    root().innerHTML =
      '<div class="fertig">' +
        '<div class="fertig-stern">⭐</div>' +
        '<h2>Super, Detektivin Olivia!</h2>' +
        '<p>Beweisstück gesichert.</p>' +
        '<button class="btn btn-big" id="m-fertig-ok">Weiter</button>' +
      '</div>';
    el("m-fertig-ok").addEventListener("click", () => App.zeigeFach("mathe"));
    App.sprich("Super gemacht, Olivia! Beweisstück gesichert.");
  }

  /* ---------- Aufträge registrieren ---------- */
  const defs = [
    { id: "mathe-1", modus: "plus",  icon: "➕", titel: "Tore zählen",     untertitel: "Plus rechnen bis 100" },
    { id: "mathe-2", modus: "minus", icon: "➖", titel: "Tore abziehen",   untertitel: "Minus rechnen bis 100" },
    { id: "mathe-3", modus: "mix",   icon: "🎯", titel: "Torwand-Mix",     untertitel: "Plus und Minus gemischt" },
    { id: "mathe-4", modus: "mal",   icon: "✖️", titel: "Bälle in Gruppen", untertitel: "Malaufgaben" }
  ];
  window.AUFTRAEGE.mathe = defs.map(d => Object.assign({}, d, { start: () => start(d) }));

  window.__mathe = { erzeugeAufgaben };
})();
