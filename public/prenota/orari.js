// Orari dell'agenda, usati dalla pagina del cliente e dalla gestione.
(() => {
  const T1 = ["08:30", "10:00", "13:30", "15:00"], T2 = ["10:00", "11:30", "15:00", "16:30"];
  const p2 = n => String(n).padStart(2, "0");
  window.Orari = {
    T1, T2,
    feriale: d => { const w = new Date(d + "T12:00:00Z").getUTCDay(); return w > 0 && w < 6; },
    // Scelte possibili in un giorno: ognuna è l'elenco degli orari che occupa.
    // 1 golf cart = un orario; 2 = mattina o pomeriggio; 3 o 4 = i primi orari liberi del giorno; consegna = giornata intera.
    scelte: (n, presi = []) => {
      const L = i => !presi.includes(i);
      if (n === 1) return [0, 1, 2, 3].filter(L).map(i => [i]);
      if (n === 2) return [[0, 1], [2, 3]].filter(c => c.every(L));
      const f = [0, 1, 2, 3].filter(L);
      return f.length >= n ? [f.slice(0, n)] : [];
    },
    ora: c => c.length > 2 && c.length < 4 ? c.map(i => T1[i] + "-" + T2[i]).join(", ") : T1[c[0]] + "-" + T2[c[c.length - 1]],
    // Celle del mese: null per gli spazi vuoti prima del giorno 1 (settimana da lunedì).
    mese: (a, m) => {
      const vuoti = (new Date(Date.UTC(a, m, 1)).getUTCDay() + 6) % 7, n = new Date(Date.UTC(a, m + 1, 0)).getUTCDate();
      return Array(vuoti).fill(null).concat(Array.from({ length: n }, (_, i) => a + "-" + p2(m + 1) + "-" + p2(i + 1)));
    },
  };
})();
