/* Modelo de PDF dos relatórios (marca HR: azul-noite + dourado + creme).
   Uso: const r = RelPDF.novo({ titulo, sub, periodo }); r.kpis([...]); r.secao("..."); r.tabela(cols, linhas); r.salvar()/r.doc */
(function (root) {
  const AZUL = [22, 35, 59], AZUL2 = [34, 52, 84], OURO = [201, 162, 74], OURO_CLARO = [231, 211, 160], CREME = [244, 236, 216], CREME2 = [250, 246, 236],
    TINTA = [20, 35, 44], CINZA = [91, 109, 120], LINHA = [216, 225, 231], VERDE = [29, 122, 70], VERMELHO = [176, 46, 38];
  const W = 210, H = 297, M = 16, TOPO = 52, BASE = H - 20;
  const dois = n => String(n).padStart(2, "0");
  const hojeLbl = () => { const t = new Date(); return dois(t.getDate()) + "/" + dois(t.getMonth() + 1) + "/" + t.getFullYear(); };

  function novo(o) {
    const jsPDF = (root.jspdf && root.jspdf.jsPDF) || o.jsPDF;
    const doc = new jsPDF({ unit: "mm", format: "a4", orientation: o.paisagem ? "landscape" : "portrait" });
    const W = o.paisagem ? 297 : 210, H = o.paisagem ? 210 : 297, BASE = H - 20;
    const r = { doc, y: 0, W, M, H, cores: { AZUL, OURO, CREME, TINTA, CINZA, LINHA, VERDE, VERMELHO }, o };

    function selo(x, y, t) {
      doc.setFillColor(...AZUL2); doc.roundedRect(x, y, t, t, 1.8, 1.8, "F");
      doc.setDrawColor(...OURO); doc.setLineWidth(0.8); doc.roundedRect(x, y, t, t, 1.8, 1.8, "S");
      doc.setLineWidth(0.25); doc.roundedRect(x + 1.2, y + 1.2, t - 2.4, t - 2.4, 1.2, 1.2, "S");
      doc.setTextColor(...OURO); doc.setFont("times", "bold"); doc.setFontSize(t * 1.15); doc.text("HR", x + t / 2, y + t / 2 + t * 0.15, { align: "center" });
    }
    function cabecalhoGrande() {
      doc.setFillColor(...AZUL); doc.rect(0, 0, W, 44, "F");
      // detalhe: faixas diagonais discretas à direita
      doc.setDrawColor(...AZUL2); doc.setLineWidth(5);
      for (let i = 0; i < 6; i++) doc.line(W - 70 + i * 13, 44, W - 40 + i * 13, 0);
      doc.setFillColor(...OURO); doc.rect(0, 44, W, 1.4, "F");
      doc.setFillColor(...OURO_CLARO); doc.rect(0, 45.4, W, 0.5, "F");
      selo(M, 11, 17);
      doc.setTextColor(...OURO_CLARO); doc.setFont("helvetica", "bold"); doc.setFontSize(7.5);
      doc.text((o.marca || "CONTROLE FINANCEIRO").toUpperCase(), M + 22, 14.5, { charSpace: 0.8 });
      doc.setTextColor(255, 255, 255); doc.setFontSize(19); doc.text(o.titulo, M + 22, 22.5);
      doc.setFont("helvetica", "normal"); doc.setFontSize(10.5); doc.setTextColor(222, 228, 238);
      if (o.sub) doc.text(o.sub, M + 22, 29);
      // etiqueta do período
      const per = o.periodo || "", em = "Emitido em " + hojeLbl();
      doc.setFontSize(8.5);
      if (per) {
        doc.setFont("helvetica", "bold"); const tw = doc.getTextWidth(per) + 8;
        doc.setFillColor(...OURO); doc.roundedRect(W - M - tw, 30.5, tw, 7, 3.5, 3.5, "F");
        doc.setTextColor(...AZUL); doc.text(per, W - M - tw / 2, 35.1, { align: "center" });
      }
      doc.setFont("helvetica", "normal"); doc.setTextColor(200, 210, 225); doc.text(em, per ? W - M : W - M, per ? 26.5 : 35.1, { align: "right" });
      r.y = TOPO + 4;
    }
    function cabecalhoPequeno() {
      doc.setFillColor(...AZUL); doc.rect(0, 0, W, 16, "F"); doc.setFillColor(...OURO); doc.rect(0, 16, W, 0.9, "F");
      selo(M, 3.5, 9);
      doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(10.5); doc.text(o.titulo, M + 13, 9.6);
      if (o.periodo) { doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); doc.setTextColor(...OURO_CLARO); doc.text(o.periodo, W - M, 9.6, { align: "right" }); }
      r.y = 26;
    }
    r.novaPagina = () => { doc.addPage(); cabecalhoPequeno(); };
    r.espaco = h => { if (r.y + h > BASE) { r.novaPagina(); return true; } return false; };

    r.kpis = (itens) => {
      const n = itens.length, gap = 4, bw = (W - 2 * M - gap * (n - 1)) / n, h = 24;
      r.espaco(h + 4);
      itens.forEach((k, i) => {
        const x = M + i * (bw + gap), destaque = k.destaque;
        doc.setFillColor(...(destaque ? AZUL : CREME2)); doc.setDrawColor(...(destaque ? AZUL : OURO_CLARO)); doc.setLineWidth(0.4);
        doc.roundedRect(x, r.y, bw, h, 2.5, 2.5, "FD");
        doc.setFillColor(...OURO); doc.rect(x + 4, r.y + 4, 8, 0.9, "F");
        doc.setFont("helvetica", "bold"); doc.setFontSize(7); doc.setTextColor(...(destaque ? OURO_CLARO : CINZA));
        doc.text(String(k.rotulo).toUpperCase(), x + 4, r.y + 9.5, { charSpace: 0.3 });
        doc.setFontSize(k.valor.length > 14 ? 11.5 : k.valor.length > 11 ? 13 : 15); doc.setTextColor(...(destaque ? [255, 255, 255] : (k.cor || TINTA)));
        doc.text(k.valor, x + 4, r.y + 17.5);
        if (k.nota) { doc.setFont("helvetica", "normal"); doc.setFontSize(7); doc.setTextColor(...(destaque ? [200, 210, 225] : CINZA)); const nt = doc.splitTextToSize(k.nota, bw - 7); doc.text(nt[0] + (nt.length > 1 ? "…" : ""), x + 4, r.y + 21.5); }
      });
      r.y += h + 9;
    };

    r.secao = (titulo, dir) => {
      r.espaco(22);
      doc.setFillColor(...OURO); doc.rect(M, r.y - 4, 1.4, 5.5, "F");
      doc.setFont("helvetica", "bold"); doc.setFontSize(10); doc.setTextColor(...AZUL);
      doc.text(String(titulo).toUpperCase(), M + 4, r.y, { charSpace: 0.5 });
      if (dir) { doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); doc.setTextColor(...CINZA); doc.text(dir, W - M, r.y, { align: "right" }); }
      doc.setDrawColor(...LINHA); doc.setLineWidth(0.3); doc.line(M, r.y + 2.5, W - M, r.y + 2.5);
      r.y += 7;
    };

    /* cols: [{t:"Título", w:mm, a:"left|right|center", b:bold, cor:[r,g,b]|fn(valor,linha)}]; linhas: arrays de strings.
       opts.total: array de strings (linha de total). */
    r.tabela = (cols, linhas, opts = {}) => {
      const larg = W - 2 * M, soma = cols.reduce((a, c) => a + (c.w || 0), 0), semW = cols.filter(c => !c.w).length;
      const ws = cols.map(c => c.w || (larg - soma) / Math.max(1, semW));
      const xs = []; ws.reduce((x, w, i) => (xs[i] = x, x + w), M);
      const pad = 2.2, fs = opts.fonte || 8.8, lh = fs * 0.42;
      const topo = () => {
        doc.setFont("helvetica", "bold"); doc.setFontSize(cols.length > 7 ? 6.4 : 7.3);
        const hs = cols.map((c, i) => doc.splitTextToSize(c.t.toUpperCase(), ws[i] - 2 * pad)), hh = Math.max(7.5, Math.max(...hs.map(h => h.length)) * 2.8 + 4.2);
        doc.setFillColor(...AZUL); doc.rect(M, r.y, larg, hh, "F"); doc.setTextColor(...OURO_CLARO);
        hs.forEach((h, i) => h.forEach((q, j) => tx(q, i, r.y + 4.9 + j * 2.8, cols[i].a)));
        r.y += hh;
      };
      const tx = (s, i, y, a) => { const x = a === "right" ? xs[i] + ws[i] - pad : a === "center" ? xs[i] + ws[i] / 2 : xs[i] + pad; doc.text(s, x, y, { align: a || "left" }); };
      r.espaco(7.5 + 10); topo();
      linhas.forEach((ln, k) => {
        doc.setFontSize(fs);
        const partes = ln.map((v, i) => { doc.setFont("helvetica", cols[i].b ? "bold" : "normal"); return doc.splitTextToSize(String(v ?? ""), ws[i] - 2 * pad); });
        const sub0 = opts.subs && opts.subs[k] && opts.subs[k].some(Boolean) ? opts.subs[k] : null;
        doc.setFont("helvetica", "normal"); doc.setFontSize(fs - 1.6);
        const sub = sub0 && sub0.map((v, i) => v ? doc.splitTextToSize(String(v), ws[i] - 2 * pad).slice(0, 3) : null);
        doc.setFontSize(fs);
        const nl = Math.max(...partes.map((p, i) => p.length + (sub && sub[i] ? sub[i].length * 0.85 : 0))), h = Math.max(7.4, nl * lh + 3.8);
        if (r.y + h > BASE) { r.novaPagina(); topo(); }
        if (k % 2 === 1) { doc.setFillColor(...CREME2); doc.rect(M, r.y, larg, h, "F"); }
        partes.forEach((p, i) => {
          const c = cols[i]; doc.setFont("helvetica", c.b ? "bold" : "normal"); doc.setFontSize(fs);
          const cor = typeof c.cor === "function" ? c.cor(ln[i], ln, k) : c.cor; doc.setTextColor(...(cor || TINTA));
          p.forEach((s, j) => tx(s, i, r.y + 4.6 + j * lh, c.a));
          if (sub && sub[i]) { doc.setFont("helvetica", "normal"); doc.setFontSize(fs - 1.6); doc.setTextColor(...CINZA); sub[i].forEach((q, j) => tx(q, i, r.y + 4.4 + p.length * lh * 0.95 + j * lh * 0.85, c.a)); }
        });
        doc.setDrawColor(...LINHA); doc.setLineWidth(0.2); doc.line(M, r.y + h, W - M, r.y + h);
        r.y += h;
      });
      if (opts.total) {
        if (r.y + 9 > BASE) { r.novaPagina(); }
        doc.setFillColor(...CREME); doc.rect(M, r.y, larg, 8.5, "F"); doc.setFillColor(...OURO); doc.rect(M, r.y, larg, 0.6, "F");
        doc.setFont("helvetica", "bold"); doc.setFontSize(fs + 0.4); doc.setTextColor(...AZUL);
        opts.total.forEach((v, i) => v && tx(String(v), i, r.y + 5.6, cols[i].a));
        r.y += 8.5;
      }
      if (!linhas.length) { doc.setFont("helvetica", "italic"); doc.setFontSize(9); doc.setTextColor(...CINZA); doc.text("Nada lançado neste período.", M + pad, r.y + 6); r.y += 9; }
      r.y += 8;
    };

    r.nota = (texto, titulo) => {
      doc.setFont("helvetica", "normal"); doc.setFontSize(9.2);
      const linhas = doc.splitTextToSize(texto, W - 2 * M - 12), h = linhas.length * 4.2 + (titulo ? 11 : 7);
      r.espaco(h + 4);
      doc.setFillColor(...CREME); doc.setDrawColor(...OURO); doc.setLineWidth(0.4); doc.roundedRect(M, r.y, W - 2 * M, h, 2.5, 2.5, "FD");
      doc.setFillColor(...OURO); doc.rect(M, r.y + 2.5, 1.4, h - 5, "F");
      let yy = r.y + 6;
      if (titulo) { doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(...AZUL); doc.text(titulo.toUpperCase(), M + 6, yy, { charSpace: 0.4 }); yy += 5; }
      doc.setFont("helvetica", "normal"); doc.setFontSize(9.2); doc.setTextColor(...TINTA); doc.text(linhas, M + 6, yy);
      r.y += h + 8;
    };

    /* Faixa que abre um capítulo (ex.: um mês no relatório de todos os meses). */
    r.capitulo = (titulo, dir) => {
      r.espaco(40);
      doc.setFillColor(...AZUL); doc.roundedRect(M, r.y, W - 2 * M, 12, 2.5, 2.5, "F");
      doc.setFillColor(...OURO); doc.rect(M, r.y + 12, W - 2 * M, 0.8, "F");
      doc.setFont("helvetica", "bold"); doc.setFontSize(12); doc.setTextColor(...OURO_CLARO);
      doc.text(String(titulo), M + 5, r.y + 8);
      if (dir) { doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); doc.setTextColor(222, 228, 238); doc.text(dir, W - M - 5, r.y + 8, { align: "right" }); }
      r.y += 21;
    };

    /* Texto corrido curto que explica o quadro logo abaixo. */
    r.descricao = (texto) => {
      if (!texto) return;
      doc.setFont("helvetica", "italic"); doc.setFontSize(8.4);
      const ls = doc.splitTextToSize(texto, W - 2 * M - 4);
      r.espaco(ls.length * 3.7 + 12);
      doc.setTextColor(...CINZA); doc.text(ls, M + 4, r.y);
      r.y += ls.length * 3.7 + 2.5;
    };

    r.finalizar = () => {
      const n = doc.getNumberOfPages();
      for (let p = 1; p <= n; p++) {
        doc.setPage(p);
        doc.setDrawColor(...OURO); doc.setLineWidth(0.4); doc.line(M, H - 13, W - M, H - 13);
        doc.setFont("times", "bold"); doc.setFontSize(9); doc.setTextColor(...OURO); doc.text("HR", M, H - 8);
        doc.setFont("helvetica", "normal"); doc.setFontSize(7.5); doc.setTextColor(...CINZA);
        doc.text("Controle Financeiro  ·  " + o.titulo + (o.periodo ? "  ·  " + o.periodo : ""), M + 6.5, H - 8);
        doc.text("Página " + p + " de " + n, W - M, H - 8, { align: "right" });
      }
      return doc;
    };

    cabecalhoGrande();
    return r;
  }

  const api = { novo, hojeLbl };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.RelPDF = api;
})(typeof window !== "undefined" ? window : globalThis);

