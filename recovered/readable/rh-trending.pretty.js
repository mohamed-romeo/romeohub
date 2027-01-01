/* Romeo Hub — the site fills itself in.
   New arrivals are pulled from GitHub's search API and added straight into their own
   category's list, using the same card markup as the repos already there. No extra
   block, no extra chips: from the visitor's side the site just has more in it.
   Cached 15 minutes, refreshed in the background, last good data kept on failure. */
(function () {
  "use strict";
  if (window.__rhFill) return;
  window.__rhFill = 1;

  var doc = document;
  var KEY = "rh:fill:v1";
  var SECROUTE = {
    animation: 1,
    frontend: 1,
    backend: 1,
    webdev: 1,
    uiux: 1,
    adobe: 1,
    cyber: 1,
    ai: 1,
    courses: 1,
  };
  var TTL = 15 * 60 * 1000;
  var TICK = 60 * 1000;
  var TIMEOUT = 9000;
  var DAYS = 45;
  var PER_PAGE = 12;

  /* one GitHub topic per category the site already has, so every new item has a home */
  var CATS = [
    { slug: "vibe", name: "فايب كودينج وسكيلز", topic: "vibe-coding", min: 25 },
    { slug: "agents", name: "وكلاء ومساعدين", topic: "ai-agents", min: 30 },
    { slug: "models", name: "موديلات وتشغيل محلي", topic: "llm", min: 80 },
    {
      slug: "devtools",
      name: "أدوات مطورين",
      topic: "developer-tools",
      min: 25,
    },
    { slug: "apps", name: "تطبيقات مفتوحة", topic: "self-hosted", min: 60 },
    { slug: "data", name: "داتا وقواعد بيانات", topic: "database", min: 40 },
    { slug: "security", name: "أمن وخصوصية", topic: "security", min: 40 },
    { slug: "web", name: "ويب وموبايل", topic: "frontend", min: 25 },
  ];
  var bySlug = {};
  CATS.forEach(function (c) {
    bySlug[c.slug] = c;
  });

  var path = location.pathname.replace(/\/+$/, "") || "/";
  var mm = path.match(/^\/cat\/([a-z0-9-]+)$/);
  var PAGE_SLUG = mm
    ? bySlug[mm[1]]
      ? mm[1]
      : SECROUTE[mm[1]]
        ? null
        : "__none__"
    : null;
  var pageSlug = PAGE_SLUG;

  var state = {
    items: [],
    at: 0,
    status: "idle",
    nextAllowedAt: 0,
    fetches: 0,
    errors: [],
    injected: 0,
  };
  window.__rhFillState = state;

  function read() {
    try {
      return JSON.parse(localStorage.getItem(KEY) || "null");
    } catch (e) {
      return null;
    }
  }
  function write(o) {
    try {
      localStorage.setItem(KEY, JSON.stringify(o));
    } catch (e) {}
  }

  var SEEN_KEY = "rh:seen:v1";
  var FRESH_MS =
    72 *
    60 *
    60 *
    1000; /* "جديد" stays for 3 days after the item first shows up */
  function seenMap() {
    var m = null;
    try {
      m = JSON.parse(localStorage.getItem(SEEN_KEY) || "null");
    } catch (e) {}
    if (!m || typeof m !== "object") m = {};
    return m;
  }
  function markSeen(path) {
    var m = seenMap(),
      now = Date.now(),
      dirty = false;
    if (typeof m[path] !== "number") {
      m[path] = now;
      dirty = true;
    }
    if (dirty) {
      var cut = now - 30 * 24 * 60 * 60 * 1000;
      for (var k in m) if (typeof m[k] !== "number" || m[k] < cut) delete m[k];
      try {
        localStorage.setItem(SEEN_KEY, JSON.stringify(m));
      } catch (e) {}
    }
    return m[path] || now;
  }
  function isFresh(firstSeen, created) {
    var now = Date.now();
    if (now - firstSeen < FRESH_MS) return true;
    var c = created ? Date.parse(created) : NaN;
    return !isNaN(c) && now - c < FRESH_MS;
  }

  function styleOnce() {
    if (doc.getElementById("rh-new-style")) return;
    var st = doc.createElement("style");
    st.id = "rh-new-style";
    st.textContent =
      ".rname .rh-new{display:inline-block;margin-inline-start:7px;padding:1px 7px;border:1px solid rgba(255,138,76,.26);border-radius:7px;color:#ee9160;font-size:10.5px;font-weight:600;line-height:1.6;letter-spacing:.2px;vertical-align:middle;background:rgba(255,138,76,.07)}";
    (doc.head || doc.documentElement).appendChild(st);
  }
  function get(url) {
    var ctl =
      typeof AbortController === "function" ? new AbortController() : null;
    var timer = setTimeout(function () {
      if (ctl) ctl.abort();
    }, TIMEOUT);
    var opts = {
      headers: { Accept: "application/vnd.github+json" },
      cache: "no-store",
    };
    if (ctl) opts.signal = ctl.signal;
    return fetch(url, opts).then(
      function (res) {
        clearTimeout(timer);
        if (!res.ok) {
          var e = new Error("http " + res.status);
          e.status = res.status;
          throw e;
        }
        return res.json();
      },
      function (err) {
        clearTimeout(timer);
        throw err;
      },
    );
  }

  function ghURL(c) {
    var since = new Date(Date.now() - DAYS * 864e5).toISOString().slice(0, 10);
    return (
      "https://api.github.com/search/repositories?q=" +
      encodeURIComponent(
        "topic:" + c.topic + " created:>" + since + " stars:>" + c.min,
      ) +
      "&sort=stars&order=desc&per_page=4"
    );
  }

  function slugOf(fullName) {
    return String(fullName || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
  }
  function fmt(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }
  function dateStr(iso) {
    return (iso || "").slice(0, 10);
  }
  var LANG_COLOR = {
    JavaScript: "#f1e05a",
    TypeScript: "#3178c6",
    Python: "#3572A5",
    Rust: "#dea584",
    Go: "#00ADD8",
    Java: "#b07219",
    Kotlin: "#A97BFF",
    C: "#555555",
    "C++": "#f34b7d",
    Ruby: "#701516",
    PHP: "#4F5D95",
    Swift: "#F05138",
    Shell: "#89e051",
    Dart: "#00B4AB",
    HTML: "#e34c26",
    CSS: "#563d7c",
    Vue: "#41b883",
    Svelte: "#ff3e00",
  };

  /* ---- DOM work ---------------------------------------------------------- */

  function ledger() {
    return doc.querySelector(".ledger");
  }
  function isSearching() {
    var inp = doc.querySelector("input[type='search'], input[placeholder]");
    return !!(inp && inp.value && inp.value.trim().length);
  }

  function clearInjected() {
    var old = doc.querySelectorAll("a.row[data-rh-new]");
    for (var i = 0; i < old.length; i++) old[i].parentNode.removeChild(old[i]);
    state.injected = 0;
  }

  function repoKey(h) {
    h = String(h || "")
      .toLowerCase()
      .replace(/^https?:\/\/github\.com\//, "")
      .replace(/^\/repo\//, "")
      .replace(/\/$/, "");
    return h.replace(/\//g, "-");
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
    if (original && !/[\u0600-\u06FF]/.test(original)) {
      el.setAttribute("data-rh-en", original);
      desc.setAttribute("data-rh-en", original);
    }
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

  function card(tpl, it) {
    var el = tpl.cloneNode(true);
    el.setAttribute("data-rh-new", "1");
    el.setAttribute("data-rh-cat", it.key);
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
    var firstSeen = markSeen(it.url.replace("https://github.com/", ""));
    if (isFresh(firstSeen, it.created)) {
      styleOnce();
      var tag = doc.createElement("span");
      tag.className = "rh-new";
      tag.textContent = "جديد";
      var nameRow = el.querySelector(".rname");
      if (nameRow) nameRow.insertBefore(tag, nameRow.firstChild);
    }
    if (desc) {
      desc.textContent = "";
      setDesc(el, it);
    }
    var cat = el.querySelector(".cat");
    if (cat) cat.textContent = bySlug[it.key] ? bySlug[it.key].name : it.key;
    var lang = el.querySelector(".lang");
    if (lang) {
      var dot = lang.querySelector(".dot");
      if (dot) dot.style.background = LANG_COLOR[it.lang] || "#8a8a8a";
      var txt = doc.createTextNode(it.lang || "—");
      lang.innerHTML = "";
      if (dot) lang.appendChild(dot);
      lang.appendChild(txt);
    }
    var dt = el.querySelector(".rdate");
    if (dt) dt.textContent = dateStr(it.created);
    var st = el.querySelector(".rstars span");
    if (st) st.textContent = fmt(it.stars);
    return el;
  }

  function renumber(list) {
    var cards = list.querySelectorAll("a.row");
    for (var i = 0; i < cards.length; i++) {
      var k = cards[i].querySelector(".rk");
      if (k) k.textContent = (i + 1 < 10 ? "0" : "") + (i + 1);
    }
  }

  function baseCounts() {
    /* remember the site's own numbers once, so repeated refreshes never inflate them */
    if (state.base && state.base.total > 0) return state.base;
    var base = { shown: 0, total: 0, chips: {} };
    var list = ledger();
    if (list) {
      base.total = list.querySelectorAll("a.row:not([data-rh-new])").length;
      var scope = list.closest(".wrap");
      if (scope) {
        var mm2 = scope.textContent.match(/عرض\s*(\d+)\s*من\s*(\d+)/);
        if (mm2) {
          base.shown = parseInt(mm2[1], 10);
          base.total = parseInt(mm2[2], 10);
        }
      }
    }
    var chips = doc.querySelectorAll(".chips a[href^='/cat/']");
    for (var i = 0; i < chips.length; i++) {
      var m = chips[i].textContent.trim().match(/(\d+)\s*$/);
      if (m)
        base.chips[
          chips[i]
            .getAttribute("href")
            .replace(/^\/cat\//, "")
            .replace(/\/$/, "")
        ] = parseInt(m[1], 10);
    }
    var heroEl0 = doc.querySelector(".hero");
    if (heroEl0) {
      var hm = heroEl0.textContent.match(/(\d[\d,]*)\s*مستودع/);
      if (hm) base.heroN = parseInt(hm[1].replace(/,/g, ""), 10);
    }
    if (base.total > 0) state.base = base;
    return base;
  }

  function setTrailingNumber(el, val) {
    var walker = doc.createTreeWalker(el, NodeFilter.SHOW_TEXT, null),
      n,
      last = null;
    while ((n = walker.nextNode())) {
      if (/\d\s*$/.test(n.nodeValue)) last = n;
    }
    if (last) last.nodeValue = last.nodeValue.replace(/\d+\s*$/, String(val));
  }

  function setTwoNumbers(el, a, b) {
    var walker = doc.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var nums = [],
      n;
    while ((n = walker.nextNode())) {
      if (/\d/.test(n.nodeValue)) nums.push(n);
    }
    if (nums.length >= 2) {
      nums[0].nodeValue = nums[0].nodeValue.replace(/\d+/, a);
      nums[1].nodeValue = nums[1].nodeValue.replace(/\d+/, b);
    } else if (nums.length === 1) {
      nums[0].nodeValue = nums[0].nodeValue
        .replace(/\d+/, a)
        .replace(/(\d+)(?!.*\d)/, b);
    }
  }

  function updateCounts(perCat, added) {
    var base = baseCounts();
    var scope = ledger() ? ledger().closest(".wrap") : null;
    if (scope) {
      var all = scope.querySelectorAll("div,span,p,strong,b");
      for (var i = 0; i < all.length; i++) {
        var t = all[i].textContent;
        if (
          /عرض\s*\d+\s*من\s*\d+/.test(t) &&
          all[i].querySelectorAll("div,span,p").length < 3
        ) {
          setTwoNumbers(
            all[i],
            (base.shown || base.total) + added,
            base.total + added,
          );
          break;
        }
      }
    }
    var chips = doc.querySelectorAll(".chips a[href^='/cat/']");
    if (!state.chipBase) state.chipBase = {};
    if (!state.cum) state.cum = {};
    for (var slug2 in perCat) state.cum[slug2] = perCat[slug2];
    if (typeof base.musN !== "number") {
      var mb = doc.body
        ? doc.body.textContent.match(/(\d[\d,]*)\s*مستودع/)
        : null;
      if (mb) base.musN = parseInt(mb[1].replace(/,/g, ""), 10);
    }
    if (typeof base.musN === "number" && base.musN > 0) {
      var want = (base.musN + added).toLocaleString("en-US");
      var mw = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT, null),
        mtn;
      while ((mtn = mw.nextNode())) {
        if (/^\s*\d[\d,]*\s*مستودع/.test(mtn.nodeValue)) {
          mtn.nodeValue = mtn.nodeValue.replace(/\d[\d,]*/, want);
          break;
        }
        if (
          /^\s*\d[\d,]*\s*$/.test(mtn.nodeValue) &&
          /^\s*مستودع/.test(
            (mtn.nextSibling && mtn.nextSibling.nodeValue) || "",
          )
        ) {
          mtn.nodeValue = mtn.nodeValue.replace(/\d[\d,]*/, want);
          break;
        }
      }
    }
    var chips = doc.querySelectorAll(".chips a[href^='/cat/']");
    if (!state.chipBase) state.chipBase = {};
    if (!state.cum) state.cum = {};
    for (var slug2 in perCat) state.cum[slug2] = perCat[slug2];
    if (typeof base.heroN !== "number") {
      var hh0 = doc.querySelector(".hero");
      if (hh0) {
        var hm0 = hh0.textContent.match(/(\d[\d,]*)\s*مستودع/);
        if (hm0) base.heroN = parseInt(hm0[1].replace(/,/g, ""), 10);
      }
    }
    if (typeof base.heroN === "number" && base.heroN > 0) {
      var heroEl = doc.querySelector(".hero");
      if (heroEl) {
        var hw = doc.createTreeWalker(heroEl, NodeFilter.SHOW_TEXT, null),
          htn;
        var want = (base.heroN + added).toLocaleString("en-US");
        while ((htn = hw.nextNode())) {
          if (/^\s*\d[\d,]*\s*مستودع/.test(htn.nodeValue)) {
            htn.nodeValue = htn.nodeValue.replace(/\d[\d,]*/, want);
            break;
          }
          if (
            /^\s*\d[\d,]*\s*$/.test(htn.nodeValue) &&
            /^\s*مستودع/.test(
              (htn.nextSibling && htn.nextSibling.nodeValue) || "",
            )
          ) {
            htn.nodeValue = htn.nodeValue.replace(/\d[\d,]*/, want);
            break;
          }
        }
      }
    }
    var chips = doc.querySelectorAll(".chips a[href^='/cat/']");
    if (!state.chipBase) state.chipBase = {};
    if (!state.cum) state.cum = {};
    for (var slug2 in perCat) state.cum[slug2] = perCat[slug2];
    if (typeof base.heroN !== "number") {
      var hh0 = doc.querySelector(".hero");
      if (hh0) {
        var hm0 = hh0.textContent.match(/(\d[\d,]*)\s*مستودع/);
        if (hm0) base.heroN = parseInt(hm0[1].replace(/,/g, ""), 10);
      }
    }
    if (typeof base.heroN === "number" && base.heroN > 0) {
      var heroEl = doc.querySelector(".hero");
      if (heroEl) {
        var hw = doc.createTreeWalker(heroEl, NodeFilter.SHOW_TEXT, null),
          htn;
        while ((htn = hw.nextNode())) {
          if (/\d[\d,]*\s*مستودع/.test(htn.nodeValue)) {
            htn.nodeValue = htn.nodeValue.replace(
              /\d[\d,]*\s*مستودع/,
              (base.heroN + added).toLocaleString("en-US") + " مستودع",
            );
            break;
          }
        }
      }
    }
    for (var j = 0; j < chips.length; j++) {
      var slug = chips[j]
        .getAttribute("href")
        .replace(/^\/cat\//, "")
        .replace(/\/$/, "");
      var add = perCat[slug] || 0;
      var cur = chips[j].textContent.trim().match(/(\d+)\s*$/);
      if (!cur) continue;
      var curN = parseInt(cur[1], 10);
      if (typeof state.chipBase[slug] !== "number") {
        if (typeof base.chips[slug] === "number")
          state.chipBase[slug] = base.chips[slug];
        else state.chipBase[slug] = curN - (state.cum[slug] || 0);
      }
      if (!add) continue;
      setTrailingNumber(chips[j], state.chipBase[slug] + add);
    }
  }

  function inject() {
    var list = ledger();
    if (!list || !state.items.length || pageSlug === "__none__") return 0;
    if (window.__rhSecFilter && !window.__rhSectionRoute) return 0;
    if (isSearching()) {
      clearInjected();
      return 0;
    }
    var tpl =
      list.querySelector("a.row:not([data-rh-new])") ||
      list.querySelector("a.row");
    if (!tpl) return 0;
    if (!state.chipBase) {
      var cs = doc.querySelectorAll(".chips a[href^='/cat/']"),
        co = {},
        cm;
      for (var ci = 0; ci < cs.length; ci++) {
        cm = cs[ci].textContent.trim().match(/(\d+)\s*$/);
        if (cm)
          co[
            cs[ci]
              .getAttribute("href")
              .replace(/^\/cat\//, "")
              .replace(/\/$/, "")
          ] = parseInt(cm[1], 10);
      }
      if (Object.keys(co).length) state.chipBase = co;
    }
    var have = {};
    var all = list.querySelectorAll("a.row");
    for (var i = 0; i < all.length; i++)
      have[repoKey(all[i].getAttribute("href"))] = 1;
    var already = list.querySelectorAll("a.row[data-rh-new]").length;
    var budget = Math.max(0, PER_PAGE - already);
    var picks = state.items
      .filter(function (it) {
        if (pageSlug && it.key !== pageSlug) return false;
        return !have[repoKey(it.url)];
      })
      .slice(0, budget);
    if (!picks.length) {
      renumber(list);
      return 0;
    }
    for (var j = picks.length - 1; j >= 0; j--)
      list.insertBefore(card(tpl, picks[j]), list.firstChild);
    var perCat = {},
      injRows = list.querySelectorAll("a.row[data-rh-new]");
    for (var q = 0; q < injRows.length; q++) {
      var ck = injRows[q].getAttribute("data-rh-cat") || "x";
      perCat[ck] = (perCat[ck] || 0) + 1;
    }
    state.injected = injRows.length;
    renumber(list);
    updateCounts(perCat, injRows.length);
    return picks.length;
  }

  /* ---- data ------------------------------------------------------------- */

  function refresh(force) {
    var now = Date.now();
    if (!force && now < state.nextAllowedAt) return Promise.resolve();
    state.status = "loading";
    state.fetches++;
    var jobs = CATS.map(function (c) {
      return get(ghURL(c)).then(
        function (d) {
          return (d.items || []).map(function (r) {
            return {
              key: c.slug,
              owner: (r.owner && r.owner.login) || "",
              name: r.name || "",
              full_name: r.full_name,
              url: r.html_url,
              desc: r.description || "",
              stars: r.stargazers_count || 0,
              lang: r.language || "",
              created: r.created_at,
              avatar: r.owner && r.owner.avatar_url ? r.owner.avatar_url : "",
            };
          });
        },
        function (err) {
          state.errors.push(c.topic + ":" + (err.status || err.name || "fail"));
          return [];
        },
      );
    });
    return Promise.all(jobs)
      .then(function (groups) {
        var seen = {},
          out = [];
        groups.forEach(function (g) {
          g.forEach(function (r) {
            if (!r.avatar || !r.name || seen[r.full_name]) return;
            seen[r.full_name] = 1;
            out.push(r);
          });
        });
        out.sort(function (a, b) {
          return b.stars - a.stars;
        });
        if (!out.length) throw new Error("empty");
        state.items = out;
        state.at = Date.now();
        state.status = "ok";
        write({ at: state.at, items: state.items });
        clearInjected();
        inject();
      })
      .catch(function () {
        state.status = "error";
        state.nextAllowedAt = Date.now() + 120000;
      });
  }

  function boot() {
    if (!ledger()) return false;
    baseCounts();
    var cached = read();
    if (cached && cached.items && cached.items.length) {
      state.items = cached.items;
      state.at = cached.at || 0;
      inject();
      if (Date.now() - state.at < TTL) return true;
      refresh(false);
    } else {
      refresh(false);
    }
    return true;
  }

  function bindSearch() {
    var inp = doc.querySelector("input[type='search'], input[placeholder]");
    if (!inp || inp.__rhBound) return;
    inp.__rhBound = 1;
    inp.addEventListener("input", function () {
      if (inp.value && inp.value.trim()) {
        clearInjected();
      } else {
        setTimeout(function () {
          clearInjected();
          inject();
        }, 60);
      }
    });
  }
  setInterval(bindSearch, 800);

  var obs = new MutationObserver(function () {
    if (!state.items.length) return;
    if (doc.querySelector("a.row[data-rh-new]")) return;
    if (isSearching()) return;
    inject();
  });
  try {
    var target =
      doc.querySelector(".rh-main") || doc.getElementById("root") || doc.body;
    obs.observe(target, { childList: true, subtree: true });
  } catch (e) {}

  function start() {
    if (!boot()) {
      setTimeout(start, 120);
      return;
    }
    setTimeout(function () {
      if (!isSearching()) inject();
    }, 1200);
    setTimeout(function () {
      if (!isSearching()) inject();
    }, 4000);
  }
  if (doc.readyState === "loading")
    doc.addEventListener("DOMContentLoaded", start);
  else start();

  setInterval(function () {
    if (!ledger()) return;
    if (Date.now() - state.at >= TTL) refresh(false);
  }, TICK);
})();
