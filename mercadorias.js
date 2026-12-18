/* Aba Mercadorias: o que foi comprado, quando, quanto e por quanto, para comparar o preço de cada produto.
   Cada item comprado é um documento na coleção "mercadorias" (tabela cf_docs):
   {data 'YYYY-MM-DD', produto, qtd, un (kg|un|L|pct|cx|dz), preco (por unidade), total, loja?, obs?}.
   O quadro "Comparar preços" mostra as 3 últimas compras de cada produto; o histórico guarda todas. */
(function () {
const $ = id => document.getElementById(id);
const COL = "mercadorias";
const brl = v => "R$ " + (Number(v) || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const nq = v => (Number(v) || 0).toLocaleString("pt-BR", { maximumFractionDigits: 3 });
const r2 = v => Math.round((Number(v) + Number.EPSILON) * 100) / 100;
const dataLbl = d => { if (!d) return ""; const [y, m, dd] = d.split("-"); return dd + "/" + m + "/" + y; };
const hoje = () => { const t = new Date(); return t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0"); };
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const chave = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
const UN = { kg: "kg", un: "un", L: "L", pct: "pct", cx: "cx", dz: "dz" };
const unOpts = sel => Object.keys(UN).map(u => `<option value="${u}"${u === sel ? " selected" : ""}>${UN[u]}</option>`).join("");
const msg = (t, ok) => { const m = $("mcMsg"); if (!m) return; m.textContent = t; m.className = "msg " + (ok ? "ok" : "err"); clearTimeout(msg.t); msg.t = setTimeout(() => { m.textContent = ""; }, 4000); };

let itens = [], db = null, editId = null, armed = null, filtro = "", busca = "";

/* ---------- produtos e as 3 últimas compras ---------- */
function produtos() {
  const by = new Map();
  itens.forEach(x => { const k = chave(x.produto); if (!k) return; if (!by.has(k)) by.set(k, { nome: x.produto, compras: [] }); by.get(k).compras.push(x); });
  const L = [...by.values()];
  L.forEach(p => {
    p.compras.sort((a, b) => (b.data || "").localeCompare(a.data || "") || (+b.criado || 0) - (+a.criado || 0));
    p.nome = p.compras[0].produto; p.un = p.compras[0].un || "un";
    const ps = p.compras.map(c => +c.preco || 0).filter(v => v > 0);
    p.min = ps.length ? Math.min(...ps) : 0; p.max = ps.length ? Math.max(...ps) : 0;
    p.gasto = p.compras.reduce((a, c) => a + (+c.total || 0), 0);
  });
  return L.sort((a, b) => (b.compras[0].data || "").localeCompare(a.compras[0].data || "") || a.nome.localeCompare(b.nome, "pt"));
}
function variacao(atual, ant) {
  if (!ant || !(+ant.preco) || !(+atual.preco)) return "";
  const d = (+atual.preco - +ant.preco) / +ant.preco;
  if (Math.abs(d) < 0.005) return `<span class="mini">igual à anterior</span>`;
  const p = (Math.abs(d) * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + "%";
  return d > 0 ? `<span class="mini down">▲ subiu ${p}</span>` : `<span class="mini up">▼ caiu ${p}</span>`;
}
function celCompra(c, ant, un, lbl) {
  if (!c) return `<td class="num" data-label="${lbl}"><span class="sub2">—</span></td>`;
  return `<td class="num" data-label="${lbl}"><span><b>${brl(c.preco)}</b>/${esc(UN[un] || un)}</span><span class="ensub">${dataLbl(c.data)} · ${nq(c.qtd)} ${esc(UN[c.un] || c.un || "")}${c.loja ? " · " + esc(c.loja) : ""}</span>${variacao(c, ant)}</td>`;
}

/* ---------- telas ---------- */
function renderComparar() {
  const t = $("mcTblCmp"); if (!t) return;
  let L = produtos();
  const b = chave(busca); if (b) L = L.filter(p => chave(p.nome).includes(b));
  t.innerHTML = `<thead><tr><th>Produto</th><th>Última compra</th><th>Penúltima</th><th>Antepenúltima</th><th class="n">Menor / maior</th><th></th></tr></thead><tbody>` +
    (L.length ? L.map(p => { const c = p.compras;
      return `<tr><td><b>${esc(p.nome)}</b> <span class="sub2">${c.length} compra${c.length > 1 ? "s" : ""}</span></td>` +
        celCompra(c[0], c[1], p.un, "Última compra") +
        celCompra(c[1], c[2], p.un, "Penúltima") +
        celCompra(c[2], c[3], p.un, "Antepenúltima") +
        `<td class="n" data-label="Menor / maior">${brl(p.min)} / ${brl(p.max)}<span class="ensub">gasto total ${brl(p.gasto)}</span></td>` +
        `<td style="width:1%"><span class="acts"><button class="btn ghost small" type="button" data-mcver="${esc(p.nome)}">Ver todas</button><button class="btn small" type="button" data-mcnova="${esc(p.nome)}">Comprei de novo</button></span></td></tr>`; }).join("")
      : `<tr><td colspan="6" class="empty">${b ? "Nenhum produto com esse nome." : "Nenhuma mercadoria lançada ainda. Use “Nova compra” para lançar o que você comprou."}</td></tr>`) + "</tbody>";
}
function renderHist() {
  const t = $("mcTblHist"); if (!t) return;
  const sel = $("mcFiltro"), nomes = produtos().map(p => p.nome).sort((a, b) => a.localeCompare(b, "pt"));
  if (filtro && !nomes.some(n => chave(n) === chave(filtro))) filtro = "";
  sel.innerHTML = `<option value="">Todos os produtos</option>` + nomes.map(n => `<option${chave(n) === chave(filtro) ? " selected" : ""}>${esc(n)}</option>`).join("");
  $("mcProdList").innerHTML = nomes.map(n => `<option value="${esc(n)}">`).join("");
  $("mcLojaList").innerHTML = [...new Set(itens.map(x => x.loja).filter(Boolean))].map(n => `<option value="${esc(n)}">`).join("");
  const L = itens.filter(x => !filtro || chave(x.produto) === chave(filtro))
    .sort((a, b) => (b.data || "").localeCompare(a.data || "") || (a.produto || "").localeCompare(b.produto || "", "pt"));
  const tot = L.reduce((a, x) => a + (+x.total || 0), 0);
  t.innerHTML = `<thead><tr><th>Data</th><th>Produto</th><th class="n">Quantidade</th><th class="n">Preço</th><th class="n">Total</th><th>Loja</th><th></th></tr></thead><tbody>` +
    (L.length ? L.map(x => `<tr><td><b>${dataLbl(x.data)}</b></td><td data-label="Produto">${esc(x.produto)}${x.obs ? `<span class="ensub">${esc(x.obs)}</span>` : ""}</td>
      <td class="n" data-label="Quantidade">${nq(x.qtd)} ${esc(UN[x.un] || x.un || "")}</td><td class="n" data-label="Preço">${brl(x.preco)}/${esc(UN[x.un] || x.un || "un")}</td>
      <td class="n" data-label="Total"><b>${brl(x.total)}</b></td><td data-label="Loja">${esc(x.loja || "—")}</td>
      <td style="width:1%"><span class="acts"><button class="btn ghost small" type="button" data-mced="${esc(x.id)}">Editar</button><button class="btn ${armed === x.id ? "danger" : "ghost"} small" type="button" data-mcdel="${esc(x.id)}">${armed === x.id ? "Confirmar" : "Excluir"}</button></span></td></tr>`).join("")
      : `<tr><td colspan="7" class="empty">Nada lançado ainda.</td></tr>`) + "</tbody>" +
    (L.length > 1 ? `<tfoot><tr><td>Total (${L.length})</td><td></td><td></td><td></td><td class="n" data-label="Total">${brl(tot)}</td><td></td><td></td></tr></tfoot>` : "");
}
function renderKpis() {
  const k = $("mcKpis"); if (!k) return;
  const P = produtos(), ult = itens.reduce((a, x) => (x.data || "") > a ? x.data : a, "");
  const mes = hoje().slice(0, 7), noMes = itens.filter(x => (x.data || "").slice(0, 7) === mes).reduce((a, x) => a + (+x.total || 0), 0);
  let sub = 0, cai = 0; P.forEach(p => { const [a, b] = p.compras; if (a && b && +b.preco) { if (+a.preco > +b.preco * 1.005) sub++; else if (+a.preco < +b.preco * 0.995) cai++; } });
  const kp = (l, v, s, c = "") => `<div class="ckpi"><div class="l">${l}</div><div class="v ${c}">${v}</div><div class="s">${s}</div></div>`;
  k.innerHTML = kp("Produtos", String(P.length), itens.length + " compra(s) guardada(s)" + (ult ? " · última " + dataLbl(ult) : "")) +
    kp("Gasto neste mês", brl(noMes), "em mercadorias lançadas aqui", noMes > 0.004 ? "down" : "") +
    kp("Na última compra", sub + (sub === 1 ? " subiu" : " subiram"), cai + (cai === 1 ? " caiu" : " caíram") + " em relação à compra anterior", sub > cai ? "down" : cai ? "up" : "");
}
function render() { renderKpis(); renderComparar(); renderHist(); }

/* ---------- formulário: uma compra com vários itens (ou um item ao editar) ---------- */
function linha(x = {}) {
  const d = document.createElement("div"); d.className = "mcrow";
  d.innerHTML = `<label class="fld mcp">Produto<input class="mcProd" list="mcProdList" autocomplete="off" maxlength="120" required value="${esc(x.produto || "")}" placeholder="ex.: Carne bovina filé mignon"></label>
    <label class="fld">Quantidade<input class="mcQtd" type="number" step="0.001" min="0" inputmode="decimal" required value="${x.qtd ?? ""}"></label>
    <label class="fld">Unidade<select class="mcUn">${unOpts(x.un || "kg")}</select></label>
    <label class="fld">Preço por unidade (R$)<input class="mcPreco" type="number" step="0.01" min="0" inputmode="decimal" value="${x.preco ?? ""}"></label>
    <label class="fld">Total (R$)<input class="mcTotal" type="number" step="0.01" min="0" inputmode="decimal" value="${x.total ?? ""}"></label>
    <button class="btn ghost small mcRm" type="button" aria-label="Tirar este item" title="Tirar este item">✕</button>`;
  const q = d.querySelector(".mcQtd"), p = d.querySelector(".mcPreco"), t = d.querySelector(".mcTotal"), pr = d.querySelector(".mcProd");
  q.addEventListener("input", () => { if (p.value !== "" && q.value !== "") t.value = r2(+q.value * +p.value).toFixed(2); });
  p.addEventListener("input", () => { if (p.value !== "" && q.value !== "") t.value = r2(+q.value * +p.value).toFixed(2); });
  t.addEventListener("input", () => { if (t.value !== "" && +q.value > 0) p.value = r2(+t.value / +q.value).toFixed(2); });
  pr.addEventListener("change", () => { const P = produtos().find(z => chave(z.nome) === chave(pr.value)); if (P) { d.querySelector(".mcUn").value = P.un; if (p.value === "") p.placeholder = "antes " + brl(P.compras[0].preco).replace("R$ ", ""); } });
  d.querySelector(".mcRm").addEventListener("click", () => { if ($("mcItens").children.length > 1) d.remove(); });
  return d;
}
function abrir(x, novoProduto) {
  const f = $("mcForm"); f.hidden = false; editId = x ? x.id : null;
  $("mcFormTit").textContent = x ? "Editar item" : "Nova compra";
  $("mcData").value = x ? x.data : hoje(); $("mcLoja").value = x ? (x.loja || "") : "";
  const box = $("mcItens"); box.innerHTML = ""; box.appendChild(linha(x || (novoProduto ? { produto: novoProduto, un: (produtos().find(z => chave(z.nome) === chave(novoProduto)) || {}).un } : {})));
  $("mcMais").hidden = !!x;
  f.scrollIntoView({ block: "start", behavior: "smooth" });
  setTimeout(() => { const i = box.querySelector(novoProduto ? ".mcQtd" : ".mcProd"); if (i) i.focus(); }, 300);
}
function fechar() { $("mcForm").hidden = true; editId = null; }

async function salvar(e) {
  e.preventDefault(); if (!db) { msg("Sem conexão com a base."); return; }
  const data = $("mcData").value, loja = $("mcLoja").value.trim();
  const L = [...$("mcItens").children].map(r => {
    const qtd = +r.querySelector(".mcQtd").value || 0; let preco = r.querySelector(".mcPreco").value, total = r.querySelector(".mcTotal").value;
    preco = preco === "" ? (qtd ? r2(+total / qtd) : 0) : +preco; total = total === "" ? r2(qtd * preco) : +total;
    const o = { data, produto: r.querySelector(".mcProd").value.trim(), qtd, un: r.querySelector(".mcUn").value, preco: r2(preco), total: r2(total) };
    if (loja) o.loja = loja; return o;
  }).filter(o => o.produto);
  if (!data || !L.length) { msg("Preencha a data e pelo menos um produto."); return; }
  if (L.some(o => !(o.qtd > 0) || !(o.total > 0))) { msg("Cada item precisa de quantidade e de preço ou total."); return; }
  // usa o nome que já existe (mesma escrita), para o produto não aparecer duas vezes
  const P = produtos(); L.forEach(o => { const p = P.find(z => chave(z.nome) === chave(o.produto)); if (p) o.produto = p.nome; });
  const b = $("mcSalvar"); b.disabled = true;
  try {
    if (editId) { const old = itens.find(x => x.id === editId) || {}; await db.collection(COL).doc(editId).set({ ...(old.obs ? { obs: old.obs } : {}), ...(old.criado ? { criado: old.criado } : {}), ...L[0] }); }
    else { let t = Date.now(); for (const o of L) await db.collection(COL).add({ ...o, criado: t++ }); }
    msg(editId ? "Item atualizado." : (L.length > 1 ? L.length + " itens lançados." : "Item lançado."), true); fechar();
  } catch (_) { msg("Não foi possível salvar agora. Tente de novo."); }
  finally { b.disabled = false; }
}

document.addEventListener("click", async e => {
  const t = e.target.closest("[data-mcver],[data-mcnova],[data-mced],[data-mcdel],#mcNova,#mcMais,#mcCancel"); if (!t) return;
  if (t.id === "mcNova") abrir(null);
  else if (t.id === "mcMais") { $("mcItens").appendChild(linha({ un: "kg" })); $("mcItens").lastElementChild.querySelector(".mcProd").focus(); }
  else if (t.id === "mcCancel") fechar();
  else if (t.dataset.mcver != null) { filtro = t.dataset.mcver; renderHist(); $("mcHistCard").scrollIntoView({ block: "start", behavior: "smooth" }); }
  else if (t.dataset.mcnova != null) abrir(null, t.dataset.mcnova);
  else if (t.dataset.mced) { const x = itens.find(z => z.id === t.dataset.mced); if (x) abrir(x); }
  else if (t.dataset.mcdel) {
    const id = t.dataset.mcdel;
    if (armed !== id) { armed = id; renderHist(); setTimeout(() => { if (armed === id) { armed = null; renderHist(); } }, 4000); return; }
    armed = null; try { await db.collection(COL).doc(id).delete(); msg("Item excluído.", true); } catch (_) { msg("Não foi possível excluir agora."); }
  }
});
if ($("mcForm")) {
  $("mcForm").addEventListener("submit", salvar);
  $("mcFiltro").addEventListener("change", e => { filtro = e.target.value; renderHist(); });
  $("mcBusca").addEventListener("input", e => { busca = e.target.value; renderComparar(); });
}
render();
(async () => {
  const cl = window.claude; if (!cl) return;
  try { const u = await cl.use("user"); if (u && !(await u.canEdit())) return; } catch (e) {}
  db = await cl.use("db"); if (!db) return;
  db.collection(COL).onSnapshot(s => { itens = s.docs.map(d => ({ id: d.id, ...d.data() })); render(); }, () => {});
})();
})();
