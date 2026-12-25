/* Classroom answer-key cheats: Quizizz, Quizlet Live, Gimkit, Baamboozle.
   Self-contained: injects tiles into the cheats screen and an answer panel.
   Uses the site's request proxy (sjEncode) when available, direct fetch otherwise. */
(function () {
  "use strict";

  /* ---------- transport ---------- */
  async function xf(url, opts) {
    opts = opts || {};
    const headers = Object.assign({ "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36" }, opts.headers || {});
    const attempts = [];
    try { if (typeof sjEncode === "function") attempts.push(sjEncode(url)); } catch (e) {}
    attempts.push(url);
    let firstBad = null;
    for (const u of attempts) {
      try {
        const r = await fetch(u, Object.assign({}, opts, { headers: headers }));
        if (r.ok) return r;
        if (!firstBad) firstBad = r;
      } catch (e) { if (!firstBad) firstBad = e; }
    }
    if (firstBad && firstBad.text) return firstBad;
    throw firstBad || new Error("network error");
  }
  async function xfJson(url, opts) {
    const r = await xf(url, opts);
    const t = await r.text();
    let j = null; try { j = JSON.parse(t); } catch (e) {}
    return { ok: r.ok, status: r.status, json: j, text: t };
  }
  const postJson = (url, body) => xfJson(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const getJson = (url) => xfJson(url);

  /* ---------- Quizizz answer decoder (ported from public quizizz cheats) ---------- */
  const QZEnc = {
    safeAdd(t, e) { const o = t + e; return o > 65535 ? o - 65535 - 1 : o < 0 ? 65535 - (0 - o) + 1 : o; },
    addOffset(t, e, o, s) { return 2 === s ? this.verifyCharCode(t) ? this.safeAdd(t, o % 2 === 0 ? e : -e) : t : this.safeAdd(t, o % 2 === 0 ? e : -e); },
    extractData(t) { const e = t.charCodeAt(t.length - 2) - 33; return t.slice(e, -2); },
    extractHeader(t) { const e = t.charCodeAt(t.length - 2) - 33; return t.slice(0, e); },
    extractVersion(t) { if (typeof t === "string" && t[t.length - 1]) { const e = parseInt(t[t.length - 1], 10); if (!isNaN(e)) return e; } return null; },
    verifyCharCode(t) { return !(t >= 55296 && t <= 56319 || t >= 56320 && t <= 57343); },
    decodeRaw(t, e, o) {
      o = o || "quizizz.com";
      const s = this.extractVersion(t);
      let r = e ? o.charCodeAt(0) : o.charCodeAt(0) + o.charCodeAt(o.length - 1);
      r = -r;
      const n = [];
      for (let i = 0; i < t.length; i++) { const c = t[i].charCodeAt(0); n.push(String.fromCharCode(e ? this.safeAdd(c, r) : this.addOffset(c, r, i, s))); }
      return n.join("");
    },
    decode(t, e) {
      if (e) return this.decodeRaw(this.extractHeader(t), true);
      const head = this.decode(this.extractHeader(t), true);
      return this.decodeRaw(this.extractData(t), false, head);
    }
  };

  function cleanText(s) {
    return String(s == null ? "" : s).replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, " ").trim();
  }
  function optText(o) {
    if (!o) return "";
    const t = cleanText(o.text);
    if (t) return t;
    const m = o.media && (Array.isArray(o.media) ? o.media[0] : o.media);
    return m && m.url ? "[image: " + m.url + "]" : "";
  }
  /* returns {kind, q, answers:[..]} or null */
  function normQuestion(item) {
    const st = item && (item.structure || item);
    if (!st) return null;
    const kind = String(st.kind || st.type || "").toUpperCase();
    const q = cleanText((st.query && (st.query.text || (st.query.media && st.query.media[0] && st.query.media[0].url))) || st.question || st.text || "");
    const options = Array.isArray(st.options) ? st.options : [];
    const out = { kind: kind, q: q, answers: [] };
    const dec = (v) => {
      if (typeof v !== "string") return v;
      try { return JSON.parse(QZEnc.decode(v)); } catch (e) {}
      try { const d = QZEnc.decode(v); try { return JSON.parse(d); } catch (e2) { const n = parseInt(d, 10); return isNaN(n) ? d : n; } } catch (e3) { return v; }
    };
    if (/MSQ|CHECK/.test(kind)) {
      let idx = dec(st.answer);
      if (typeof idx === "string" && /^[\d,\s]+$/.test(idx)) idx = idx.split(",").map(s => parseInt(s.trim(), 10)).filter(n => !isNaN(n));
      (Array.isArray(idx) ? idx : [idx]).forEach(i => { const t = optText(options[Number(i)]); if (t) out.answers.push(t); });
    } else if (/MCQ|MULTIPLE/.test(kind)) {
      const idx = dec(st.answer);
      const i = Array.isArray(idx) ? idx[0] : idx;
      const t = optText(options[Number(i)]);
      if (t) out.answers = [t];
    } else if (/BLANK|TEXT|TYPE/.test(kind)) {
      options.forEach(o => { const t = optText(o); if (t) out.answers.push(t); });
      if (!out.answers.length) out.note = "free-text answer";
    } else {
      out.note = "interactive question (" + (kind || "unknown") + ")";
    }
    return out;
  }

  /* ---------- game lookups ---------- */
  const GAMES = {
    quizizz: {
      title: "Quizizz", hint: "Enter the game code (PIN) the teacher shows.",
      async lookup(code) {
        const chk = await postJson("https://game.quizizz.com/play-api/v5/checkRoom", { roomCode: code });
        const room = chk.json && chk.json.room;
        if (!chk.ok || !room || !room.hash) throw new Error("No live Quizizz game found for that code.");
        // try plaintext quiz first (wayground mirror)
        const quizId = room.quizId || (room.quizInfo && room.quizInfo.quizId);
        if (quizId) {
          try {
            const q = await getJson("https://wayground.com/_api/main/quiz/" + quizId);
            const qs = q.json && q.json.data && q.json.data.quiz && q.json.data.quiz.info && q.json.data.quiz.info.questions;
            if (Array.isArray(qs) && qs.length) return finish("Quizizz", qs.map(normQuestion).filter(x => x && (x.answers.length || x.note || x.q)));
          } catch (e) {}
        }
        // fallback: play-api questions with encoded answers
        let g = await postJson("https://game.quizizz.com/play-api/v4/getQuestions", { roomHash: room.hash });
        let questions = g.json && (g.json.questions || (g.json.data && g.json.data.questions));
        if ((!questions || !Object.keys(questions).length) && room.type) {
          g = await postJson("https://game.quizizz.com/play-api/v3/getQuestions", { roomHash: room.hash, type: room.type });
          questions = g.json && (g.json.questions || (g.json.data && g.json.data.questions));
        }
        if (!questions) throw new Error("Found the game but couldn't load its questions.");
        const list = Array.isArray(questions) ? questions : Object.keys(questions).map(k => questions[k]);
        const norm = list.map(normQuestion).filter(x => x && (x.answers.length || x.note || x.q));
        if (!norm.length) throw new Error("Game found, but no answerable questions.");
        return finish("Quizizz", norm);
      }
    },

    quizlet: {
      title: "Quizlet Live", hint: "Enter the 6-digit Live code the teacher shows.",
      async lookup(code) {
        const f = encodeURIComponent(JSON.stringify({ gameCode: String(code).trim(), isInProgress: true, isDeleted: false }));
        const r = await getJson("https://quizlet.com/webapi/3.2/game-instances?filters=" + f + "&perPage=500");
        if (!r.json && /captcha/i.test(r.text || "")) throw new Error("Quizlet is blocking automated lookups right now (captcha). Try again later or use a different game.");
        const models = r.json && r.json.responses && r.json.responses[0] && r.json.responses[0].models;
        const inst = models && models.gameInstance && models.gameInstance[0];
        const setId = inst && inst.itemId;
        if (!setId) throw new Error("No live Quizlet game found for that code.");
        const s = await getJson("https://api.quizlet.com/2.0/sets/" + setId + "?client_id=R3snf5zu9W");
        let terms = null;
        const sd = s.json && s.json.sets;
        if (sd) { const k = Object.keys(sd)[0]; terms = sd[k] && sd[k].terms; }
        if (!terms && s.json && s.json.set && s.json.set.terms) terms = s.json.set.terms;
        if (!terms && s.json && Array.isArray(s.json.terms)) terms = s.json.terms;
        if (!Array.isArray(terms) || !terms.length) throw new Error("Found the game but couldn't load its terms.");
        return finish("Quizlet Live", terms.map(t => ({ kind: "PAIR", q: cleanText(t.word || t.term), answers: [cleanText(t.definition || t.answer || "")] })).filter(x => x.q || x.answers[0]));
      }
    },

    gimkit: {
      title: "Gimkit", hint: "Enter the game code the teacher shows.",
      async lookup(code) {
        const r = await postJson("https://www.gimkit.com/api/matchmaker/find-info-from-code", { code: String(code).trim() });
        if (!r.json) throw new Error("Couldn't reach Gimkit (" + r.status + ").");
        // find candidate kit/game ids in the response
        const ids = [];
        const seen = {};
        const scan = (o) => {
          if (!o || typeof o !== "object" || ids.length > 6) return;
          for (const k in o) {
            const v = o[k];
            if (typeof v === "string" && /^[0-9a-f]{24}$/i.test(v) && !seen[v]) { seen[v] = 1; ids.push(v); }
            else if (v && typeof v === "object") scan(v);
          }
        };
        scan(r.json);
        ["gameId", "kitId", "game", "kit", "id"].forEach(k => { const v = r.json[k]; if (typeof v === "string" && /^[0-9a-f]{24}$/i.test(v) && !seen[v]) { seen[v] = 1; ids.unshift(v); } });
        if (!ids.length) throw new Error("No live Gimkit game found for that code.");
        let kit = null, lastErr = null;
        for (const id of ids.slice(0, 4)) {
          try {
            const f = await getJson("https://www.gimkit.com/api/games/fetch/" + id);
            const k = f.json && (f.json.kit || f.json.game || f.json);
            const qs = k && (k.questions || (k.kit && k.kit.questions));
            if (Array.isArray(qs) && qs.length) { kit = { questions: qs }; break; }
          } catch (e) { lastErr = e; }
        }
        if (!kit) throw new Error("Found the game but couldn't load its questions." + (lastErr ? " (" + lastErr.message + ")" : ""));
        const norm = kit.questions.map(q => {
          const text = cleanText(q.text || q.question || "");
          const answers = Array.isArray(q.answers) ? q.answers : [];
          const correct = answers.filter(a => a && (a.correct === true || a.isCorrect === true)).map(a => cleanText(a.text || a.answer || ""));
          const all = answers.map(a => cleanText(a.text || a.answer || "")).filter(Boolean);
          const use = correct.length ? correct : (q.type === "text" || /text/i.test(q.kind || "") ? all.slice(0, 1) : all);
          return { kind: "GK", q: text, answers: use.length ? use : all.slice(0, 3) };
        }).filter(x => x.q || x.answers.length);
        if (!norm.length) throw new Error("Game found, but no questions loaded.");
        return finish("Gimkit", norm);
      }
    },

    baamboozle: {
      title: "Baamboozle", hint: "Enter the game number or link (visible in the address bar, e.g. baamboozle.com/game/4175309).",
      async lookup(code) {
        let id = String(code).trim();
        const m = id.match(/(?:game|study)\/(\d+)/) || id.match(/\b(\d{3,9})\b/);
        if (m) id = m[1];
        if (!/^\d+$/.test(id)) throw new Error("Enter the numeric game ID from the Baamboozle link.");
        let html = null;
        for (const path of ["/study/" + id, "/game/" + id]) {
          try {
            const r = await xf("https://www.baamboozle.com" + path);
            if (r.ok) { html = await r.text(); if (html && html.indexOf("qcard-") >= 0) break; html = null; }
          } catch (e) {}
        }
        if (!html) throw new Error("Couldn't load that Baamboozle game (check the ID).");
        const doc = new DOMParser().parseFromString(html, "text/html");
        const items = doc.querySelectorAll("[id^='item-'], .grid-item");
        const out = [];
        items.forEach(it => {
          const qEl = it.querySelector(".qcard-question");
          if (!qEl) return;
          const aEls = it.querySelectorAll(".qcard-answer");
          const answers = Array.prototype.map.call(aEls, e => cleanText(e.textContent)).filter(Boolean);
          out.push({ kind: "BZ", q: cleanText(qEl.textContent), answers: answers });
        });
        if (!out.length) {
          // fallback: pair document-order question/answer lists
          const qs = Array.prototype.map.call(doc.querySelectorAll(".qcard-question"), e => cleanText(e.textContent));
          const as = Array.prototype.map.call(doc.querySelectorAll(".qcard-answer"), e => cleanText(e.textContent)).filter(Boolean);
          const n = Math.min(qs.length, as.length);
          for (let i = 0; i < n; i++) out.push({ kind: "BZ", q: qs[i], answers: [as[i]] });
        }
        if (!out.length) throw new Error("Game page loaded but no questions were found.");
        return finish("Baamboozle", out);
      }
    }
  };

  function finish(title, list) {
    return { title: title, questions: list.filter(x => x && (x.q || (x.answers && x.answers.length))) };
  }

  /* ---------- UI ---------- */
  const ICONS = {
    quizizz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z"/><rect x="3" y="14" width="7" height="7" rx="1"/><circle cx="17.5" cy="17.5" r="3.5"/></svg>',
    quizlet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    gimkit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2 3 14h7l-1 8 10-12h-7l1-8z"/></svg>',
    baamboozle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>'
  };

  function injectCss() {
    if (document.getElementById("xchCss")) return;
    const st = document.createElement("style");
    st.id = "xchCss";
    st.textContent = `
.cheats-screen .ch-v-keys{display:none}
.cheats-screen[data-view="keys"] .ch-v-keys{display:flex}
.cheats-screen[data-view="keys"] .ch-v-list,.cheats-screen[data-view="keys"] .ch-v-setup,.cheats-screen[data-view="keys"] .ch-v-live,.cheats-screen[data-view="keys"] #chNote{display:none}
.xch-card{display:flex;flex-direction:column;gap:14px;padding:18px;border-radius:18px;border:1px solid var(--line-1,rgba(255,255,255,.09));background:var(--fill-1,rgba(255,255,255,.045));backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
.xch-top{display:flex;align-items:center;gap:12px}
.xch-ico{width:42px;height:42px;flex:none;border-radius:13px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,rgba(124,108,255,.22),rgba(255,110,199,.14));border:1px solid rgba(255,255,255,.1);color:#cfc4ff}
.xch-ico svg{width:22px;height:22px}
.xch-titles{flex:1;min-width:0}
.xch-game{font-size:16px;font-weight:700;color:var(--text-1,#fff);letter-spacing:.2px}
.xch-sub{font-size:12px;color:var(--text-2,rgba(255,255,255,.55));margin-top:2px;line-height:1.4}
.xch-back{flex:none;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);color:var(--text-2,rgba(255,255,255,.7));border-radius:10px;padding:7px 12px;font-size:12.5px;font-weight:600;cursor:pointer;transition:background .15s,color .15s}
.xch-back:hover{background:rgba(255,255,255,.12);color:#fff}
.xch-row{display:flex;gap:9px}
.xch-input{flex:1;min-width:0;padding:13px 15px;border-radius:13px;border:1px solid rgba(255,255,255,.13);background:rgba(255,255,255,.055);color:var(--text-1,#fff);font-size:15px;font-weight:500;outline:none;transition:border-color .15s,box-shadow .15s}
.xch-input::placeholder{color:var(--text-2,rgba(255,255,255,.38));font-weight:400}
.xch-input:focus{border-color:rgba(167,139,250,.65);box-shadow:0 0 0 3px rgba(167,139,250,.15)}
.xch-btn{flex:none;padding:0 20px;border:none;border-radius:13px;background:linear-gradient(135deg,#7c6cff,#b06cff);color:#fff;font-weight:700;font-size:14px;letter-spacing:.2px;cursor:pointer;box-shadow:0 4px 18px rgba(140,100,255,.35);transition:transform .12s,box-shadow .15s,filter .15s}
.xch-btn:hover{filter:brightness(1.1)}
.xch-btn:active{transform:scale(.97)}
.xch-btn:disabled{opacity:.55;cursor:default;box-shadow:none}
.xch-msg{margin:0;padding:11px 14px;border-radius:11px;border:1px solid var(--line-1,rgba(255,255,255,.08));background:var(--fill-1,rgba(255,255,255,.04));color:var(--text-2,rgba(255,255,255,.6));font-size:12.5px;line-height:1.5}
.xch-msg.err{color:#ff9d9d;border-color:rgba(255,92,92,.3);background:rgba(255,92,92,.08)}
.xch-ans{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:9px;counter-reset:xq}
.xch-ans li{position:relative;display:flex;gap:12px;align-items:flex-start;padding:12px 14px 12px 46px;border-radius:14px;border:1px solid rgba(255,255,255,.08);background:linear-gradient(135deg,rgba(255,255,255,.055),rgba(255,255,255,.02));transition:border-color .15s,transform .15s}
.xch-ans li:hover{border-color:rgba(167,139,250,.35);transform:translateX(2px)}
.xch-ans li::before{counter-increment:xq;content:counter(xq);position:absolute;left:13px;top:12px;width:24px;height:24px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:11.5px;font-weight:800;background:linear-gradient(135deg,#7c6cff,#b06cff);color:#fff;box-shadow:0 2px 10px rgba(140,100,255,.4)}
.xch-ans .xq{color:var(--text-2,rgba(255,255,255,.62));font-size:12.5px;line-height:1.5;margin-bottom:4px}
.xch-ans .xa{color:var(--text-1,#fff);font-size:14px;font-weight:650;line-height:1.45;word-break:break-word}
.xch-ans .xa b,.xch-ans .xa strong{color:#b9a8ff;font-weight:750}
.xch-ans .xnote{color:var(--text-2,rgba(255,255,255,.5));font-size:12px;font-style:italic}
.xch-count{font-size:11.5px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:#b9a8ff;background:rgba(167,139,250,.12);border:1px solid rgba(167,139,250,.25);padding:4px 10px;border-radius:999px}
`;
    (document.head || document.documentElement).appendChild(st);
  }

  function buildDom() {
    const screen = document.getElementById("cheatsScreen");
    if (!screen || document.getElementById("xchView")) return;
    injectCss();
    const wrap = screen.querySelector(".ch-wrap") || screen.querySelector(".ch-scroll") || screen;
    // tiles go into the list view after existing .ch-tiles
    const listView = screen.querySelector(".ch-v-list");
    if (listView && !document.getElementById("xchTiles")) {
      const intro = document.createElement("div");
      intro.className = "ch-intro";
      intro.innerHTML = '<h2 class="ch-title">Answer Keys</h2><p class="ch-lead">Pull up the answers for classroom games — enter the code the teacher shows.</p>';
      const tiles = document.createElement("div");
      tiles.className = "ch-tiles";
      tiles.id = "xchTiles";
      Object.keys(GAMES).forEach(key => {
        const g = GAMES[key];
        const b = document.createElement("button");
        b.type = "button";
        b.className = "ch-card ch-tile";
        b.setAttribute("data-xcheat", key);
        b.innerHTML = '<span class="ch-tile-ic">' + (ICONS[key] || "") + '</span><span class="ch-tile-name">' + g.title + '</span><span class="ch-tile-desc">' + g.hint + '</span>';
        tiles.appendChild(b);
      });
      // insert after the last .ch-tiles in list view
      const existing = listView.querySelectorAll(".ch-tiles");
      const last = existing[existing.length - 1];
      if (last && last.nextSibling) listView.insertBefore(intro, last.nextSibling), listView.insertBefore(tiles, intro.nextSibling);
      else listView.appendChild(intro), listView.appendChild(tiles);
    }
    // answer panel view
    const view = document.createElement("section");
    view.className = "ch-view ch-v-keys";
    view.id = "xchView";
    view.innerHTML =
      '<div class="xch-card">' +
      '<div class="xch-top">' +
      '<div class="xch-ico" id="xchIco"></div>' +
      '<div class="xch-titles"><div class="xch-game" id="xchTitle"></div><div class="xch-sub" id="xchLead"></div></div>' +
      '<span class="xch-count" id="xchCount" hidden></span>' +
      '<button type="button" class="xch-back" id="xchBack">Back</button>' +
      '</div>' +
      '<div class="xch-row"><input class="xch-input" id="xchInput" placeholder="" autocomplete="off" spellcheck="false"><button class="xch-btn" id="xchGo" type="button">Get answers</button></div>' +
      '<p class="xch-msg" id="xchMsg"></p>' +
      '<ol class="xch-ans" id="xchOut"></ol>' +
      '</div>';
    wrap.appendChild(view);
    document.getElementById("xchBack").addEventListener("click", () => { screen.dataset.view = "list"; });
    document.getElementById("xchGo").addEventListener("click", runLookup);
    document.getElementById("xchInput").addEventListener("keydown", e => { if (e.key === "Enter") runLookup(); });
    // tile clicks (delegate so it survives re-renders)
    screen.addEventListener("click", e => {
      const t = e.target.closest("[data-xcheat]");
      if (!t) return;
      openGame(t.getAttribute("data-xcheat"));
    });
  }

  let curGame = null;
  function openGame(key) {
    const g = GAMES[key];
    if (!g) return;
    curGame = key;
    const screen = document.getElementById("cheatsScreen");
    document.getElementById("xchIco").innerHTML = ICONS[key] || "";
    document.getElementById("xchTitle").textContent = g.title + " answers";
    document.getElementById("xchLead").textContent = g.hint;
    const inp = document.getElementById("xchInput");
    inp.placeholder = key === "baamboozle" ? "e.g. 4175309 or the full link" : key === "quizlet" ? "6-digit code" : "game code / PIN";
    inp.value = "";
    const cnt = document.getElementById("xchCount");
    cnt.hidden = true; cnt.textContent = "";
    document.getElementById("xchMsg").textContent = "";
    document.getElementById("xchMsg").className = "xch-msg";
    document.getElementById("xchOut").innerHTML = "";
    screen.dataset.view = "keys";
    setTimeout(() => inp.focus(), 60);
  }

  async function runLookup() {
    if (!curGame) return;
    const g = GAMES[curGame];
    const inp = document.getElementById("xchInput");
    const code = inp.value.trim();
    const msg = document.getElementById("xchMsg");
    const out = document.getElementById("xchOut");
    const btn = document.getElementById("xchGo");
    if (!code) { msg.textContent = "Enter the code first."; msg.className = "xch-msg err"; return; }
    btn.disabled = true;
    msg.textContent = "Loading…";
    msg.className = "xch-msg";
    out.innerHTML = "";
    const cnt = document.getElementById("xchCount");
    cnt.hidden = true;
    try {
      const res = await g.lookup(code);
      const qs = res.questions || [];
      if (!qs.length) throw new Error("No questions found.");
      msg.textContent = "";
      cnt.hidden = false;
      cnt.textContent = qs.length + " answers";
      qs.forEach((q, i) => {
        const li = document.createElement("li");
        const qd = document.createElement("div");
        qd.className = "xq";
        qd.textContent = q.q || "Question " + (i + 1);
        const ad = document.createElement("div");
        ad.className = "xa";
        if (q.answers && q.answers.length) ad.textContent = q.answers.join("  ·  ");
        else if (q.note) { ad.className = "xnote"; ad.textContent = q.note; }
        else ad.textContent = "—";
        li.appendChild(qd); li.appendChild(ad);
        out.appendChild(li);
      });
    } catch (e) {
      msg.textContent = (e && e.message) || "Something went wrong.";
      msg.className = "xch-msg err";
    }
    btn.disabled = false;
  }

  /* ---------- boot: wait for cheats screen, then inject ---------- */
  function tryBuild() {
    const screen = document.getElementById("cheatsScreen");
    if (!screen) return false;
    buildDom();
    return !!document.getElementById("xchView");
  }
  if (!tryBuild()) {
    const mo = new MutationObserver(() => { if (tryBuild()) mo.disconnect(); });
    mo.observe(document.documentElement, { childList: true, subtree: true });
    setTimeout(() => mo.disconnect(), 60000);
  }
})();