/* ---------- No site: botão "Emitir PDF" em cada aba, montado com o que está na tela ---------- */
(function () {
  if (typeof document === "undefined" || typeof module !== "undefined") return;
  const limpa = s => String(s || "").replace(/\s+/g, " ").replace(/[‹›]/g, "").trim();
  const visivel = el => !!el && el.getClientRects().length > 0 && !el.closest("[hidden]");
  const RX_NEG = /^[−-]\s*R\$|^−/;

  const BRL = v => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);
  function textoCelula(td) {
    const c = td.cloneNode(true), cks = c.querySelectorAll("input[type=checkbox]");
    c.querySelectorAll("button,select,.acts,svg,details,a.btn,.visually-hidden,.sr-only").forEach(b => b.remove());
    c.querySelectorAll("input:not([type=checkbox])").forEach(i => { const v = i.value, n = i.type === "number" && v !== "" ? +v : null;
      i.replaceWith(document.createTextNode(v === "" ? "—" : n != null && td.classList.contains("n") ? BRL(n) : v)); });
    const sozinho = cks.length && !limpa([...c.childNodes].map(n => n.nodeType === 1 && n.querySelector && (n.matches("input") || n.querySelector("input[type=checkbox]")) ? (n.matches("input") ? "" : n.textContent) : n.textContent).join(""));
    cks.forEach(i => i.replaceWith(document.createTextNode(sozinho ? (i.checked ? "Sim" : "Não") : "")));
    c.querySelectorAll("br").forEach(b => b.replaceWith(" "));
    c.querySelectorAll("span,b,label,div,strong,em,i").forEach(e => { e.before(" "); e.after(" "); });
    const subs = [...c.querySelectorAll(".ensub,.sub2,small")].filter(e => !e.parentElement.closest(".ensub,.sub2,small"));
    const sub = subs.map(e => limpa(e.textContent)).filter(Boolean);
    subs.forEach(e => e.remove());
    let t = limpa(c.textContent);
    let st = sub.map(x => x.replace(/^·\s*/, "")).join(" · ");
    if (!t && st) { t = st; st = ""; }
    return { t, s: st };
  }
  function lerTabela(tb) {
    const ths = [...tb.querySelectorAll("thead tr:last-child th")];
    let head = ths.map(th => limpa(th.textContent));
    const corpo = [...tb.querySelectorAll("tbody tr")].filter(tr => !(tr.children.length === 1 || /^(Nenhum|Nenhuma|Sem )/i.test(limpa(tr.textContent)) && tr.querySelector(".empty,[colspan]")));
    if (!corpo.length) return null;
    const cel = corpo.map(tr => [...tr.children].map(td => textoCelula(td)));
    const nc = Math.max(head.length, ...cel.map(l => l.length));
    const cab = Array.from({ length: nc }, (_, i) => head[i] || "");
    const manter = cab.map((h, i) => h || cel.some(l => l[i] && (l[i].t && l[i].t !== "—")));
    const alinhar = cab.map((h, i) => { const th = ths[i], td1 = corpo[0].children[i];
      return (th && th.classList.contains("n")) || (td1 && td1.classList.contains("n")) ? "right" : "left"; });
    if (cab.every(h => !h)) cab.forEach((_, i) => cab[i] = alinhar[i] === "right" ? "Valor" : i === 0 ? "Descrição" : "");
    const idx = cab.map((_, i) => i).filter(i => manter[i]);
    const tf = tb.querySelector("tfoot tr");
    const total = tf ? [...tf.children].flatMap(td => [limpa(td.textContent), ...Array(Math.max(0, (td.colSpan || 1) - 1)).fill("")]) : null;
    return { cab: idx.map(i => cab[i]), al: idx.map(i => alinhar[i]),
      linhas: cel.map(l => idx.map(i => (l[i] || {}).t || "")), subs: cel.map(l => idx.map(i => (l[i] || {}).s || null)),
      total: total ? idx.map(i => total[i] || "") : null };
  }
  function lerKpis(box) {
    return [...box.querySelectorAll(".ckpi,.kpi")].filter(visivel).map(k => ({
      rotulo: limpa(k.querySelector(".l") && k.querySelector(".l").textContent),
      valor: limpa(k.querySelector(".v") && k.querySelector(".v").textContent) || "—",
      nota: (() => { const s = k.querySelector(".s"); if (!s) return ""; const c = s.cloneNode(true); c.querySelectorAll("input").forEach(i => i.remove()); return limpa(c.textContent).slice(0, 48); })(),
      cor: (k.querySelector(".v.neg,.v.down,.v.red") ? "neg" : k.querySelector(".v.pos,.v.up,.v.green") ? "pos" : "")
    })).filter(k => k.rotulo);
  }
  function lerBarras(box) {
    return [...box.querySelectorAll(".bar")].filter(visivel).map(b => { const sp = [...b.children].filter(e => e.tagName === "SPAN"); return [limpa(sp[0] && sp[0].textContent), limpa(sp[sp.length - 1] && sp[sp.length - 1].textContent)]; }).filter(l => l[0]);
  }
  function periodoDe(panel) {
    const m = [...panel.querySelectorAll(".fatnav .mes, .mes")].find(visivel);
    if (m && limpa(m.textContent)) return limpa(m.textContent);
    const sel = [...panel.querySelectorAll("select")].find(s => visivel(s) && /^\d{4}$/.test(s.value));
    if (sel) return "Ano de " + sel.value;
    const inp = [...panel.querySelectorAll('input[type=month]')].find(i => visivel(i) && i.value && !i.closest("form"));
    if (inp) { const [a, mm] = inp.value.split("-"); return ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"][+mm - 1] + " de " + a; }
    const ov = panel.querySelector("#ovMes"); if (ov && limpa(ov.textContent)) return limpa(ov.textContent);
    return "";
  }
  const cap1 = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;

  /* ---------- Período: mexe nas setas de mês/ano da própria aba para ler cada mês ---------- */
  const MES_N = ["janeiro", "fevereiro", "marco", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  const MES_L = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
  const dd = n => String(n).padStart(2, "0");
  const semAc = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const ymNomeL = ym => /^\d{4}$/.test(ym) ? "Ano de " + ym : MES_L[+ym.slice(5) - 1] + " de " + ym.slice(0, 4);
  const ymAdd = (ym, n) => { let a = +ym.slice(0, 4), m = +ym.slice(5) - 1 + n; a += Math.floor(m / 12); m = ((m % 12) + 12) % 12; return a + "-" + dd(m + 1); };
  const hojeYM = () => { const t = new Date(); return t.getFullYear() + "-" + dd(t.getMonth() + 1); };

  function navDe(panel) {
    const nav = [...panel.querySelectorAll(".fatnav")].find(n => visivel(n) && n.querySelector(".mes"));
    if (!nav) return null;
    const bs = [...nav.querySelectorAll("button")]; if (bs.length < 2) return null;
    const n = { lbl: nav.querySelector(".mes"), prev: bs[0], next: bs[bs.length - 1], anual: /ano/i.test(bs[0].getAttribute("aria-label") || "") };
    return posDe(n) ? n : null;
  }
  function posDe(n) {
    const t = semAc(n.lbl.textContent), a = (t.match(/\b(19|20)\d{2}\b/) || [])[0];
    if (!a) return null; if (n.anual) return a;
    const m = MES_N.findIndex(x => t.includes(x)); return m < 0 ? null : a + "-" + dd(m + 1);
  }
  const dist = (n, de, para) => n.anual ? (+para) - (+de) : (+para.slice(0, 4) - +de.slice(0, 4)) * 12 + (+para.slice(5) - +de.slice(5));
  function irPara(n, alvo) {
    const cur = posDe(n); if (!cur) return false;
    const d = dist(n, cur, alvo); for (let i = 0; i < Math.abs(d); i++) (d > 0 ? n.next : n.prev).click();
    return posDe(n) === alvo;
  }

  /* ---------- Leitura da aba (o que está na tela agora) ---------- */
  function lerAba(panel) {
    return [...panel.querySelectorAll(".card")].filter(c => visivel(c) && !c.closest(".secsheet") && !c.parentElement.closest(".card")).map(card => {
      const h = card.querySelector("h2"), sp = card.querySelector("p.sub");
      return {
        tit: limpa(h && h.textContent), sub: limpa(sp && visivel(sp) && sp.textContent),
        hint: [...card.querySelectorAll("p.hint")].filter(visivel).map(e => limpa(e.textContent)).filter(Boolean).join(" "),
        kp: card.querySelector(".ckpis,.kpis") ? lerKpis(card) : [],
        tabs: [...card.querySelectorAll("table")].filter(visivel).map(lerTabela).filter(Boolean),
        barras: lerBarras(card)
      };
    }).filter(b => b.kp.length || b.tabs.length || b.barras.length);
  }
  const largaNaTela = panel => [...panel.querySelectorAll("table")].some(t => visivel(t) && t.querySelectorAll("thead tr:last-child th").length >= 9);
  /* "A pagar em janeiro" -> "A pagar", para casar o mesmo número em meses diferentes. */
  const RX_MESNOME = /\s*(?:\b(?:em|de|do mês de|no mês de)\s+)?\b(?:janeiro|fevereiro|março|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)\b(?:\s*(?:de\s*)?\d{4})?/gi;
  const semMes = s => limpa(String(s || "").replace(RX_MESNOME, "")) || s;
  /* Quadros que já são mês a mês (ex.: Próximos 12 meses) não se repetem em cada página do relatório de vários meses. */
  const RX_MESCURTO = /^(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[a-zç]*\.?\s*(\/|de)?\s*\d{2,4}$/i;
  const serie = linhas => linhas.length >= 3 && linhas.every(l => RX_MESCURTO.test(String(l[0]).trim()));
  const semSeries = blocos => blocos.map(b => ({ ...b, tabs: b.tabs.filter(t => !serie(t.linhas)), barras: serie(b.barras) ? [] : b.barras })).filter(b => b.kp.length || b.tabs.length || b.barras.length);
  const temValor = v => /[1-9]/.test(String(v || ""));
  const vazio = blocos => blocos.every(b => !b.tabs.length && !b.barras.length && !b.kp.some(k => temValor(k.valor)));
  const dinheiro = v => { const m = String(v || "").replace(/\s/g, "").match(/^([−-])?R\$([−-])?([\d.]+(,\d+)?)$/); return m ? (m[1] || m[2] ? -1 : 1) * +m[3].replace(/\./g, "").replace(",", ".") : null; };

  /* ---------- Desenho de uma leitura no PDF ---------- */
  function desenhar(r, blocos, dirKpi) {
    const C = r.cores;
    blocos.forEach(b => {
      let titulou = false;
      const titulo = (t, dir) => { r.secao(t, dir); if (!titulou && b.sub) r.descricao(b.sub); titulou = true; };
      for (let i = 0; i < b.kp.length; i += 4) {
        if (i === 0) titulo(b.tit || "Resumo", dirKpi);
        r.kpis(b.kp.slice(i, i + 4).map((k, j) => ({ rotulo: k.rotulo, valor: k.valor, nota: k.nota, destaque: i === 0 && j === 0, cor: k.cor === "neg" ? C.VERMELHO : k.cor === "pos" ? C.VERDE : null })));
      }
      b.tabs.forEach((t, n) => {
        if (!b.kp.length || n > 0) titulo(n === 0 ? (b.tit || "Lançamentos") : (b.tit || "Lançamentos") + " (" + (n + 1) + ")", t.linhas.length + (t.linhas.length === 1 ? " item" : " itens"));
        const larg = r.W - 2 * r.M, nc = t.cab.length, fs = nc > 8 ? 6.9 : nc > 6 ? 7.8 : 8.8, d = r.doc;
        const tw = (x, bb, f) => { d.setFont("helvetica", bb ? "bold" : "normal"); d.setFontSize(f); return d.getTextWidth(String(x || "")); };
        const palav = (x, bb, f) => Math.max(0, ...String(x || "").split(/\s+/).map(w => tw(w, bb, f)));
        const minW = [], desW = [];
        t.cab.forEach((h, i) => { const bb = i === 0;
          minW[i] = Math.max(palav(h, true, 6.4), ...t.linhas.map(l => palav(l[i], bb, fs))) + 4.6;
          desW[i] = Math.max(minW[i], ...t.linhas.map((l, k) => Math.min(48, Math.max(tw(l[i], bb, fs), tw(t.subs[k][i], false, fs - 1.6))) + 4.6)); });
        let ws = desW.slice(); const sD = ws.reduce((a, x) => a + x, 0);
        if (sD > larg) { const sM = minW.reduce((a, x) => a + x, 0);
          ws = sM >= larg ? minW.map(w => w * larg / sM) : desW.map((w, i) => minW[i] + (w - minW[i]) * (larg - sM) / (sD - sM)); }
        else ws = ws.map(w => w * larg / sD);
        const cols = t.cab.map((h, i) => ({ t: h, w: ws[i], a: t.al[i], b: i === 0 || (t.al[i] === "right" && /valor|total/i.test(h)),
          cor: v => RX_NEG.test(v) ? C.VERMELHO : /^Sim$|^Pago$|^pago/i.test(v) ? C.VERDE : /^Não$|atrasad|vencid/i.test(v) ? C.VERMELHO : null }));
        r.tabela(cols, t.linhas, { total: t.total, subs: t.subs, fonte: fs });
      });
      if (b.barras.length && !b.tabs.length) {
        if (!b.kp.length) titulo(b.tit || "Resumo", "");
        r.tabela([{ t: "Item", b: true }, { t: "Valor", w: 60, a: "right" }], b.barras);
      }
      if (b.hint) { r.descricao("Como ler: " + b.hint); r.y += 4; }
    });
  }

  /* Quadro "andamento mês a mês": uma linha por mês com os números principais da aba. */
  function andamento(r, leituras, anual) {
    const base = leituras.find(l => l.blocos.some(b => b.kp.length && b.kp.some(k => temValor(k.valor)))) || leituras.find(l => l.blocos.some(b => b.kp.length));
    const rot = base ? base.blocos.find(b => b.kp.length).kp.slice(0, 5).map(k => semMes(k.rotulo)) : [];
    const acha = (l, ro) => { for (const b of l.blocos) { const k = b.kp.find(x => semAc(semMes(x.rotulo)) === semAc(ro)); if (k) return k.valor; } return "—"; };
    const nLanc = l => l.blocos.reduce((s, b) => s + b.tabs.reduce((t, x) => t + x.linhas.length, 0), 0);
    const cab = [anual ? "Ano" : "Mês", ...rot, "Lançamentos"];
    const linhas = leituras.map(l => [ymNomeL(l.pos).replace(/^Ano de /, ""), ...rot.map(ro => acha(l, ro)), String(nLanc(l))]);
    const total = ["Total do período", ...rot.map((_, i) => { const vs = linhas.map(ln => ln[i + 1]).filter(v => v !== "—"), ns = vs.map(dinheiro);
      return vs.length && ns.every(x => x != null) ? BRL(ns.reduce((a, x) => a + x, 0)) : ""; }), String(linhas.reduce((s, ln) => s + +ln[ln.length - 1], 0))];
    const C = r.cores;
    r.secao(anual ? "Andamento ano a ano" : "Andamento mês a mês", leituras.length + (anual ? " anos" : " meses"));
    r.descricao("Um resumo de cada " + (anual ? "ano" : "mês") + " com os números principais desta aba. Nas páginas seguintes vem o detalhe de cada " + (anual ? "ano" : "mês") + " que teve movimento.");
    r.tabela(cab.map((t, i) => ({ t, w: i === 0 ? 34 : i === cab.length - 1 ? 26 : undefined, a: i === 0 ? "left" : "right", b: i === 0,
      cor: v => RX_NEG.test(v) ? C.VERMELHO : null })), linhas, { total });
  }

  /* modo: { tipo: "tela" } | { tipo: "lista", posicoes: ["2026-01", ...], resumoSo: bool } */
  function montar(aba, modo = { tipo: "tela" }) {
    const panel = document.querySelector(`[data-panel="${aba}"]`), btn = document.querySelector(`nav.tabs [data-tab="${aba}"] .tl`);
    const nome = limpa(btn ? btn.textContent : aba);
    const nav = navDe(panel);
    let leituras, periodo, larga = false;
    if (modo.tipo === "lista" && nav) {
      const volta = posDe(nav);
      leituras = [];
      try {
        modo.posicoes.forEach(pos => { if (!irPara(nav, pos)) return; leituras.push({ pos, blocos: modo.posicoes.length > 1 ? semSeries(lerAba(panel)) : lerAba(panel) }); larga = larga || largaNaTela(panel); });
      } finally { irPara(nav, volta); }
      const ps = modo.posicoes, a = ps[0], z = ps[ps.length - 1];
      periodo = ps.length === 1 ? ymNomeL(a) : nav.anual ? "De " + a + " a " + z
        : a.slice(0, 4) === z.slice(0, 4) && a.slice(5) === "01" && z.slice(5) === "12" ? "Todos os meses de " + a.slice(0, 4)
        : MES_L[+a.slice(5) - 1].slice(0, 3) + "/" + a.slice(0, 4) + " a " + MES_L[+z.slice(5) - 1].slice(0, 3) + "/" + z.slice(0, 4);
    } else {
      leituras = [{ pos: nav ? posDe(nav) : "", blocos: lerAba(panel) }];
      larga = largaNaTela(panel);
      periodo = cap1(periodoDe(panel));
    }
    const varios = leituras.length > 1 || (modo.tipo === "lista" && modo.posicoes.length > 1);
    const r = RelPDF.novo({ titulo: "Relatório · " + nome,
      sub: varios ? "O andamento de cada " + (nav && nav.anual ? "ano" : "mês") + ", com os totais e os lançamentos" : "O que aconteceu " + (periodo ? "em " + periodo.replace(/^Ano de /, "") : "até hoje") + ", com os totais e os lançamentos",
      periodo, paisagem: larga });
    if (varios) {
      andamento(r, leituras, nav && nav.anual);
      if (!modo.resumoSo) {
        const comMov = leituras.filter(l => !vazio(l.blocos));
        comMov.forEach(l => { r.novaPagina(); r.capitulo(ymNomeL(l.pos), nome); desenhar(r, l.blocos, ""); });
        const sem = leituras.filter(l => vazio(l.blocos)).map(l => ymNomeL(l.pos).replace(/^Ano de /, ""));
        if (sem.length) r.nota((sem.length === 1 ? "Sem movimento em " : "Sem movimento nestes períodos: ") + sem.join(", ") + ".", "Períodos sem lançamentos");
      }
    } else if (!leituras[0] || !leituras[0].blocos.length) {
      r.nota("Esta aba ainda não tem lançamentos para mostrar no período escolhido.", "Sem dados");
    } else desenhar(r, leituras[0].blocos, periodo);
    r.nota("Relatório gerado a partir dos lançamentos da aba " + nome + (periodo ? " (" + periodo + ")" : "") + ", do jeito que aparecem no site no momento da emissão. Valores em vermelho são negativos, atrasados ou não pagos; em verde, pagos ou positivos.", "Sobre este relatório");
    return { doc: r.finalizar(), nome: ("Relatorio " + nome + (periodo ? " " + periodo : "")).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[\/\\:*?"<>|]+/g, "-").replace(/\s+/g, " ").trim() + ".pdf" };
  }

  async function emitir(aba, b, modo) {
    if (!window.jspdf) { alert("O gerador de PDF não carregou. Recarregue a página."); return; }
    const txt = b.innerHTML; b.disabled = true; b.textContent = "Gerando…";
    try {
      await new Promise(ok => setTimeout(ok, 30));
      const { doc, nome } = montar(aba, modo), blob = doc.output("blob");
      const dl = window.claude ? await window.claude.use("downloads").catch(() => null) : null;
      if (dl) await dl.save({ filename: nome, data: blob });
      else { const u = URL.createObjectURL(blob), a = document.createElement("a"); a.href = u; a.download = nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
    } catch (e) { console.error(e); alert("Não foi possível gerar o PDF."); }
    finally { b.disabled = false; b.innerHTML = txt; }
  }

  /* ---------- Janela "Emitir PDF": escolher o mês, todos os meses do ano ou um período ---------- */
  const dlg = document.createElement("dialog"); dlg.id = "pdfDlg"; dlg.setAttribute("aria-labelledby", "pdfTit");
  dlg.innerHTML = `<h2 id="pdfTit">Emitir PDF</h2><p class="sub" id="pdfSub"></p>
    <form method="dialog" id="pdfForm">
      <label class="pdfop"><input type="radio" name="pdfModo" value="mes" checked><span><b id="pdfMesTxt">Um mês</b><small id="pdfMesAj">Tudo o que aconteceu no mês, com os detalhes de cada lançamento</small></span></label>
      <div class="pdfsub" data-op="mes"><input type="month" id="pdfMes"><select id="pdfAnoSo" hidden></select></div>
      <label class="pdfop"><input type="radio" name="pdfModo" value="ano"><span><b id="pdfAnoTxt">Todos os meses de um ano</b><small id="pdfAnoAj">Primeiro um quadro com o andamento de cada mês, depois uma página por mês</small></span></label>
      <div class="pdfsub" data-op="ano"><select id="pdfAno"></select></div>
      <label class="pdfop" id="pdfPerOp"><input type="radio" name="pdfModo" value="per"><span><b>De um mês até outro</b><small>Escolha o primeiro e o último mês</small></span></label>
      <div class="pdfsub" data-op="per"><input type="month" id="pdfDe"><span>até</span><input type="month" id="pdfAte"></div>
      <label class="pdfchk"><input type="checkbox" id="pdfResumo"> Só o quadro do andamento, sem uma página para cada mês</label>
      <p class="pdferr" id="pdfErr" hidden></p>
      <div class="edbtns"><button type="button" class="btn ghost" id="pdfCancel">Cancelar</button><button type="submit" class="btn" id="pdfOk">Gerar PDF</button></div>
    </form>`;
  document.body.appendChild(dlg);
  const $d = s => dlg.querySelector(s);
  let atual = null;
  function abrir(aba, b) {
    const panel = document.querySelector(`[data-panel="${aba}"]`), nav = navDe(panel);
    if (!nav) { emitir(aba, b, { tipo: "tela" }); return; }
    atual = { aba, b, nav };
    const pos = posDe(nav), anual = nav.anual, anoAgora = new Date().getFullYear();
    const nome = limpa((document.querySelector(`nav.tabs [data-tab="${aba}"] .tl`) || {}).textContent || aba);
    $d("#pdfSub").textContent = "Aba " + nome + ". Escolha o período do relatório.";
    $d("#pdfMesTxt").textContent = anual ? "Um ano" : "Um mês";
    $d("#pdfMesAj").textContent = anual ? "Tudo o que aconteceu no ano, com os detalhes de cada lançamento" : "Tudo o que aconteceu no mês, com os detalhes de cada lançamento";
    $d("#pdfAnoTxt").textContent = anual ? "Vários anos" : "Todos os meses de um ano";
    $d("#pdfAnoAj").textContent = anual ? "Um quadro com o andamento de cada ano, depois uma página por ano (anos sem nada ficam de fora)" : "Primeiro um quadro com o andamento de cada mês, depois uma página por mês (meses sem nada ficam de fora)";
    $d("#pdfPerOp").hidden = anual; dlg.querySelector('[data-op="per"]').hidden = anual;
    const pa = +(anual ? pos : pos.slice(0, 4)), anos = [];
    for (let a = Math.min(pa, anoAgora) - 6; a <= Math.max(pa, anoAgora) + 1; a++) anos.push(a);
    $d("#pdfMes").hidden = anual; $d("#pdfAnoSo").hidden = !anual;
    $d("#pdfAnoSo").innerHTML = anos.map(a => `<option ${a === pa ? "selected" : ""}>${a}</option>`).join("");
    $d("#pdfAno").innerHTML = anual ? `<option value="v">De ${anoAgora - 5} a ${anoAgora + 1}</option>` : anos.map(a => `<option ${a === pa ? "selected" : ""}>${a}</option>`).join("");
    if (!anual) { $d("#pdfMes").value = pos; $d("#pdfDe").value = pa + "-01"; $d("#pdfAte").value = pos; }
    dlg.querySelector('input[value="mes"]').checked = true; $d("#pdfResumo").checked = false; $d("#pdfErr").hidden = true;
    sync(); dlg.showModal();
  }
  function sync() {
    const m = (dlg.querySelector('input[name="pdfModo"]:checked') || {}).value;
    dlg.querySelectorAll(".pdfsub").forEach(s => s.classList.toggle("on", s.dataset.op === m));
    $d("#pdfResumo").closest("label").hidden = m === "mes";
  }
  dlg.addEventListener("change", e => { if (e.target.name === "pdfModo") sync(); });
  dlg.querySelectorAll(".pdfsub").forEach(s => s.addEventListener("focusin", () => { dlg.querySelector(`input[value="${s.dataset.op}"]`).checked = true; sync(); }));
  $d("#pdfCancel").addEventListener("click", () => dlg.close());
  $d("#pdfForm").addEventListener("submit", e => {
    e.preventDefault(); if (!atual) return;
    const { aba, b, nav } = atual, m = dlg.querySelector('input[name="pdfModo"]:checked').value, err = t => { $d("#pdfErr").textContent = t; $d("#pdfErr").hidden = false; };
    let posicoes = [];
    if (m === "mes") { const v = nav.anual ? $d("#pdfAnoSo").value : $d("#pdfMes").value; if (!v) return err("Escolha o mês."); posicoes = [v]; }
    else if (m === "ano") {
      if (nav.anual) { const a0 = new Date().getFullYear(); for (let a = a0 - 5; a <= a0 + 1; a++) posicoes.push(String(a)); }
      else { const a = $d("#pdfAno").value; for (let i = 1; i <= 12; i++) posicoes.push(a + "-" + dd(i)); }
    } else {
      let de = $d("#pdfDe").value, ate = $d("#pdfAte").value; if (!de || !ate) return err("Escolha o primeiro e o último mês.");
      if (de > ate) [de, ate] = [ate, de];
      for (let p = de; p <= ate && posicoes.length < 60; p = ymAdd(p, 1)) posicoes.push(p);
    }
    dlg.close();
    emitir(aba, b, { tipo: "lista", posicoes, resumoSo: m !== "mes" && $d("#pdfResumo").checked });
  });

  const st = document.createElement("style");
  st.textContent = `.pdfbar{display:flex;justify-content:flex-end;margin:0 0 10px}.pdfbar .btn{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--accent);color:var(--accent)}.pdfbar .btn svg{width:16px;height:16px}body.guest .pdfbar{display:none}
dialog#pdfDlg{border:1px solid var(--line);border-radius:14px;padding:20px;background:var(--surface);color:var(--ink);width:min(480px,calc(100vw - 32px));max-height:calc(100dvh - 32px);overflow:auto;box-shadow:0 20px 60px rgba(0,0,0,.25)}
dialog#pdfDlg::backdrop{background:rgba(5,10,20,.6)}
#pdfDlg h2{margin:0 0 2px}#pdfDlg form{display:flex;flex-direction:column;gap:8px;margin-top:12px}
.pdfop{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border:1px solid var(--line);border-radius:10px;cursor:pointer;background:var(--surface-2)}
.pdfop:has(input:checked){border-color:var(--accent);background:var(--accent-soft)}
.pdfop input{margin:4px 0 0;width:18px;height:18px;flex:none;padding:0;accent-color:var(--accent)}.pdfop span{display:flex;flex-direction:column;flex:1;text-align:left}.pdfop small{color:var(--ink-3);font-size:12px}
.pdfsub{display:none;gap:8px;align-items:center;padding:0 0 4px 34px}.pdfsub.on{display:flex}.pdfsub[hidden]{display:none!important}
.pdfsub input,.pdfsub select{background:var(--surface-2);color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:7px 9px;font:inherit}
.pdfchk{display:flex;gap:8px;align-items:center;font-size:13px;color:var(--ink-2);margin-top:4px}.pdfchk input{width:18px;height:18px;flex:none;margin:0;accent-color:var(--accent)}
.pdferr{color:#ff8a7a;font-size:13px;margin:0}`;
  document.head.appendChild(st);
  const ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M12 11v6M9 14l3 3 3-3"/></svg>';
  document.querySelectorAll("section.panel[data-panel]").forEach(p => {
    const aba = p.dataset.panel; if (aba === "lancar" || aba === "aporte") return;
    const bar = document.createElement("div"); bar.className = "pdfbar";
    bar.innerHTML = `<button type="button" class="btn ghost small" title="Baixar um PDF para imprimir: um mês, todos os meses de um ano ou um período">${ICO}Emitir PDF</button>`;
    bar.firstChild.addEventListener("click", e => abrir(aba, e.currentTarget));
    p.insertBefore(bar, p.firstChild);
  });
  window.RelPDF.montarAba = montar;
})();
