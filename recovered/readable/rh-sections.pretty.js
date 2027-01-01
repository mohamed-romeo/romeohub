/* Romeo Hub — auto sections.
   Watches fresh GitHub repos for topics that no existing section covers yet,
   and turns the strongest ones into a section chip that filters the list in place.
   Nothing here invents data: a topic only becomes a section when real repos carry it. */
(function () {
  "use strict";
  if (window.__rhSections) return;
  window.__rhSections = 1;

  var doc = document;
  var DISCOVER =
    "https://api.github.com/search/repositories?q=created:%3E{since}+stars:%3E30&sort=stars&order=desc&per_page=50";
  var DAY = 86400000;
  var WINDOW_DAYS = 45;
  var MIN_REPOS = 4; /* how many fresh repos must carry the topic */
  var MIN_STARS = 2000; /* and how much attention they must have together */
  var MAX_SECTIONS = 3;
  var MISS_LIMIT = 3; /* consecutive refreshes below the floor before a section goes away */
  var KEY = "rh:sec:v1";
  var TTL = 15 * 60 * 1000;

  /* topics the site already has a section for */
  var COVERED = {
    "vibe-coding": 1,
    "ai-agents": 1,
    llm: 1,
    llmops: 1,
    "ai-agent": 1,
    "developer-tools": 1,
    devtools: 1,
    "self-hosted": 1,
    database: 1,
    databases: 1,
    security: 1,
    cybersecurity: 1,
    frontend: 1,
    web: 1,
    ui: 1,
    ux: 1,
    design: 1,
  };
  /* not a field: languages, operating systems, packaging noise */
  var NOT_A_FIELD = {
    rust: 1,
    python: 1,
    typescript: 1,
    javascript: 1,
    go: 1,
    golang: 1,
    ruby: 1,
    java: 1,
    kotlin: 1,
    swift: 1,
    cpp: 1,
    "c++": 1,
    zig: 1,
    php: 1,
    elixir: 1,
    haskell: 1,
    lua: 1,
    shell: 1,
    windows: 1,
    linux: 1,
    macos: 1,
    android: 1,
    ios: 1,
    webassembly: 1,
    wasm: 1,
    electron: 1,
    cli: 1,
    "command-line": 1,
    "desktop-app": 1,
    "desktop-application": 1,
    performance: 1,
    ffi: 1,
    pyo3: 1,
    "open-source": 1,
    oss: 1,
    hacktoberfest: 1,
    awesome: 1,
    template: 1,
    boilerplate: 1,
    api: 1,
    library: 1,
    framework: 1,
    tool: 1,
    tools: 1,
    tutorial: 1,
    "machine-learning": 1,
    "deep-learning": 1,
    "artificial-intelligence": 1,
  };

  /* Arabic names for topics we expect to see; anything else falls back to «موضوع: <topic>» */
  var AR = {
    codex: "كوديكس ووكلاء الأكواد",
    "claude-code": "كلود كود ووكلاء الأكواد",
    mcp: "بروتوكول MCP وأدواته",
    "agent-skills": "سكيلز الوكلاء",
    "ai-safety": "أمان الذكاء الاصطناعي",
    rag: "RAG والبحث الذكي",
    "vector-database": "قواعد البيانات المتجهية",
    "voice-ai": "الصوت بالذكاء الاصطناعي",
    "text-to-video": "توليد الفيديو",
    "text-to-image": "توليد الصور",
    "local-llm": "موديلات محلية",
    "edge-computing": "الحوسبة الطرفية",
    robotics: "الروبوتات",
    quantum: "الحوسبة الكمية",
    "browser-automation": "أتمتة المتصفح",
  };

  function name(topic) {
    return AR[topic] || "موضوع: " + topic;
  }
  /* one identity for a repo whether it is written as a GitHub URL or as the site's /repo slug */
  function key(h) {
    h = String(h || "")
      .toLowerCase()
      .replace(/^https?:\/\/github\.com\//, "")
      .replace(/^\/repo\//, "")
      .replace(/\/$/, "");
    return h.replace(/\//g, "-");
  }
  function read() {
    try {
      return JSON.parse(localStorage.getItem(KEY) || "null") || {};
    } catch (e) {
      return {};
    }
  }
  function write(o) {
    try {
      localStorage.setItem(KEY, JSON.stringify(o));
    } catch (e) {}
  }
  function chipsRow() {
    return doc.querySelector(".chips");
  }
  function ledger() {
    return doc.querySelector(".ledger");
  }
  function fmt(n) {
    return n >= 1000
      ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "") + "k"
      : String(n);
  }
  function dateStr(s) {
    return (s || "").slice(0, 10);
  }

  function styleOnce() {
    if (doc.getElementById("rh-sec-style")) return;
    var st = doc.createElement("style");
    st.id = "rh-sec-style";
    st.textContent =
      ".chips a.rh-auto{border-style:dashed}" +
      ".chips a.rh-auto.rh-on{color:#fff;border-color:rgba(255,138,76,.65);background:rgba(255,138,76,.12)}" +
      ".chips a.rh-auto small{opacity:.55;font-size:10px;margin-inline-start:5px}" +
      ".rh-auto-label{opacity:.45;font-size:12px;align-self:center;margin-inline-end:2px}";
    (doc.head || doc.documentElement).appendChild(st);
  }

  function discover() {
    var since = new Date(Date.now() - WINDOW_DAYS * DAY)
      .toISOString()
      .slice(0, 10);
    var url = DISCOVER.replace("{since}", since);
    var ctl =
      typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = setTimeout(function () {
      if (ctl) ctl.abort();
    }, 9000);
    return fetch(url, {
      headers: { Accept: "application/vnd.github+json" },
      signal: ctl ? ctl.signal : undefined,
    })
      .then(function (r) {
        clearTimeout(timer);
        if (!r.ok) throw new Error("gh " + r.status);
        return r.json();
      })
      .then(function (j) {
        var topics = {},
          order = [];
        (j.items || []).forEach(function (it) {
          var t = it.topics || [];
          for (var i = 0; i < t.length; i++) {
            var k = t[i];
            if (!topics[k]) {
              topics[k] = { count: 0, stars: 0, repos: [] };
              order.push(k);
            }
            topics[k].count++;
            topics[k].stars += it.stargazers_count || 0;
            topics[k].repos.push({
              url: it.html_url,
              owner: it.owner.login,
              name: it.name,
              desc: it.description,
              lang: it.language,
              created: it.created_at,
              stars: it.stargazers_count,
              avatar: it.owner.avatar_url,
            });
          }
        });
        return { topics: topics, order: order };
      });
  }

  function qualify(found) {
    var out = [];
    found.order.forEach(function (k) {
      if (COVERED[k] || NOT_A_FIELD[k]) return;
      var t = found.topics[k];
      if (t.count < MIN_REPOS || t.stars < MIN_STARS) return;
      out.push({
        slug: k,
        count: t.count,
        stars: t.stars,
        repos: t.repos.slice(0, 12),
      });
    });
    out.sort(function (a, b) {
      return b.stars - a.stars || b.count - a.count;
    });
    return out.slice(0, MAX_SECTIONS);
  }

  function autoRow() {
    var base = chipsRow();
    if (!base) return null;
    var row = doc.getElementById("rh-chips-auto");
    if (!row) {
      row = doc.createElement("div");
      row.id = "rh-chips-auto";
      row.style.cssText =
        "display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:0 16px 14px";
      base.parentNode.insertBefore(row, base.nextSibling);
    }
    return row;
  }

  function renderChips(sections) {
    var row = autoRow();
    if (!row) return;
    row.innerHTML = "";
    var label = doc.createElement("span");
    label.className = "rh-auto-label";
    label.style.cssText = "opacity:.45;font-size:12px";
    label.textContent = "أقسام جديدة";
    row.appendChild(label);
    styleOnce();
    sections.forEach(function (s) {
      var a = doc.createElement("a");
      a.className = "rh-auto";
      a.style.cssText =
        "display:inline-flex;align-items:center;gap:6px;padding:6px 11px;border-radius:99px;border:1px dashed rgba(255,255,255,.22);background:#0a0a0a;color:#f2f2f2;font-size:12.8px;text-decoration:none;white-space:nowrap";
      a.setAttribute("href", "#");
      a.setAttribute("data-rh-topic", s.slug);
      a.textContent = name(s.slug);
      var c = doc.createElement("small");
      c.textContent = s.count;
      a.appendChild(c);
      a.addEventListener("click", function (ev) {
        ev.preventDefault();
        if (window.__rhSecFilter === s.slug) clearFilter();
        else applyFilter(s);
      });
      row.appendChild(a);
    });
  }

  function template() {
    var l = ledger();
    return l
      ? l.querySelector("a.row:not([data-rh-new]):not([data-rh-sec])") ||
          l.querySelector("a.row")
      : null;
  }

  /* ---- Arabic descriptions for new cards ----------------------------------
     The card must read Arabic. We translate the GitHub description with a
     keyless endpoint, cache the result by text, and keep the original one tap
     away behind «الأصل». Nothing is invented: if no translation arrives we show
     a neutral Arabic line instead of the English text. */
  var TR_KEY = "rh:tr:v1",
    TR_TTL = 30 * 24 * 60 * 60 * 1000;
  var TR_FIX = [
    [/خالص الصدأ/g, "مكتوب بلغة Rust"],
    [/بالإنجليزية البسيطة|باللغة الإنجليزية البسيطة/g, "بأسلوب مبسط"],
    [/قاعدة التعليمات البرمجية/g, "قاعدة الكود"],
    [/التعليمات البرمجية/g, "الكود"],
  ];
  function trCache() {
    var m = null;
    try {
      m = JSON.parse(localStorage.getItem(TR_KEY) || "null");
    } catch (e) {}
    return m && typeof m === "object" ? m : {};
  }
  function trStore(text, ar) {
    var m = trCache();
    m[text.slice(0, 120)] = { ar: ar, at: Date.now() };
    var cut = Date.now() - TR_TTL;
    for (var k in m) if (!m[k] || m[k].at < cut) delete m[k];
    try {
      localStorage.setItem(TR_KEY, JSON.stringify(m));
    } catch (e) {}
  }
  function hasArabic(s) {
    return /[\u0600-\u06FF]/.test(s || "");
  }
  function fixAr(s) {
    for (var i = 0; i < TR_FIX.length; i++)
      s = s.replace(TR_FIX[i][0], TR_FIX[i][1]);
    return s;
  }
  function translate(text) {
    if (!text) return Promise.resolve("");
    var hit = trCache()[text.slice(0, 120)];
    if (hit && hit.ar) return Promise.resolve(hit.ar);
    if (hasArabic(text)) return Promise.resolve(text);
    var q = encodeURIComponent(text);
    var gh =
      "https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=ar&dt=t&q=" +
      q;
    var mm =
      "https://api.mymemory.translated.net/get?q=" + q + "&langpair=auto|ar";
    function once(url, pick) {
      return fetch(url)
        .then(function (r) {
          if (!r.ok) throw new Error("tr " + r.status);
          return r.json();
        })
        .then(pick);
    }
    return once(gh, function (j) {
      var out = (j[0] || [])
        .map(function (seg) {
          return seg[0] || "";
        })
        .join("");
      if (!out) throw new Error("empty");
      return out;
    })
      .catch(function () {
        return once(mm, function (j) {
          var out = j && j.responseData && j.responseData.translatedText;
          if (!out) throw new Error("empty");
          return out;
        });
      })
      .then(function (ar) {
        ar = fixAr(ar);
        trStore(text, ar);
        return ar;
      })
      .catch(function () {
        return "";
      });
  }
  function setDesc(el, it) {
    var desc = el.querySelector(".rdesc");
    if (!desc) return;
    var original = (it.desc || "").trim();
    var toggle = el.querySelector(".rh-src");
    if (toggle) toggle.remove();
    if (!original) {
      desc.textContent = "مستودع جديد على GitHub";
      return;
    }
    if (hasArabic(original)) {
      desc.textContent = original.slice(0, 200);
      return;
    }
    var shown = desc;
    var cached = trCache()[original.slice(0, 120)];
    if (cached && cached.ar) {
      shown.textContent = cached.ar;
      addToggle(el, shown, original);
      return;
    }
    desc.textContent = "مستودع جديد على GitHub";
    translate(original).then(function (ar) {
      if (!ar) return;
      shown.textContent = ar;
      addToggle(el, shown, original);
    });
  }
  function addToggle(el, desc, original) {
    if (el.querySelector(".rh-src")) return;
    var arText = desc.textContent;
    var b = doc.createElement("span");
    b.className = "rh-src";
    b.textContent = "الأصل";
    b.style.cssText =
      "display:inline-block;margin-inline-start:6px;font-size:11px;color:#8a8a8a;border-bottom:1px dotted #555;cursor:pointer";
    b.setAttribute("role", "button");
    b.addEventListener("click", function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      var onOrig = b.getAttribute("data-on") === "1";
      desc.textContent = onOrig ? arText : original;
      b.setAttribute("data-on", onOrig ? "0" : "1");
      b.textContent = onOrig ? "الأصل" : "بالعربي";
    });
    if (desc.parentNode) desc.parentNode.insertBefore(b, desc.nextSibling);
  }

  function makeCard(tpl, it, slug) {
    var el = tpl.cloneNode(true);
    el.setAttribute("data-rh-sec", slug);
    el.style.display = "";
    el.setAttribute("href", it.url);
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener");
    var img = el.querySelector("img");
    if (img) {
      img.setAttribute("src", it.avatar);
      img.removeAttribute("srcset");
    }
    var small = el.querySelector(".rname small"),
      bold = el.querySelector(".rname b"),
      desc = el.querySelector(".rdesc");
    if (small) small.textContent = it.owner;
    if (bold) bold.textContent = it.name;
    if (desc) {
      desc.textContent = "";
      setDesc(el, it);
    }
    var cat = el.querySelector(".cat");
    if (cat) cat.textContent = name(slug);
    var lang = el.querySelector(".lang");
    if (lang) {
      var dot = lang.querySelector(".dot");
      lang.innerHTML = "";
      if (dot) lang.appendChild(dot);
      lang.appendChild(doc.createTextNode(it.lang || "—"));
    }
    var dt = el.querySelector(".rdate");
    if (dt) dt.textContent = dateStr(it.created);
    var st = el.querySelector(".rstars span");
    if (st) st.textContent = fmt(it.stars || 0);
    var tag = doc.createElement("span");
    tag.className = "rh-new";
    tag.textContent = "جديد";
    var nr = el.querySelector(".rname");
    if (nr) {
      nr.insertBefore(tag, nr.firstChild);
    }
    return el;
  }

  function countEl() {
    var l = ledger();
    if (!l) return null;
    var scope = l.closest(".wrap");
    if (!scope) return null;
    var nodes = scope.querySelectorAll("div,span,p");
    for (var i = 0; i < nodes.length; i++) {
      if (
        /عرض\s*\d+\s*من\s*\d+/.test(nodes[i].textContent) &&
        nodes[i].querySelectorAll("div,span,p").length < 3
      )
        return nodes[i];
    }
    return null;
  }

  function setCount(shown, total) {
    var el = countEl();
    if (!el) return;
    var w = doc.createTreeWalker(el, NodeFilter.SHOW_TEXT, null),
      t,
      seen = 0;
    while ((t = w.nextNode())) {
      if (/\d/.test(t.nodeValue)) {
        seen++;
        t.nodeValue = t.nodeValue.replace(
          /\d+/,
          String(seen === 1 ? shown : total),
        );
        if (seen >= 2) break;
      }
    }
  }

  function applyFilter(s) {
    var l = ledger();
    if (!l) return;
    window.__rhSecFilter = s.slug;
    var want = {};
    s.repos.forEach(function (r) {
      want[key(r.url)] = r;
    });
    var rows = [].slice.call(l.querySelectorAll("a.row"));
    var shown = 0;
    rows.forEach(function (r) {
      if (
        r.getAttribute("data-rh-sec") &&
        r.getAttribute("data-rh-sec") !== s.slug
      ) {
        r.remove();
        return;
      }
      if (want[r.getAttribute("href")]) {
        r.style.display = "";
        shown++;
        delete want[r.getAttribute("href")];
      } else r.style.display = "none";
    });
    var tpl = template();
    if (tpl) {
      var add = Object.keys(want)
        .map(function (k) {
          return want[k];
        })
        .sort(function (a, b) {
          return (b.stars || 0) - (a.stars || 0);
        });
      for (var i = add.length - 1; i >= 0; i--) {
        l.insertBefore(makeCard(tpl, add[i], s.slug), l.firstChild);
        shown++;
      }
    }
    var vis = [].slice.call(l.querySelectorAll("a.row")).filter(function (r) {
      return r.style.display !== "none";
    });
    vis.forEach(function (r, i) {
      var rk = r.querySelector(".rk");
      if (rk) rk.textContent = ("0" + (i + 1)).slice(-2);
    });
    setCount(vis.length, vis.length);
    var chips = doc.querySelectorAll(".chips a.rh-auto");
    for (var c = 0; c < chips.length; c++) {
      var on = chips[c].getAttribute("data-rh-topic") === s.slug;
      chips[c].style.borderStyle = on ? "solid" : "dashed";
      chips[c].style.borderColor = on
        ? "rgba(255,138,76,.7)"
        : "rgba(255,255,255,.22)";
      chips[c].style.background = on ? "rgba(255,138,76,.12)" : "#0a0a0a";
    }
  }

  function clearFilter() {
    var l = ledger();
    if (!l) return;
    window.__rhSecFilter = null;
    var sec = l.querySelectorAll("a.row[data-rh-sec]");
    for (var i = 0; i < sec.length; i++) sec[i].remove();
    var rows = [].slice.call(l.querySelectorAll("a.row"));
    rows.forEach(function (r, i) {
      r.style.display = "";
      var rk = r.querySelector(".rk");
      if (rk) rk.textContent = ("0" + (i + 1)).slice(-2);
    });
    setCount(rows.length, rows.length);
    var chips = doc.querySelectorAll(".chips a.rh-auto");
    for (var c = 0; c < chips.length; c++) {
      chips[c].style.borderStyle = "dashed";
      chips[c].style.borderColor = "rgba(255,255,255,.22)";
      chips[c].style.background = "#0a0a0a";
    }
  }

  function refresh() {
    var store = read();
    if (store.at && Date.now() - store.at < TTL && store.sections) {
      renderChips(store.sections);
      return;
    }
    discover()
      .then(function (found) {
        var sections = qualify(found);
        var keep = {},
          next = [];
        sections.forEach(function (s) {
          var prev = (store.sections || []).filter(function (x) {
            return x.slug === s.slug;
          })[0];
          s.miss = 0;
          s.name = name(s.slug);
          keep[s.slug] = 1;
          next.push(s);
        });
        /* topics that had a section but no longer qualify: count the miss, drop after three */
        (store.sections || []).forEach(function (old) {
          if (keep[old.slug]) return;
          var miss = (old.miss || 0) + 1;
          if (miss < MISS_LIMIT && next.length < MAX_SECTIONS) {
            old.miss = miss;
            next.push(old);
          }
        });
        write({ at: Date.now(), sections: next });
        renderChips(next);
      })
      .catch(function () {
        /* stay quiet: keep whatever chips are already on the page */
      });
  }

  function start() {
    if (!chipsRow() || !ledger()) {
      setTimeout(start, 400);
      return;
    }
    refresh();
    setInterval(refresh, 15 * 60 * 1000);
  }
  if (doc.readyState === "loading")
    doc.addEventListener("DOMContentLoaded", function () {
      setTimeout(start, 900);
    });
  else setTimeout(start, 900);
})();
