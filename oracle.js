/* Оракул — онлайн-расклады. Сейчас: Кумалак (41 камень). Подключается в материале строкой [[oracle:kumalak]],
   кнопка методического пособия — строкой [[manual:kumalak]] */
(function(){
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
  const ctx = () => (window.BLANKS_CTX ? window.BLANKS_CTX() : { lang:"ru" });
  const fmt = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => o[k] != null ? o[k] : "");
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

  /* делим n камней на k кучек «на глаз»: примерно поровну, но не точно, в каждой минимум 1 */
  function splitPile(n, k){
    for (;;) {
      const w = Array.from({ length:k }, () => 0.6 + Math.random() * 0.8);
      const sum = w.reduce((a, b) => a + b, 0);
      const parts = w.map(x => Math.max(1, Math.round(n * x / sum)));
      const diff = n - parts.reduce((a, b) => a + b, 0);
      parts[rnd(0, k - 1)] += diff;
      if (parts.every(p => p >= 1)) return parts;
    }
  }
  const restOf = (n, by) => (n % by === 0 ? by : n % by);

  /* полный расчёт большого расклада */
  function computeBig(){
    let pile = 41; const rounds = [];
    for (let r = 0; r < 3; r++) {
      const parts = splitPile(pile, 3);
      const rests = parts.map(p => restOf(p, 4));
      const back = pile - rests.reduce((a, b) => a + b, 0);
      rounds.push({ pile, parts, rests, back });
      pile = back;
      if (r === 0 && rests.join("-") === "3-3-3") return { rounds, gold:true };
    }
    return { rounds, gold:false, last:pile, lastRest:restOf(pile, 3) };
  }

  /* ---------- оформление ---------- */
  const CSS = `
.kum{margin:14px 0 24px}
.kum-modes{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}
.kum-modes button{background:transparent;border:1px solid var(--line,rgba(217,178,95,.5));color:var(--gold,#f5d796);border-radius:18px;padding:7px 14px;cursor:pointer;font-size:14px}
.kum-modes button.on{background:linear-gradient(135deg,var(--btn1,#6a4fd0),var(--btn2,#3c2c8a));border-color:var(--gold,#f5d796);color:#fff}
.kum-hint{color:var(--muted,#c3b9e6);font-size:14px;margin:4px 0 10px}
.kum textarea{width:100%;min-height:58px;border-radius:12px;border:1px solid var(--line,rgba(217,178,95,.5));background:var(--input,rgba(0,0,0,.25));color:var(--text,#f3efff);padding:10px 12px;font:inherit;resize:vertical;box-sizing:border-box}
.kum-btns{display:flex;gap:10px;flex-wrap:wrap;margin:12px 0}
.kum-board{position:relative;width:100%;max-width:560px;height:500px;margin:6px auto 0;border-radius:18px;border:1px solid var(--line-soft,rgba(217,178,95,.22));
  background:radial-gradient(ellipse at 50% 20%,rgba(140,110,240,.22),rgba(0,0,0,.25) 70%);overflow:hidden;user-select:none}
.kum-cap{position:absolute;left:10px;right:10px;top:8px;text-align:center;color:var(--gold,#f5d796);font-size:14px;line-height:1.35;min-height:38px;z-index:3}
.kum-stone{position:absolute;width:13px;height:13px;margin:-6.5px 0 0 -6.5px;border-radius:50%;
  background:radial-gradient(circle at 35% 30%,#f3e3c0,#b98b4e 55%,#6b4a24);box-shadow:0 1px 2px rgba(0,0,0,.6);
  transition:left .55s ease,top .55s ease,opacity .4s ease,transform .4s ease;z-index:2}
.kum-stone.out{opacity:0;transform:scale(.3)}
.kum-pl{position:absolute;transform:translateX(-50%);color:var(--muted,#c3b9e6);font-size:13px;z-index:3;white-space:nowrap}
.kum-pl b{color:var(--gold,#f5d796);font-size:16px}
.kum-pick{position:absolute;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;border:2px dashed var(--gold,#f5d796);background:rgba(217,178,95,.08);cursor:pointer;z-index:4;animation:kumPulse 1.4s ease-in-out infinite}
@keyframes kumPulse{0%,100%{box-shadow:0 0 0 0 rgba(217,178,95,.35)}50%{box-shadow:0 0 0 10px rgba(217,178,95,0)}}
.kum-cell{position:absolute;width:76px;height:62px;margin:-31px 0 0 -38px;border-radius:12px;border:1px solid var(--line,rgba(217,178,95,.5));background:rgba(20,17,58,.55);z-index:1}
.kum-cell i{position:absolute;left:6px;top:3px;font-style:normal;font-size:11px;color:var(--muted,#c3b9e6)}
.kum-cell em{position:absolute;right:6px;bottom:3px;font-style:normal;font-size:16px;color:var(--gold,#f5d796)}
.kum-cell.odd{box-shadow:0 0 12px rgba(245,215,150,.45)}
.kum-lbl{position:absolute;font-size:11px;color:var(--muted,#c3b9e6);z-index:1;white-space:nowrap}
.kum-res{margin-top:16px}
.kum-res h3{color:var(--gold,#f5d796);font-weight:normal;margin:18px 0 6px;font-size:18px}
.kum-res .kum-q{font-style:italic;color:var(--muted,#c3b9e6)}
.kum-row{display:flex;gap:12px;align-items:flex-start;margin:8px 0}
.kum-code{flex:0 0 auto;min-width:64px;text-align:center;padding:4px 8px;border-radius:10px;border:1px solid var(--line,rgba(217,178,95,.5));color:var(--gold,#f5d796);font-size:17px}
.kum-sign{border:1px solid var(--gold,#f5d796);background:rgba(217,178,95,.10);border-radius:12px;padding:10px 14px;margin:8px 0}
.kum-res ul{padding-left:20px;margin:6px 0}.kum-res li{margin:4px 0}
.kum-disc{margin-top:18px;border:1px solid rgba(217,178,95,.4);border-radius:12px;padding:10px 14px;color:var(--muted,#c3b9e6);font-size:14px}
@media (max-width:480px){.kum-board{height:490px}.kum-cell{width:66px;height:56px;margin:-28px 0 0 -33px}}
`;
  function style(){ if (document.getElementById("kum-style")) return; const s = document.createElement("style"); s.id = "kum-style"; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------- доска с анимацией ---------- */
  function Board(el, T, fast){
    const W = () => el.clientWidth, H = () => el.clientHeight;
    const stones = []; let speed = 1;
    const cap = document.createElement("div"); cap.className = "kum-cap"; el.appendChild(cap);
    const self = {
      skip(){ speed = 0; },
      get fast(){ return speed === 0; },
      caption(s){ cap.textContent = s; },
      async wait(ms){ if (speed) await sleep(ms); },
      placeSmall(list, cx, cy){ list.forEach((s, i) => { const [x, y] = self.spot(cx, cy, i, 4.4); s.style.left = x + "px"; s.style.top = y + "px"; }); },
      spot(cx, cy, i, spread){ const a = i * 2.399, r = (spread || 6.2) * Math.sqrt(i + 0.5); return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; },
      add(n, cx, cy){ for (let i = 0; i < n; i++) { const s = document.createElement("div"); s.className = "kum-stone"; const [x, y] = self.spot(cx, cy, i); s.style.left = x + "px"; s.style.top = y + "px"; el.appendChild(s); stones.push(s); } },
      place(list, cx, cy){ list.forEach((s, i) => { const [x, y] = self.spot(cx, cy, i); s.style.left = x + "px"; s.style.top = y + "px"; }); },
      placeCell(list, cx, cy){ const pos = [[-17,-6],[1,-6],[-17,12],[1,12]]; list.forEach((s, i) => { const p = pos[i] || [0,0]; s.style.left = (cx + p[0]) + "px"; s.style.top = (cy + p[1]) + "px"; }); },
      label(x, y, html, cls){ const d = document.createElement("div"); d.className = cls || "kum-pl"; d.style.left = x + "px"; d.style.top = y + "px"; d.innerHTML = html; el.appendChild(d); return d; },
      W, H, stones, el
    };
    return self;
  }

  function cellsGeom(b){
    const w = b.W(), cw = w < 420 ? 74 : 86, ch = 66, x0 = w / 2, y0 = 336;
    const pos = {}; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) pos[r * 3 + c + 1] = [x0 + (c - 1) * cw, y0 + (r - 1) * ch];
    return { pos, cw, ch, x0, y0 };
  }

  async function animateBig(b, res, T){
    const w = b.W(), pileY = 118, cx = w / 2;
    const px = [w * 0.17, w * 0.5, w * 0.83];
    const g = cellsGeom(b);
    const cellEls = {};
    for (let i = 1; i <= 9; i++) { const d = document.createElement("div"); d.className = "kum-cell"; d.style.left = g.pos[i][0] + "px"; d.style.top = g.pos[i][1] + "px"; d.innerHTML = `<i>${i}</i><em></em>`; b.el.appendChild(d); cellEls[i] = d; }
    // ряды и столбцы
    const rowNames = [T.ui.rowT, T.ui.rowM, T.ui.rowB], colNames = [T.ui.colL, T.ui.colM, T.ui.colR];
    const lblHost = [];
    rowNames.forEach((n, r) => lblHost.push(b.label(g.pos[r * 3 + 1][0] - g.cw / 2 - 4, g.pos[r * 3 + 1][1] - 7, esc(n), "kum-lbl")));
    lblHost.forEach(l => { l.style.transform = "translateX(-100%)"; });
    colNames.forEach((n, c) => { const l = b.label(g.pos[7 + c][0], g.pos[7 + c][1] + 36, esc(n), "kum-lbl"); l.style.transform = "translateX(-50%)"; });

    let pool = b.stones.slice();               // камни в общей кучке (по центру)
    for (let r = 0; r < res.rounds.length; r++) {
      const rd = res.rounds[r];
      b.caption(fmt(T.ui.split3, { r:r + 1, n:rd.pile }));
      const piles = []; let k = 0;
      rd.parts.forEach((p, i) => { piles.push(pool.slice(k, k + p)); k += p; });
      piles.forEach((pl, i) => b.place(pl, px[i], pileY));
      const labs = piles.map((pl, i) => b.label(px[i], pileY + 42, `<b>${pl.length}</b>`));
      await b.wait(1300);
      b.caption(T.ui.take4);
      const back = [];
      // убираем по 4 из каждой кучки по очереди, отложенные собираются в центр
      let busy = true;
      while (busy) {
        busy = false;
        for (let i = 0; i < 3; i++) {
          if (piles[i].length > 4) {
            busy = true;
            const four = piles[i].splice(piles[i].length - 4, 4);
            back.push(...four);
            b.placeSmall(back, cx, 210);
            b.place(piles[i], px[i], pileY);
            labs[i].innerHTML = `<b>${piles[i].length}</b>`;
            await b.wait(330);
          }
        }
      }
      await b.wait(500);
      b.caption(fmt(T.ui.toRow, { row:T.ui.rowName[r] }));
      piles.forEach((pl, i) => { const n = r * 3 + i + 1; b.placeCell(pl, g.pos[n][0], g.pos[n][1]); cellEls[n].querySelector("em").textContent = pl.length; if (pl.length % 2) cellEls[n].classList.add("odd"); });
      labs.forEach(l => l.remove());
      await b.wait(1000);
      if (res.gold && r === 0) { b.caption(T.ui.gold); back.forEach(s => s.classList.add("out")); return; }
      b.caption(fmt(T.ui.gather, { n:back.length }));
      b.place(back, cx, pileY);
      pool = back;
      await b.wait(1000);
    }
    // последняя кучка: убираем по 3
    b.caption(fmt(T.ui.lastTake, { n:pool.length }));
    const lab = b.label(cx, pileY + 44, `<b>${pool.length}</b>`);
    const rest = pool.slice();
    while (rest.length > 3) { const three = rest.splice(rest.length - 3, 3); three.forEach(s => s.classList.add("out")); b.place(rest, cx, pileY); lab.innerHTML = `<b>${rest.length}</b>`; await b.wait(260); }
    b.caption(fmt(T.ui.lastRest, { r:rest.length }));
    rest.forEach(s => { s.style.transform = "scale(1.5)"; });
  }

  async function animateQuick(b, k, T, pickHost){
    const w = b.W(), y = 200, xs = [w * 0.28, w * 0.72];
    const parts = splitPile(41, 2);
    b.caption(T.ui.split2);
    const piles = [b.stones.slice(0, parts[0]), b.stones.slice(parts[0])];
    piles.forEach((pl, i) => b.place(pl, xs[i], y));
    const labs = piles.map((pl, i) => b.label(xs[i], y + 66, `<b>${pl.length}</b>`));
    await b.wait(1100);
    b.caption(T.ui.choose);
    const choice = await new Promise(resolve => {
      const zones = xs.map((x, i) => { const z = document.createElement("div"); z.className = "kum-pick"; z.style.left = x + "px"; z.style.top = y + "px"; z.title = i ? T.ui.right : T.ui.left; z.onclick = () => { zones.forEach(q => q.remove()); resolve(i); }; pickHost.appendChild(z); return z; });
    });
    const other = piles[1 - choice]; other.forEach(s => s.classList.add("out")); labs[1 - choice].remove();
    const pl = piles[choice];
    b.place(pl, w / 2, y); labs[choice].style.left = (w / 2) + "px";
    await b.wait(700);
    b.caption(fmt(T.ui.takeK, { k }));
    while (pl.length > k) { const part = pl.splice(pl.length - k, k); part.forEach(s => s.classList.add("out")); b.place(pl, w / 2, y); labs[choice].innerHTML = `<b>${pl.length}</b>`; await b.wait(240); }
    b.caption(fmt(T.ui.rest, { r:pl.length }));
    pl.forEach(s => { s.style.transform = "scale(1.6)"; });
    return pl.length;
  }

  /* ---------- текст результата ---------- */
  function resultHtml(res, T, q){
    const r = res.rounds, cell = {};
    r.forEach((rd, i) => rd.rests.forEach((v, j) => { cell[i * 3 + j + 1] = v; }));
    const code = i => r[i].rests.join("-");
    let h = `<h3>${esc(T.ui.resTitle)}</h3>`;
    if (q) h += `<p class="kum-q">${esc(T.ui.yourQ)}: «${esc(q)}»</p>`;
    const signs = [];
    if (res.gold) signs.push(T.top["3-3-3"]);
    if (code(0) === "1-3-1") signs.push(T.peri);
    if (!res.gold) {
      const L = cell[1] + cell[4] + cell[7], R = cell[3] + cell[6] + cell[9];
      if (L % 2 && L === R) signs.push(T.cols);
    }
    if (signs.length) h += `<h3>${esc(T.ui.signs)}</h3>` + signs.map(s => `<div class="kum-sign">✨ ${esc(s)}</div>`).join("");
    if (res.gold) return h;
    const row = (title, key, i) => `<h3>${esc(title)}</h3><div class="kum-row"><div class="kum-code">${r[i].rests.join(" · ")}</div><div>${esc(T[key][code(i)] || "")}</div></div>`;
    h += row(T.ui.top, "top", 0) + row(T.ui.mid, "mid", 1) + row(T.ui.bot, "bot", 2);
    h += `<h3>${esc(T.ui.result)}</h3><div class="kum-row"><div class="kum-code">${res.lastRest}</div><div>${esc(T.rem[res.lastRest])}</div></div>`;
    const c = T.cells, odd = n => cell[n] % 2 === 1;
    const keys = [odd(1) ? c.b_odd : c.b_even, odd(2) ? c.h_odd : c.h_even, fmt(c.r, { n:cell[3] }), odd(5) ? c.s_odd : c.s_even, odd(9) ? c.l_odd : c.l_even];
    const k = Object.values(cell).filter(v => v % 2).length;
    keys.push(fmt(k >= 6 ? T.odd.many : k >= 4 ? T.odd.mid : T.odd.few, { k }));
    h += `<h3>${esc(T.ui.keys)}</h3><ul>${keys.map(s => `<li>${esc(s)}</li>`).join("")}</ul>`;
    const tris = Object.keys(T.tri).filter(t => t.split("-").every(n => odd(+n)));
    if (tris.length) h += `<h3>${esc(T.ui.tris)}</h3><ul>${tris.map(t => `<li><b>${t.replace(/-/g, " · ")}</b> — ${esc(T.tri[t])}</li>`).join("")}</ul>`;
    return h;
  }

  /* ---------- блок кумалака ---------- */
  function mountKumalak(el){
    style();
    const lang = ctx().lang || "ru", T = (window.KUMALAK_TEXTS || {})[lang] || window.KUMALAK_TEXTS.ru;
    let mode = "big", running = false, board = null;
    el.innerHTML = `<div class="kum">
      <div class="kum-modes">
        <button data-m="big" class="on">${esc(T.ui.modeBig)}</button><button data-m="q3">${esc(T.ui.mode3)}</button><button data-m="q4">${esc(T.ui.mode4)}</button>
      </div>
      <div class="kum-hint"></div>
      <textarea maxlength="300" placeholder="${esc(T.ui.question)}"></textarea>
      <div class="kum-btns"><button class="btn kum-go">🪨 ${esc(T.ui.start)}</button><button class="btn ghost kum-skip" hidden>${esc(T.ui.skip)}</button></div>
      <div class="kum-board" hidden></div>
      <div class="kum-res"></div>
      <div class="kum-disc">⚠️ ${esc(T.ui.disclaimer)}</div>
    </div>`;
    const $ = s => el.querySelector(s);
    const hint = () => { $(".kum-hint").textContent = mode === "big" ? T.ui.hintBig : fmt(T.ui.hintQuick, { k:mode === "q3" ? 3 : 4 }); };
    hint();
    el.querySelectorAll(".kum-modes button").forEach(bt => bt.onclick = () => {
      if (running) return;
      mode = bt.dataset.m; el.querySelectorAll(".kum-modes button").forEach(x => x.classList.toggle("on", x === bt)); hint();
      $(".kum-board").hidden = true; $(".kum-res").innerHTML = ""; $(".kum-go").innerHTML = "🪨 " + esc(T.ui.start);
    });
    $(".kum-skip").onclick = () => { if (board) board.skip(); };
    $(".kum-go").onclick = async () => {
      if (running) return; running = true;
      const q = $("textarea").value.trim();
      const bd = $(".kum-board"); bd.hidden = false; bd.innerHTML = ""; $(".kum-res").innerHTML = "";
      $(".kum-go").disabled = true; $(".kum-skip").hidden = false;
      board = Board(bd, T);
      board.add(41, bd.clientWidth / 2, 118);
      await sleep(400);
      try {
        if (mode === "big") {
          const res = computeBig();
          await animateBig(board, res, T);
          $(".kum-res").innerHTML = resultHtml(res, T, q);
        } else {
          const k = mode === "q3" ? 3 : 4;
          $(".kum-skip").hidden = true;
          const r = await animateQuick(board, k, T, bd);
          $(".kum-res").innerHTML = `<h3>${esc(T.ui.resTitle)}</h3>${q ? `<p class="kum-q">${esc(T.ui.yourQ)}: «${esc(q)}»</p>` : ""}<h3>${esc(T.ui.quickRes)}</h3><div class="kum-row"><div class="kum-code">${r}</div><div>${esc(T.rem[r])}</div></div>`;
        }
      } finally {
        running = false; $(".kum-go").disabled = false; $(".kum-skip").hidden = true; $(".kum-go").innerHTML = "🔁 " + esc(T.ui.again);
        $(".kum-res").scrollIntoView({ behavior:"smooth", block:"start" });
      }
    };
  }


  /* ---------- Мо: кубик с шестью слогами ---------- */
  const MO_CSS = `
.mo{margin:14px 0 24px}
.mo textarea{width:100%;min-height:58px;border-radius:12px;border:1px solid var(--line,rgba(217,178,95,.5));background:var(--input,rgba(0,0,0,.25));color:var(--text,#f3efff);padding:10px 12px;font:inherit;resize:vertical;box-sizing:border-box}
.mo-hint{color:var(--muted,#c3b9e6);font-size:14px;margin:4px 0 10px}
.mo-stage{display:flex;flex-direction:column;align-items:center;gap:14px;margin:16px auto 0;padding:22px 10px;border-radius:18px;border:1px solid var(--line-soft,rgba(217,178,95,.22));
  background:radial-gradient(ellipse at 50% 30%,rgba(140,110,240,.25),rgba(0,0,0,.25) 70%);max-width:560px}
.mo-scene{width:120px;height:120px;perspective:600px}
.mo-cube{width:120px;height:120px;position:relative;transform-style:preserve-3d;transition:transform 1.6s cubic-bezier(.2,.7,.2,1)}
.mo-face{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;border-radius:16px;border:2px solid var(--gold,#f5d796);
  background:radial-gradient(circle at 35% 30%,#3a2f8a,#1c1650 70%);color:var(--gold,#f5d796);font-size:34px;letter-spacing:1px;box-shadow:inset 0 0 18px rgba(0,0,0,.5);backface-visibility:hidden}
.mo-face.f0{transform:translateZ(60px)}.mo-face.f1{transform:rotateY(90deg) translateZ(60px)}.mo-face.f2{transform:rotateY(180deg) translateZ(60px)}
.mo-face.f3{transform:rotateY(-90deg) translateZ(60px)}.mo-face.f4{transform:rotateX(90deg) translateZ(60px)}.mo-face.f5{transform:rotateX(-90deg) translateZ(60px)}
.mo-slots{display:flex;gap:12px}
.mo-slot{min-width:92px;text-align:center;border:1px dashed var(--line,rgba(217,178,95,.5));border-radius:12px;padding:6px 10px;color:var(--muted,#c3b9e6);font-size:12px}
.mo-slot b{display:block;font-size:24px;color:var(--gold,#f5d796);font-weight:normal;min-height:30px}
.mo-btns{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
.mo-res h3{color:var(--gold,#f5d796);font-weight:normal;margin:18px 0 6px;font-size:19px}
.mo-res .mo-q{font-style:italic;color:var(--muted,#c3b9e6)}
.mo-name{font-size:22px;color:var(--gold,#f5d796);margin:16px 0 4px}
.mo-sign{border:1px solid var(--gold,#f5d796);background:rgba(217,178,95,.10);border-radius:12px;padding:10px 14px;margin:10px 0}
.mo-cat{display:grid;grid-template-columns:minmax(120px,34%) 1fr;gap:4px 14px;padding:8px 0;border-bottom:1px solid var(--line-soft,rgba(217,178,95,.22))}
.mo-cat b{color:var(--gold,#f5d796);font-weight:normal}
.mo-cat-h{display:block;color:var(--muted,#b9b3d6);font-size:.82em;line-height:1.35;margin-top:2px}
.mo-mantra{margin:8px 0 4px;border:1px solid var(--line-soft,rgba(217,178,95,.25));border-radius:12px;padding:8px 12px}
.mo-mantra summary{cursor:pointer;color:var(--gold,#f5d796)}
.mo-mantra p{margin:8px 0 6px;font-size:.92em;opacity:.9}
.mo-mantra-t{font-size:1.15em;letter-spacing:.08em;text-align:center;color:var(--gold,#f5d796);padding:4px 0}
@media (max-width:520px){.mo-cat{grid-template-columns:1fr}}
.mo-res ul{padding-left:20px;margin:6px 0}.mo-res li{margin:4px 0}
.mo-disc{margin-top:18px;border:1px solid rgba(217,178,95,.4);border-radius:12px;padding:10px 14px;color:var(--muted,#c3b9e6);font-size:14px}
`;
  const MO_FACES = ["A","R","P","C","N","D"];             // f0 спереди, f1 справа, f2 сзади, f3 слева, f4 сверху, f5 снизу
  const MO_ROT = { A:[0,0], R:[0,-90], P:[0,-180], C:[0,90], N:[-90,0], D:[90,0] };
  function mountMo(el){
    if (!document.getElementById("mo-style")) { const st = document.createElement("style"); st.id = "mo-style"; st.textContent = MO_CSS; document.head.appendChild(st); }
    const lang = ctx().lang || "ru", T = (window.MO_TEXTS || {})[lang] || window.MO_TEXTS.ru, U = T.ui;
    el.innerHTML = `<div class="mo">
      <div class="mo-hint">${esc(U.hint)}</div>
      <textarea maxlength="300" placeholder="${esc(U.question)}"></textarea>
      ${U.mantra ? `<details class="mo-mantra"><summary>🙏 ${esc(U.mantraTitle)}</summary><p>${esc(U.mantraNote)}</p><div class="mo-mantra-t">${esc(U.mantra)}</div></details>` : ""}
      <div class="mo-stage">
        <div class="mo-scene"><div class="mo-cube">${MO_FACES.map((k, i) => `<div class="mo-face f${i}">${esc(T.syl[k].n)}</div>`).join("")}</div></div>
        <div class="mo-slots"><div class="mo-slot">${esc(U.first)}<b class="s1"></b></div><div class="mo-slot">${esc(U.second)}<b class="s2"></b></div></div>
        <div class="mo-btns"><button class="btn mo-go">🎲 ${esc(U.throw1)}</button><button class="btn ghost mo-check" hidden>${esc(U.check)}</button><button class="btn ghost mo-new" hidden>${esc(U.again)}</button></div>
      </div>
      <div class="mo-res"></div>
      <div class="mo-disc">⚠️ ${esc(U.disclaimer)}</div>
    </div>`;
    const $ = s => el.querySelector(s), cube = $(".mo-cube");
    let spins = 0, first = null, pair = null, busy = false;
    const roll = async () => {
      const k = MO_FACES[Math.floor(Math.random() * 6)], r = MO_ROT[k];
      spins += 2 + Math.floor(Math.random() * 2);
      cube.style.transform = `rotateX(${r[0] + spins * 360}deg) rotateY(${r[1] + spins * 360 + 360}deg)`;
      await sleep(1700); return k;
    };
    const syl = k => T.syl[k].n;
    function result(code){
      const a = T.a[code], f = code[0], s2 = code[1];
      const q = $("textarea").value.trim();
      let h = q ? `<p class="mo-q">«${esc(q)}»</p>` : "";
      h += `<div class="mo-name">${esc(syl(f))} · ${esc(syl(s2))} — ${esc(a[0])}</div><p>${esc(a[1])}</p>`;
      h += `<div class="mo-sign">✨ ${esc(U.sign)}: ${esc(a[2])}</div>`;
      h += T.cats.map((c, i) => `<div class="mo-cat"><b>${esc(c)}${T.hints && T.hints[i] ? ` <span class="mo-cat-h">(${esc(T.hints[i])})</span>` : ""}</b><div>${esc(a[3 + i])}</div></div>`).join("");
      h += `<p class="mo-q" style="margin-top:10px">${esc(U.alt)}: ${esc(a[14])}</p>`;
      const notes = [];
      [f, s2].forEach(k => { const x = T.syl[k]; notes.push(`<b>${esc(x.n)}</b> — ${esc(U.element)}: ${esc(x.el)}; ${esc(U.color)}: ${esc(x.col)}; ${esc(U.dir)}: ${esc(x.dir)}; ${esc(x.act)}`); });
      if (f === "D" && T.pairD[code]) notes.push(esc(T.pairD[code]));
      if (f === "A") notes.push(esc(T.firstA));
      if (s2 === "A" && f !== "A") notes.push(esc(T.secondA));
      if (s2 === "D" && f !== "D") notes.push(esc(T.secondD));
      h += `<h3>${esc(U.syl)}</h3><ul>${notes.map(n => `<li>${n}</li>`).join("")}</ul>`;
      return h;
    }
    $(".mo-go").onclick = async () => {
      if (busy) return; busy = true; $(".mo-go").disabled = true;
      if (!first) {
        $(".mo-res").innerHTML = "";
        first = await roll(); $(".s1").textContent = syl(first);
        $(".mo-go").innerHTML = "🎲 " + esc(U.throw2);
      } else {
        const sec = await roll(); $(".s2").textContent = syl(sec);
        pair = first + sec;
        $(".mo-res").innerHTML = result(pair);
        $(".mo-go").hidden = true; $(".mo-check").hidden = false; $(".mo-new").hidden = false;
        $(".mo-res").scrollIntoView({ behavior:"smooth", block:"start" });
      }
      busy = false; $(".mo-go").disabled = false;
    };
    $(".mo-check").onclick = async () => {
      if (busy || !pair) return; busy = true; $(".mo-check").disabled = true;
      $(".s1").textContent = ""; $(".s2").textContent = "";
      const a = await roll(); $(".s1").textContent = syl(a);
      const b = await roll(); $(".s2").textContent = syl(b);
      const c = a + b, msg = c === pair ? U.checkSame : (c === pair[1] + pair[0] ? U.checkRev : U.checkOther);
      const old = $(".mo-res .mo-check-res"); if (old) old.remove();
      $(".mo-res").insertAdjacentHTML("afterbegin", `<div class="mo-sign mo-check-res">🔁 ${esc(U.checkTitle)}: ${esc(syl(a))} · ${esc(syl(b))} — ${esc(msg)}</div>`);
      $(".mo-res").scrollIntoView({ behavior:"smooth", block:"start" });
      busy = false; $(".mo-check").disabled = false;
    };
    $(".mo-new").onclick = () => {
      if (busy) return; first = null; pair = null; $(".s1").textContent = ""; $(".s2").textContent = ""; $(".mo-res").innerHTML = ""; $("textarea").value = "";
      $(".mo-go").hidden = false; $(".mo-go").innerHTML = "🎲 " + esc(U.throw1); $(".mo-check").hidden = true; $(".mo-new").hidden = true;
    };
  }


  /* ===== И цзин ===== */
  const IC_CSS = `
.ic{display:flex;flex-direction:column;gap:12px}
.ic textarea{width:100%;min-height:58px;border-radius:12px;border:1px solid var(--line,rgba(217,178,95,.5));background:var(--input,rgba(0,0,0,.25));padding:10px 12px;resize:vertical}
.ic-hint{font-size:.92em;opacity:.85}
.ic-stage{border:1px solid var(--line,rgba(217,178,95,.5));border-radius:18px;padding:16px;background:radial-gradient(circle at 50% 20%,rgba(140,110,240,.25),transparent 60%),rgba(0,0,0,.18);display:flex;flex-direction:column;align-items:center;gap:14px}
.ic-coins{display:flex;gap:16px;justify-content:center;perspective:600px;min-height:78px}
.ic-coin{width:68px;height:68px;position:relative;transform-style:preserve-3d;transition:transform 1.1s cubic-bezier(.2,.7,.3,1)}
.ic-coin div{position:absolute;inset:0;border-radius:50%;display:flex;align-items:center;justify-content:center;backface-visibility:hidden;-webkit-backface-visibility:hidden;font:600 22px Georgia,serif;color:#3a2a07;border:3px solid #b8892f;box-shadow:inset 0 0 0 5px rgba(255,255,255,.25),0 4px 12px rgba(0,0,0,.4)}
.ic-coin .h{background:radial-gradient(circle at 35% 30%,#fff1c2,#e2b553 55%,#a77a25)}
.ic-coin .t{background:radial-gradient(circle at 35% 30%,#f4e2b0,#c99a3d 55%,#8c6418);transform:rotateY(180deg)}
.ic-coin .h::after,.ic-coin .t::after{content:"";position:absolute;width:16px;height:16px;border:2px solid #8c6418;background:rgba(0,0,0,.15)}
.ic-coin .h span,.ic-coin .t span{position:absolute;bottom:6px;font-size:13px}
.ic-legend{font-size:.82em;opacity:.8;text-align:center}
.ic-sum{min-height:22px;color:var(--gold,#f5d796);text-align:center}
.ic-hexwrap{display:flex;gap:18px;align-items:center;justify-content:center;flex-wrap:wrap}
.ic-hex{display:flex;flex-direction:column-reverse;gap:9px;width:190px}
.ic-row{display:grid;grid-template-columns:22px 1fr 22px;align-items:center;gap:8px;height:16px}
.ic-row .n{font-size:11px;opacity:.6;text-align:right}
.ic-row .m{color:var(--gold,#f5d796);font-weight:bold;text-align:center}
.ic-bar{height:14px;display:flex;gap:16px;opacity:0;transform:scaleX(.3);transition:opacity .5s,transform .5s}
.ic-bar.on{opacity:1;transform:none}
.ic-bar i{flex:1;border-radius:3px;background:linear-gradient(90deg,#d9b25f,#f5d796,#d9b25f);box-shadow:0 0 8px rgba(245,215,150,.35)}
.ic-bar.ch i{background:linear-gradient(90deg,#c58bff,#f5d796,#c58bff)}
.ic-empty{border:1px dashed rgba(217,178,95,.3);border-radius:3px;height:14px}
.ic-arrow{font-size:26px;color:var(--gold,#f5d796)}
.ic-res .ic-hexwrap{flex-wrap:nowrap;gap:10px}
.ic-res .ic-hex{width:120px;gap:7px}
.ic-res .ic-row{grid-template-columns:14px 1fr 14px;gap:5px;height:13px}
.ic-res .ic-bar{height:11px;gap:10px}
.ic-btns{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
.ic-res h3{margin-top:14px}
.ic-name{font-size:1.25em;color:var(--gold,#f5d796);font-family:"PT Serif",Georgia,serif}
.ic-tri{font-size:.88em;opacity:.8;margin:4px 0 8px}
.ic-line{border-left:3px solid var(--gold2,#d9b25f);padding:6px 12px;margin:8px 0;background:rgba(217,178,95,.07);border-radius:0 10px 10px 0}
.ic-line b{color:var(--gold,#f5d796);font-weight:normal;display:block;font-size:.9em}
.ic-q{font-style:italic;opacity:.85}
.ic-disc{font-size:.85em;opacity:.85;border:1px solid var(--line-soft,rgba(217,178,95,.25));border-radius:12px;padding:10px 12px}
`;
  const IC_ORDER = ["111","100","010","001","000","011","101","110"];
  const IC_KW = [
    [1,25,6,33,12,44,13,10],[34,51,40,62,16,32,55,54],[5,3,29,39,8,48,63,60],[26,27,4,52,23,18,22,41],
    [11,24,7,15,2,46,36,19],[9,42,59,53,20,57,37,61],[14,21,64,56,35,50,30,38],[43,17,47,31,45,28,49,58]
  ];
  function icNum(bits){ const lo = bits.slice(0,3).join(""), up = bits.slice(3).join(""); return IC_KW[IC_ORDER.indexOf(up)][IC_ORDER.indexOf(lo)]; }
  function icHexHtml(bits, marks){
    return `<div class="ic-hex">${bits.map((b, i) => `<div class="ic-row"><span class="n">${i + 1}</span><div class="ic-bar on${marks && marks[i] ? " ch" : ""}">${b ? "<i></i>" : "<i></i><i></i>"}</div><span class="m">${marks && marks[i] ? marks[i] : ""}</span></div>`).join("")}</div>`;
  }
  function mountIching(el){
    if (!document.getElementById("ic-style")) { const st = document.createElement("style"); st.id = "ic-style"; st.textContent = IC_CSS; document.head.appendChild(st); }
    const lang = ctx().lang || "ru", T = (window.ICHING_TEXTS || {})[lang] || window.ICHING_TEXTS.ru, U = T.ui;
    const R = window.ICHING_TEXTS.ru;
    el.innerHTML = `<div class="ic">
      <div class="ic-hint">${esc(U.hint)}</div>
      <textarea maxlength="300" placeholder="${esc(U.question)}"></textarea>
      <div class="ic-stage">
        <div class="ic-coins">${[0,1,2].map(() => `<div class="ic-coin"><div class="h"><span>3</span></div><div class="t"><span>2</span></div></div>`).join("")}</div>
        <div class="ic-legend">${esc(U.heads)} · ${esc(U.tails)}</div>
        <div class="ic-sum"></div>
        <div class="ic-hexwrap"><div class="ic-hex ic-build">${[0,1,2,3,4,5].map(i => `<div class="ic-row"><span class="n">${i + 1}</span><div class="ic-empty"></div><span class="m"></span></div>`).join("")}</div></div>
        <div class="ic-btns"><button class="btn ic-go">🪙 ${esc(U.throw)}</button><button class="btn ghost ic-skip" hidden>${esc(U.skip)}</button><button class="btn ghost ic-new" hidden>${esc(U.again)}</button></div>
      </div>
      <div class="ic-res"></div>
      <div class="ic-disc">⚠️ ${esc(U.disclaimer)}</div>
    </div>`;
    const $ = s => el.querySelector(s), coins = [...el.querySelectorAll(".ic-coin")];
    let vals = [], busy = false, turns = [0, 0, 0];
    const label = () => { $(".ic-go").textContent = "🪙 " + (vals.length ? U.throwN.replace("{n}", vals.length + 1) : U.throw); };
    function toss(){ return [0,1,2].map(() => Math.random() < .5 ? 3 : 2); }
    function setLine(i, v){
      const row = $(".ic-build").children[i], yang = v === 7 || v === 9, ch = v === 6 || v === 9;
      row.innerHTML = `<span class="n">${i + 1}</span><div class="ic-bar${ch ? " ch" : ""}">${yang ? "<i></i>" : "<i></i><i></i>"}</div><span class="m">${v === 9 ? "○" : v === 6 ? "×" : ""}</span>`;
      requestAnimationFrame(() => requestAnimationFrame(() => row.querySelector(".ic-bar").classList.add("on")));
    }
    async function one(anim){
      const c = toss(), v = c[0] + c[1] + c[2];
      if (anim) {
        coins.forEach((co, k) => { turns[k] += 4 + Math.floor(Math.random() * 3); co.style.transform = `rotateY(${turns[k] * 360 + (c[k] === 3 ? 0 : 180)}deg) rotateX(${360 * (1 + (turns[k] % 2))}deg)`; });
        $(".ic-sum").textContent = "";
        await sleep(1200);
      } else {
        coins.forEach((co, k) => { co.style.transition = "none"; co.style.transform = `rotateY(${c[k] === 3 ? 0 : 180}deg)`; turns[k] = 0; });
        void el.offsetWidth; coins.forEach(co => co.style.transition = "");
      }
      $(".ic-sum").textContent = `${c.join(" + ")} = ${U.lt[v]}`;
      setLine(vals.length, v); vals.push(v);
      if (anim) await sleep(500);
    }
    function lineText(n, i){ return T.h[n][3 + i] || R.h[n][3 + i]; }
    function result(){
      const bits = vals.map(v => (v === 7 || v === 9) ? 1 : 0), n1 = icNum(bits);
      const chIdx = vals.map((v, i) => (v === 6 || v === 9) ? i : -1).filter(i => i >= 0);
      const bits2 = bits.map((b, i) => chIdx.includes(i) ? 1 - b : b), n2 = chIdx.length ? icNum(bits2) : 0;
      const H = n => T.h[n] || R.h[n];
      const q = $("textarea").value.trim();
      const tri = b => `${esc(U.upper)}: ${esc(U.tri[b.slice(3).join("")])} · ${esc(U.lower)}: ${esc(U.tri[b.slice(0,3).join("")])}`;
      let h = q ? `<p class="ic-q">«${esc(q)}»</p>` : "";
      h += `<div class="ic-hexwrap">${icHexHtml(bits, vals.map(v => v === 9 ? "○" : v === 6 ? "×" : ""))}${n2 ? `<div class="ic-arrow">→</div>${icHexHtml(bits2)}` : ""}</div>`;
      h += `<div class="ic-name">№${n1} ${esc(H(n1)[0])} — ${esc(H(n1)[1])}</div><div class="ic-tri">${tri(bits)}</div>`;
      h += `<h3>${esc(U.general)}</h3><p>${esc(H(n1)[2])}</p>`;
      if (!chIdx.length) h += `<p class="ic-q">${esc(U.noChange)}</p>`;
      else {
        h += `<h3>${esc(U.changing)}</h3>`;
        if (chIdx.length === 6 && H(n1)[9]) h += `<div class="ic-line"><b>${esc(U.allChange)}</b>${esc(H(n1)[9].replace(/^[^:]*:\s*/, ""))}</div>`;
        h += chIdx.map(i => `<div class="ic-line"><b>${esc(U.lines[i])} · ${esc(U.lt[vals[i]])}</b>${esc(lineText(n1, i))}</div>`).join("");
        h += `<h3>${esc(U.becomes)}</h3><div class="ic-name">№${n2} ${esc(H(n2)[0])} — ${esc(H(n2)[1])}</div><div class="ic-tri">${tri(bits2)}</div><p>${esc(H(n2)[2])}</p><p class="ic-q">${esc(U.becomesNote)}</p>`;
      }
      $(".ic-res").innerHTML = h;
      $(".ic-go").hidden = true; $(".ic-skip").hidden = true; $(".ic-new").hidden = false;
      $(".ic-res").scrollIntoView({ behavior: "smooth", block: "start" });
    }
    $(".ic-go").onclick = async () => {
      if (busy || vals.length >= 6) return; busy = true;
      await one(true); label(); $(".ic-skip").hidden = vals.length >= 6;
      busy = false; if (vals.length === 6) result();
    };
    $(".ic-skip").onclick = async () => {
      if (busy) return; busy = true;
      while (vals.length < 6) { await one(false); await sleep(180); }
      busy = false; result();
    };
    $(".ic-new").onclick = () => {
      vals = []; $(".ic-res").innerHTML = ""; $(".ic-sum").textContent = ""; $("textarea").value = "";
      $(".ic-build").innerHTML = [0,1,2,3,4,5].map(i => `<div class="ic-row"><span class="n">${i + 1}</span><div class="ic-empty"></div><span class="m"></span></div>`).join("");
      $(".ic-go").hidden = false; $(".ic-new").hidden = true; label();
    };
  }

  const MAN_L = {
    ru: { open: "Открыть пособие", dl: "Скачать", close: "Закрыть", load: "Загрузка…", err: "Не удалось открыть пособие здесь. Нажмите «Скачать»" },
    kz: { open: "Құралды ашу", dl: "Жүктеп алу", close: "Жабу", load: "Жүктелуде…", err: "Құралды мұнда ашу мүмкін болмады. «Жүктеп алу» батырмасын басыңыз" },
    uz: { open: "Қўлланмани очиш", dl: "Юклаб олиш", close: "Ёпиш", load: "Юкланмоқда…", err: "Қўлланмани бу ерда очиб бўлмади. «Юклаб олиш» тугмасини босинг" }
  };
  let pdfjsP = null;
  function loadPdfJs(){
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (pdfjsP) return pdfjsP;
    const base = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/";
    pdfjsP = new Promise((ok, bad) => {
      const sc = document.createElement("script"); sc.src = base + "pdf.min.js";
      sc.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = base + "pdf.worker.min.js"; ok(window.pdfjsLib); };
      sc.onerror = () => { pdfjsP = null; bad(new Error("pdfjs")); };
      document.head.appendChild(sc);
    });
    return pdfjsP;
  }
  function mountManual(el){
    const lang = ctx().lang || "ru", id = el.dataset.manual, L = MAN_L[lang] || MAN_L.ru;
    const url = `${id}-manual-${lang}.pdf`;
    el.innerHTML = `<div class="man-btns" style="display:flex;gap:10px;flex-wrap:wrap;margin:6px 0">
        <button class="btn man-open">📖 ${esc(L.open)}</button>
        <a class="btn ghost" style="text-decoration:none" href="${esc(url)}" download>⬇️ ${esc(L.dl)}</a>
      </div>
      <div class="man-view" hidden style="margin-top:10px">
        <div class="man-pages" style="display:flex;flex-direction:column;gap:12px;align-items:center"></div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:12px">
          <button class="btn ghost man-close">✕ ${esc(L.close)}</button>
          <a class="btn" style="text-decoration:none" href="${esc(url)}" download>⬇️ ${esc(L.dl)}</a>
        </div>
      </div>`;
    const view = el.querySelector(".man-view"), pages = el.querySelector(".man-pages"), openB = el.querySelector(".man-open");
    let done = false;
    openB.onclick = async () => {
      view.hidden = false; openB.hidden = true;
      if (done) return;
      pages.innerHTML = `<p>${esc(L.load)}</p>`;
      try {
        const lib = await loadPdfJs();
        const doc = await lib.getDocument(url).promise;
        pages.innerHTML = "";
        const w = Math.min(pages.clientWidth || 600, 900), dpr = Math.min(window.devicePixelRatio || 1, 2);
        for (let n = 1; n <= doc.numPages; n++) {
          const pg = await doc.getPage(n), v0 = pg.getViewport({ scale: 1 });
          const sc = w / v0.width, vp = pg.getViewport({ scale: sc * dpr });
          const c = document.createElement("canvas"); c.width = vp.width; c.height = vp.height;
          c.style.cssText = `width:${w}px;max-width:100%;height:auto;border-radius:8px;box-shadow:0 4px 18px rgba(0,0,0,.35);background:#fff`;
          pages.appendChild(c);
          await pg.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
        }
        done = true;
      } catch (e) {
        pages.innerHTML = `<iframe src="${esc(url)}" style="width:100%;height:80vh;border:0;border-radius:8px;background:#fff"></iframe><p style="font-size:.9em;opacity:.8">${esc(L.err)}</p>`;
      }
    };
    el.querySelector(".man-close").onclick = () => { view.hidden = true; openB.hidden = false; el.scrollIntoView({ block: "nearest" }); };
  }

  const RUN = { kumalak: mountKumalak, mo: mountMo, iching: mountIching };
  window.Oracle = {
    mountAll(root){
      (root || document).querySelectorAll("[data-oracle]").forEach(el => { if (el.dataset.done) return; el.dataset.done = 1; const f = RUN[el.dataset.oracle]; if (f) f(el); });
      (root || document).querySelectorAll("[data-manual]").forEach(el => { if (el.dataset.done) return; el.dataset.done = 1; mountManual(el); });
    },
    _computeBig: computeBig, _splitPile: splitPile, _icNum: icNum
  };
})();
