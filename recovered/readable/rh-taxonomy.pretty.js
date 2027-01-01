/* Romeo Hub — sections (taxonomy layer).
   The site's sections are rebuilt around one fixed list of eight sections,
   decided by the owner. Every card, including the ones that arrive on their own,
   is sorted by what it actually is: name, description, language and the old tag. */
(function () {
  "use strict";
  if (window.__rhTax) return;
  window.__rhTax = 1;
  var doc = document;

  var SECTIONS = [
    { slug: "animation", name: "أنيميشن" },
    { slug: "frontend", name: "فرونت اند" },
    { slug: "backend", name: "باك اند" },
    { slug: "webdev", name: "ويب كودينج" },
    { slug: "uiux", name: "UI/UX" },
    { slug: "adobe", name: "بدائل أدوبي" },
    { slug: "cyber", name: "سايبر سيكيورتي" },
    { slug: "ai", name: "ذكاء اصطناعي" },
    { slug: "courses", name: "كورسات" },
    { slug: "more", name: "حاجات تانية" },
  ];
  var CHIP =
    "display:inline-flex;align-items:center;gap:6px;padding:6px 11px;border-radius:99px;border:1px solid #202020;background:#0a0a0a;color:#f2f2f2;font-size:12.8px;text-decoration:none;white-space:nowrap";
  var CHIP_ON =
    "display:inline-flex;align-items:center;gap:6px;padding:6px 11px;border-radius:99px;border:1px solid rgba(255,138,76,.7);background:rgba(255,138,76,.12);color:#fff;font-size:12.8px;text-decoration:none;white-space:nowrap";
  var BY = {};
  SECTIONS.forEach(function (s) {
    BY[s.slug] = s;
  });

  /* the old tag is a strong hint; keywords then pull out what the old tag mixes together */
  var OLD = {
    "تعلم ومراجع": "courses",
    "وكلاء ومساعدين": "ai",
    "فايب كودينج وسكيلز": "ai",
    "موديلات وتشغيل محلي": "ai",
    "ويب وموبايل": "webdev",
    "داتا وقواعد بيانات": "backend",
    "أدوات مطورين": "frontend",
    "تطبيقات مفتوحة": "webdev",
    "أمن وخصوصية": "cyber",
  };

  /* first match wins. Arabic patterns have no word boundaries on purpose. */
  var RULES = [
    ["adobe", /storytold/i],

    [
      "courses",
      /كورس|كورسات|دورة|دورات|منهج|مذاكرة|كتب|كتاب|مرجع|مراجع|خريطة طريق|roadmap|tutorial|course|curriculum|bootcamp|cheatsheet|handbook|awesome-|free-programming|تعلم البرمجة|learn/i,
    ],
    [
      "cyber",
      /أمن|أمان|اختراق|حماية|تشفير|ثغرة|ثغرات|خصوصية|هاكر|security|pentest|exploit|cve|malware|ransomware|firewall|privacy|encrypt|cryptograph|vulnerab|threat|phishing|forensic|\bctf\b/i,
    ],
    [
      "animation",
      /أنيميشن|انيميشن|حركات|تأثيرات|انتقالات|رسم متحرك|animation|animate|motion|transition|gsap|framer|lottie|keyframes|tween|webgl|three\.js|\b3d\b/i,
    ],
    [
      "uiux",
      /واجهة المستخدم|تجربة المستخدم|نظام تصميم|design system|design-system|figma|ui kit|ui-kit|icon set|typography|wireframe|prototype|accessibilit|a11y|\bux\b/i,
    ],
    [
      "ai",
      /ذكاء|اصطناعي|وكلاء|وكيل|موديل|موديلات|نماذج|محادثة|llm|gpt|chatgpt|agent|agentic|prompt|mcp|codex|claude|copilot|machine learning|deep learning|\bml\b|nlp|\brag\b|embedding|inference|diffusion|transformer|سكيلز/i,
    ],
    [
      "frontend",
      /فرونت|react|vue|svelte|angular|next\.js|nuxt|astro|tailwind|\bcss\b|scss|sass|\bhtml\b|\bdom\b|component|vite|webpack|rollup|esbuild|redux|zustand|router|jsx|tsx|typescript|javascript|مكونات|واجهات أمامية/i,
    ],
    [
      "backend",
      /باك|سيرفر|خادم|قواعد بيانات|قاعدة بيانات|بنية تحتية|\bapi\b|\bapis\b|server|database|\bsql\b|postgres|mysql|sqlite|redis|mongo|queue|kafka|grpc|graphql|microservice|docker|kubernetes|terraform|devops|runtime|\borm\b|cache/i,
    ],
    [
      "webdev",
      /موقع|مواقع|متصفح|استضافة|نشر|مدونة|إضافة|\bweb\b|website|landing|browser|extension|\bpwa\b|\bcms\b|wordpress|ghost|blog|hosting|deploy|domain|\bdns\b|\bseo\b|crawler|scrap/i,
    ],
  ];

  function textOf(card) {
    var g = function (sel) {
      var e = card.querySelector(sel);
      return e ? e.textContent.trim() : "";
    };
    var d = card.querySelector(".rdesc"),
      en =
        card.getAttribute("data-rh-en") || (d && d.getAttribute("data-rh-en"));
    if (!en && d) {
      var t = d.textContent.trim();
      if (t && !/[\u0600-\u06FF]/.test(t)) {
        card.setAttribute("data-rh-en", t);
        en = t;
      }
    }
    return [
      g(".rname small"),
      g(".rname b"),
      en || g(".rdesc"),
      card.getAttribute("data-rh-oldcat") || g(".cat"),
    ].join(" ");
  }

  var SLUGSEC = {
    vibe: "ai",
    agents: "ai",
    models: "ai",
    devtools: "frontend",
    apps: "webdev",
    data: "backend",
    learning: "courses",
    security: "cyber",
    web: "webdev",
  };

  function classify(card) {
    var t = textOf(card);
    for (var i = 0; i < RULES.length; i++)
      if (RULES[i][1].test(t)) return RULES[i][0];
    var old =
      card.getAttribute("data-rh-oldcat") ||
      (card.querySelector(".cat") || { textContent: "" }).textContent.trim();
    var base = OLD[old];
    if (base) return base;
    return "more";
  }

  function label(card) {
    var c = card.querySelector(".cat");
    if (!c) return;
    if (card.getAttribute("data-rh-skill")) {
      if (!card.getAttribute("data-rh-sec"))
        card.setAttribute("data-rh-sec", "more");
      return;
    }
    if (!card.getAttribute("data-rh-oldcat"))
      card.setAttribute("data-rh-oldcat", c.textContent.trim());
    var fixedSec = card.getAttribute("data-rh-sec");
    var slug;
    if (
      card.hasAttribute("data-rh-new") ||
      card.hasAttribute("data-rh-fixed")
    ) {
      slug =
        fixedSec ||
        (card.getAttribute("data-rh-en") ||
        (card.querySelector(".rdesc") &&
          card.querySelector(".rdesc").getAttribute("data-rh-en"))
          ? classify(card)
          : SLUGSEC[card.getAttribute("data-rh-cat")] || classify(card));
    } else {
      slug = classify(card);
    }
    if (card.getAttribute("data-rh-sec") !== slug)
      card.setAttribute("data-rh-sec", slug);
    if (c.textContent !== BY[slug].name) c.textContent = BY[slug].name;
  }

  function ledger() {
    return doc.querySelector(".ledger");
  }
  function chipsRow() {
    return doc.querySelector(".chips");
  }

  function counts() {
    var out = {},
      rows = [].slice.call(ledger().querySelectorAll("a.row"));
    rows.forEach(function (r) {
      var s = r.getAttribute("data-rh-sec");
      out[s] = (out[s] || 0) + 1;
    });
    return out;
  }

  function renderBar() {
    var row = chipsRow();
    if (!row) return;
    row.innerHTML = "";
    row.style.cssText =
      "display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:4px 16px 14px";
    var c = counts(),
      total = 0;
    Object.keys(c).forEach(function (k) {
      total += c[k];
    });
    var all = doc.createElement("a");
    all.className = "rh-tax rh-tax-all";
    all.style.cssText = CHIP;
    all.setAttribute("href", "#");
    all.setAttribute("data-rh-all", "1");
    all.textContent = "كل المستودعات";
    var an = doc.createElement("small");
    an.textContent = total;
    all.appendChild(an);
    all.addEventListener("click", function (ev) {
      ev.preventDefault();
      clear();
    });
    row.appendChild(all);
    SECTIONS.forEach(function (s) {
      if (!c[s.slug]) return;
      var a = doc.createElement("a");
      a.className = "rh-tax";
      a.style.cssText = CHIP;
      a.setAttribute("href", "#");
      a.setAttribute("data-rh-sec-link", s.slug);
      a.textContent = s.name;
      var n = doc.createElement("small");
      n.textContent = c[s.slug];
      a.appendChild(n);
      a.addEventListener("click", function (ev) {
        ev.preventDefault();
        filter(s.slug);
      });
      row.appendChild(a);
    });
    styleOnce();
  }

  function styleOnce() {
    if (doc.getElementById("rh-tax-style")) return;
    var st = doc.createElement("style");
    st.id = "rh-tax-style";
    st.textContent =
      ".chips a.rh-tax small{opacity:.55;font-size:10px;margin-inline-start:5px}" +
      ".chips a.rh-tax.rh-on{color:#fff;border-color:rgba(255,138,76,.65);background:rgba(255,138,76,.12)}";
    (doc.head || doc.documentElement).appendChild(st);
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

  function filter(slug) {
    window.__rhSecFilter = slug;
    var rows = [].slice.call(ledger().querySelectorAll("a.row"));
    var vis = [];
    rows.forEach(function (r) {
      var on = r.getAttribute("data-rh-sec") === slug;
      r.style.display = on ? "" : "none";
      if (on) vis.push(r);
    });
    vis.forEach(function (r, i) {
      var k = r.querySelector(".rk");
      if (k) k.textContent = ("0" + (i + 1)).slice(-2);
    });
    setCount(vis.length, vis.length);
    var links = doc.querySelectorAll(".chips a.rh-tax");
    for (var i = 0; i < links.length; i++)
      links[i].style.cssText =
        links[i].getAttribute("data-rh-sec-link") === slug ? CHIP_ON : CHIP;
  }

  function clear() {
    window.__rhSecFilter = null;
    var rows = [].slice.call(ledger().querySelectorAll("a.row"));
    rows.forEach(function (r, i) {
      r.style.display = "";
      var k = r.querySelector(".rk");
      if (k) k.textContent = ("0" + (i + 1)).slice(-2);
    });
    setCount(rows.length, rows.length);
    var links = doc.querySelectorAll(".chips a.rh-tax");
    for (var i = 0; i < links.length; i++) links[i].style.cssText = CHIP;
  }

  /* ---- section routes -----------------------------------------------------
     /cat/<section>/ has to show that section, not the site's old category and
     not a 404. The shell renders the app; if the app does not know the route it
     shows its 404 view, so we send it home through its own link, put the section
     URL back, and then filter. */
  var ROUTE = (function () {
    var m = location.pathname.match(/^\/cat\/([^\/]+)\/?$/);
    return m && BY[m[1]] ? m[1] : null;
  })();

  function syncHomeLede(rows) {
    var hero = doc.querySelector(".hero") || doc.querySelector(".wrap.art");
    if (!hero) return;
    var lede = hero.querySelector(".lede") || hero.querySelector("p");
    if (!lede || !/\d[\d,]*\s*مستودع/.test(lede.textContent)) return;
    var n = 0,
      stars = 0;
    rows.forEach(function (r) {
      if (r.style.display === "none") return;
      n++;
      var st = r.querySelector(".rstars span");
      if (st) stars += parseInt(st.textContent.replace(/[^\d]/g, ""), 10) || 0;
    });
    if (!n) return;
    var txt =
      n +
      " مستودعًا · " +
      stars.toLocaleString("en-US") +
      " نجمة · مع شرح أوسع وصورة لكل واحد";
    if (lede.textContent !== txt) lede.textContent = txt;
  }

  function rewriteHeader(slug) {
    var s = BY[slug];
    var rows = [].slice.call(ledger().querySelectorAll("a.row"));
    var n = rows.filter(function (r) {
      return r.getAttribute("data-rh-sec") === slug;
    }).length;
    var hero = doc.querySelector(".hero") || doc.querySelector(".wrap.art");
    if (hero) {
      var h1 = hero.querySelector("h1");
      if (h1) h1.textContent = s.name;
      var stars = 0;
      rows.forEach(function (r) {
        if (r.getAttribute("data-rh-sec") === slug) {
          var st = r.querySelector(".rstars span");
          if (st)
            stars += parseInt(st.textContent.replace(/[^\d]/g, ""), 10) || 0;
        }
      });
      var lede = hero.querySelector(".lede") || hero.querySelector("p");
      if (lede)
        lede.textContent =
          n +
          " مستودع · " +
          stars.toLocaleString("en-US") +
          " نجمة · مع شرح أوسع وصورة لكل واحد";
    }
    try {
      doc.title = s.name + " — روميو هب";
    } catch (e) {}
  }

  function enterRoute(tries) {
    if (!ROUTE) return;
    window.__rhSectionRoute = ROUTE;
    tries = tries || 0;
    var l = ledger();
    if (!l) {
      if (tries > 20) return;
      var home = doc.querySelector('a[href="/"]');
      if (home && tries === 0) home.click();
      setTimeout(function () {
        enterRoute(tries + 1);
      }, 500);
      return;
    }
    /* wait until the list has settled before filtering, otherwise the section
       is counted while the page is still rendering */
    var n = l.querySelectorAll("a.row").length;
    if (n !== enterRoute.last && tries < 20) {
      enterRoute.last = n;
      setTimeout(function () {
        enterRoute(tries + 1);
      }, 500);
      return;
    }
    if (!n && tries < 20) {
      setTimeout(function () {
        enterRoute(tries + 1);
      }, 500);
      return;
    }
    try {
      history.replaceState(null, "", "/cat/" + ROUTE + "/");
    } catch (e) {}
    if (!window.__rhFull && n < 150) {
      loadFull(l, 0);
      return;
    }
    finishRoute();
  }

  /* a section page only ships with one old category; borrow the full list from the home page */
  function loadFull(l, tries) {
    if (!loadFull.fr) {
      var fr = doc.createElement("iframe");
      fr.src = "/";
      fr.setAttribute("aria-hidden", "true");
      fr.tabIndex = -1;
      fr.style.cssText =
        "position:absolute;left:-9999px;top:0;width:390px;height:900px;border:0;visibility:hidden";
      doc.body.appendChild(fr);
      loadFull.fr = fr;
    }
    var d = null,
      rows = [];
    try {
      d = loadFull.fr.contentDocument;
      rows = d
        ? [].slice.call(d.querySelectorAll(".ledger a.row[data-rh-sec]"))
        : [];
    } catch (e) {}
    loadFull.same =
      rows.length === loadFull.last ? (loadFull.same || 0) + 1 : 0;
    var stable = rows.length >= 150 && loadFull.same >= 5 && tries >= 10;
    loadFull.last = rows.length;
    if (!stable && tries < 40) {
      setTimeout(function () {
        loadFull(l, tries + 1);
      }, 500);
      return;
    }
    if (rows.length >= 150) {
      var cur = ledger() || l;
      [].slice.call(cur.querySelectorAll("a.row")).forEach(function (r) {
        r.remove();
      });
      rows.forEach(function (r) {
        var c = doc.importNode(r, true);
        c.style.display = "";
        cur.appendChild(c);
      });
      window.__rhFull = true;
    }
    finishRoute();
    var ticks = 0;
    var iv = setInterval(function () {
      ticks++;
      var fr = loadFull.fr,
        cur = ledger(),
        rows2 = [];
      try {
        rows2 =
          fr && fr.contentDocument
            ? [].slice.call(
                fr.contentDocument.querySelectorAll(
                  ".ledger a.row[data-rh-sec]",
                ),
              )
            : [];
      } catch (e) {}
      if (cur && rows2.length > cur.querySelectorAll("a.row").length) {
        [].slice.call(cur.querySelectorAll("a.row")).forEach(function (r) {
          r.remove();
        });
        rows2.forEach(function (r) {
          var c = doc.importNode(r, true);
          c.style.display = "";
          cur.appendChild(c);
        });
        finishRoute();
      }
      if (ticks > 12) {
        clearInterval(iv);
        try {
          fr.remove();
        } catch (e) {}
      }
    }, 1000);
  }

  function finishRoute() {
    apply();
    filter(ROUTE);
    rewriteHeader(ROUTE);
    filter(ROUTE);
    rewriteHeader(ROUTE);
  }

  var obs = null,
    scheduled = false,
    sig = "";

  function signature(rows) {
    var c = {};
    rows.forEach(function (r) {
      var s = r.getAttribute("data-rh-sec");
      c[s] = (c[s] || 0) + 1;
    });
    return rows.length + "|" + JSON.stringify(c);
  }

  var RAW =
    "https://github.com/davila7/claude-code-templates/tree/main/cli-tool/components/skills/";
  var SKILLS = [
    [
      "uiux",
      "creative-design/ui-ux-pro-max",
      "ui-ux-pro-max",
      "مكتبة تصميم واجهات: ٥٠ ستايل و٢١ لوحة ألوان و٥٠ زوج خطوط و٢٠ نوع رسم بياني، لتسعة ستاكات منها React وNext.js وVue وFlutter وTailwind.",
      "UI/UX design intelligence. 50 styles, 21 palettes, 50 font pairings, 20 charts, 9 stacks.",
    ],
    [
      "uiux",
      "creative-design/ui-design-system",
      "ui-design-system",
      "أدوات نظام التصميم: توليد design tokens وتوثيق المكونات وحسابات التصميم المتجاوب وتسليم الشغل للمطورين.",
      "UI design system toolkit: design token generation, component documentation, responsive design calculations, developer handoff.",
    ],
    [
      "frontend",
      "development/senior-frontend",
      "senior-frontend",
      "بناء وتعديل واجهات React وNext.js وVue وSvelte وAstro: تستخدم مكونات المشروع، وتغطي كل الحالات (تحميل، فاضي، خطأ)، وتشتغل بالكيبورد وعلى الموبايل، وتفتح الصفحة في متصفح حقيقي وتتأكد منها قبل ما تخلص.",
      "Build, change or review UI code in React, Next.js, Vue, Svelte, Astro, HTML/CSS/Tailwind; every state, keyboard, phone width, checked in a real browser.",
    ],
    [
      "backend",
      "development/senior-backend",
      "senior-backend",
      "بناء أنظمة باك اند قابلة للتوسع بـ NodeJS وExpress وGo وPython وPostgres وGraphQL وREST: هيكل API وتحسين قواعد البيانات والمصادقة وضبط الأداء.",
      "Backend development for scalable systems: API scaffolding, database optimization, security, performance tuning.",
    ],
    [
      "backend",
      "development/senior-architect",
      "senior-architect",
      "تصميم معمارية البرمجيات: رسومات معمارية وأنماط تصميم أنظمة وإطار لاختيار التقنيات وتحليل الاعتماديات.",
      "Software architecture: architecture diagrams, system design patterns, tech stack decision frameworks, dependency analysis.",
    ],
    [
      "webdev",
      "development/code-reviewer",
      "code-reviewer",
      "مراجعة كود (PR أو فرع أو تعديلات): تقرأ الكود حوالين التغيير وتدور على مشاكل حقيقية في الأخطاء والأمان وضياع البيانات والاختبارات الناقصة، وتتحقق من كل ملاحظة وترجع قايمة قصيرة مرتبة بالخطورة.",
      "Reviews a PR, branch or diff; verifies each finding and returns a short severity-ranked list.",
    ],
  ];
  window.__rhSkills = SKILLS;
  window.__rhSkillRaw = RAW;
  window.__rhSecName = {};
  SECTIONS.forEach(function (x) {
    window.__rhSecName[x.slug] = x.name;
  });
  function injectSkills(l) {
    var tpl = l.querySelector("a.row:not([data-rh-skill])");
    if (!tpl) return;
    SKILLS.forEach(function (k) {
      if (l.querySelector('a.row[data-rh-skill="' + k[2] + '"]')) return;
      var r = tpl.cloneNode(true);
      r.removeAttribute("data-rh-new");
      r.removeAttribute("data-rh-cat");
      r.setAttribute("data-rh-skill", k[2]);
      r.setAttribute("data-rh-sec", k[0]);
      r.href = RAW + k[1] + "/SKILL.md";
      r.style.display = "";
      r.style.borderInlineStart = "3px solid #d4a24c";
      r.style.background = "rgba(212,162,76,.07)";
      var th = r.querySelector(".rthumb");
      if (th) {
        var ic = doc.createElement("span");
        ic.textContent = "✦";
        ic.style.cssText =
          "width:36px;height:36px;border-radius:8px;display:inline-flex;align-items:center;justify-content:center;background:#d4a24c;color:#111;font-size:18px;flex:none";
        th.replaceWith(ic);
      }
      var nm = r.querySelector(".rname");
      if (nm)
        nm.innerHTML =
          '<span class="rh-new" style="background:#d4a24c;color:#111">مهارة</span><b class="rn">' +
          k[2] +
          "</b>";
      var d = r.querySelector(".rdesc");
      if (d) d.textContent = k[3];
      var old = r.querySelector(".rh-src");
      if (old) old.remove();
      if (d) {
        var o = doc.createElement("span");
        o.setAttribute("role", "button");
        o.textContent = "الأصل";
        o.style.cssText =
          "display:inline-block;margin-inline-start:6px;font-size:11px;color:#8a8a8a;border-bottom:1px dotted #555;cursor:pointer";
        var shown = false;
        o.addEventListener("click", function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          shown = !shown;
          d.textContent = shown ? k[4] : k[3];
          d.style.direction = shown ? "ltr" : "";
        });
        d.parentNode.insertBefore(o, d.nextSibling);
      }
      var m = r.querySelector(".rmeta");
      if (m) {
        var lg = m.querySelector(".lang");
        if (lg) lg.innerHTML = "claude-code-templates";
        var c = m.querySelector(".cat");
        if (c) c.textContent = BY[k[0]].name;
        var dt = m.querySelector(".rdate");
        if (dt) dt.remove();
        var st = m.querySelector(".rstars");
        if (st) st.remove();
      }
      var sib = [].slice
        .call(l.querySelectorAll('a.row[data-rh-sec="' + k[0] + '"]'))
        .pop();
      if (sib) sib.parentNode.insertBefore(r, sib.nextSibling);
      else l.appendChild(r);
    });
  }

  var ADOBEALT = [
    [
      "GNOME",
      "gimp",
      "GIMP",
      "C",
      "6,656",
      "2026-12-10",
      "محرر صور مفتوح المصدر: طبقات وفرش وأدوات تحديد وتصحيح ألوان، بديل فوتوشوب. الكود الأصلي على GitLab والمستودع ده مرآة.",
      "بديل فوتوشوب: تعديل الصور",
    ],
    [
      "KDE",
      "krita",
      "Krita",
      "C++",
      "10,923",
      "2026-12-10",
      "برنامج رسم وديجيتال بانتنغ مفتوح المصدر من KDE، بديل فوتوشوب للرسم والأنيميشن ثنائي الأبعاد.",
      "بديل فوتوشوب: الرسم والبانتنغ",
    ],
    [
      "inkscape",
      "inkscape",
      "Inkscape",
      "C++",
      "4,191",
      "2022-03-03",
      "محرر رسوم متجهة SVG مفتوح المصدر، بديل إليستريتور. الكود على GitLab والمستودع ده مرآة للموقع.",
      "بديل إليستريتور: الرسوم المتجهة",
    ],
    [
      "penpot",
      "penpot",
      "Penpot",
      "Clojure",
      "63,365",
      "2026-12-10",
      "منصة تصميم ونماذج أولية مفتوحة المصدر لفرق المنتجات، بديل XD وفيجما.",
      "بديل XD وفيجما: تصميم الواجهات والنماذج",
    ],
    [
      "blender",
      "blender",
      "Blender",
      "C++",
      "23,337",
      "2026-12-10",
      "حزمة ثلاثية الأبعاد مفتوحة المصدر: موديلينج وأنيميشن ورندر ومونتاج، بديل أدوبي ثري دي.",
      "بديل ثري دي وأنيميشن: موديلينج ورندر",
    ],
    [
      "KDE",
      "kdenlive",
      "Kdenlive",
      "C++",
      "6,285",
      "2026-12-10",
      "محرر فيديو مفتوح المصدر مبني على MLT وKDE Frameworks، بديل بريمير.",
      "بديل بريمير: مونتاج الفيديو",
    ],
    [
      "mltframework",
      "shotcut",
      "Shotcut",
      "C++",
      "15,911",
      "2026-12-09",
      "محرر فيديو مفتوح المصدر (GPLv3) بيشتغل على كل الأنظمة، بديل بريمير.",
      "بديل بريمير: مونتاج الفيديو",
    ],
    [
      "opentoonz",
      "opentoonz",
      "OpenToonz",
      "C++",
      "8,472",
      "2026-12-07",
      "برنامج أنيميشن ثنائي الأبعاد مفتوح المصدر كامل الأدوات، بديل أنيميت.",
      "بديل أنيميت: أنيميشن ثنائي الأبعاد",
    ],
    [
      "synfig",
      "synfig",
      "Synfig Studio",
      "C++",
      "2,523",
      "2026-12-07",
      "استوديو أنيميشن ثنائي الأبعاد مفتوح المصدر، بديل أنيميت.",
      "بديل أنيميت: أنيميشن ثنائي الأبعاد",
    ],
    [
      "NatronGitHub",
      "Natron",
      "Natron",
      "C++",
      "5,823",
      "2026-12-10",
      "برنامج كومبوزيتينج مفتوح المصدر بالعقد، بديل أفتر إفكتس.",
      "بديل أفتر إفكتس: كومبوزيتينج ومؤثرات",
    ],
    [
      "audacity",
      "audacity",
      "Audacity",
      "C++",
      "19,305",
      "2026-12-10",
      "محرر صوت مفتوح المصدر، بديل أوديشن.",
      "بديل أوديشن: تحرير الصوت",
    ],
    [
      "Ardour",
      "ardour",
      "Ardour",
      "C++",
      "5,508",
      "2026-12-08",
      "محطة عمل صوتية (DAW) مفتوحة المصدر للتسجيل والميكس، بديل أوديشن. ده مستودع مرآة والكود الأصلي على موقع المشروع.",
      "بديل أوديشن: تسجيل وميكس الصوت",
    ],
    [
      "LMMS",
      "lmms",
      "LMMS",
      "C++",
      "10,809",
      "2026-12-06",
      "برنامج إنتاج موسيقى مفتوح المصدر، بديل أدوبي أوديشن.",
      "بديل أوديشن: إنتاج الموسيقى",
    ],
    [
      "darktable-org",
      "darktable",
      "darktable",
      "C",
      "13,600",
      "2026-12-10",
      "تطبيق سير عمل فوتوغرافي ومطوّر RAW مفتوح المصدر، بديل لايتروم.",
      "بديل لايتروم: تنظيم وتطوير صور RAW",
    ],
    [
      "RawTherapee",
      "RawTherapee",
      "RawTherapee",
      "C++",
      "4,327",
      "2026-11-29",
      "برنامج معالجة صور RAW مفتوح المصدر، بديل Camera Raw.",
      "بديل Camera Raw: معالجة صور RAW",
    ],
    [
      "scribusproject",
      "scribus",
      "Scribus",
      "C++",
      "665",
      "2026-12-10",
      "برنامج تصميم صفحات ونشر مكتبي مفتوح المصدر، بديل إن ديزاين. الكود الأصلي على SVN والمستودع ده مرآة.",
      "بديل إن ديزاين: تصميم الصفحات والنشر",
    ],
    [
      "fontforge",
      "fontforge",
      "FontForge",
      "C",
      "8,142",
      "2026-12-05",
      "محرر خطوط حر ومفتوح المصدر لإنشاء وتعديل الخطوط.",
      "بديل فونت ديزاين: تصميم الخطوط",
    ],
    [
      "Diolinux",
      "PhotoGIMP",
      "PhotoGIMP",
      "Python",
      "18,614",
      "2026-10-25",
      "باتش لـGIMP 3 بيخلي شكله واختصاراته قريبة من فوتوشوب.",
      "بديل فوتوشوب: واجهة GIMP بشكل فوتوشوب",
    ],
    [
      "storytold",
      "anicraft",
      "AniCraft",
      "Rust",
      "647",
      "2026-12-10",
      "محرر أنيميشن ثنائي الأبعاد مفتوح المصدر مكتوب من الصفر بـ Rust.",
      "بديل أنيميت: أنيميشن ثنائي الأبعاد",
    ],
    [
      "storytold",
      "soundcraft",
      "SoundCraft",
      "Rust",
      "4,745",
      "2026-12-10",
      "محطة عمل صوتية (DAW) مفتوحة المصدر مكتوبة من الصفر بـ Rust.",
      "بديل أوديشن: تسجيل وميكس الصوت",
    ],
    [
      "storytold",
      "deckcraft",
      "DeckCraft",
      "Rust",
      "5,139",
      "2026-12-10",
      "تطبيق عروض تقديمية مفتوح المصدر بـ Rust.",
      "بديل بوربوينت: عروض تقديمية",
    ],
    [
      "storytold",
      "loopcraft",
      "LoopCraft",
      "Rust",
      "92",
      "2026-12-10",
      "استوديو إنتاج موسيقى وصناعة بيتس مفتوح المصدر بـ Rust.",
      "بديل أوديشن: إنتاج الموسيقى",
    ],
    [
      "storytold",
      "artcraft",
      "ArtCraft",
      "Rust",
      "43,425",
      "2026-12-10",
      "محرك صناعة (crafting) للفنانين والمصممين وصنّاع الأفلام، وعائلة تطبيقات Craft كلها جزء منه.",
      "",
    ],
    [
      "storytold",
      "craft-launcher",
      "Craft Launcher",
      "Rust",
      "5,987",
      "2026-12-10",
      "لانشر تطبيقات Craft.",
      "",
    ],
    [
      "storytold",
      "cadcraft",
      "CADCraft",
      "Rust",
      "8,924",
      "2026-12-10",
      "تطبيق تصميم ورسم هندسي (CAD) مفتوح المصدر بـ Rust.",
      "",
    ],
    [
      "storytold",
      "texturecraft",
      "TextureCraft",
      "Rust",
      "883",
      "2026-12-10",
      "سير عمل لرسم وتلوين تكستشرات ثلاثية الأبعاد مفتوح المصدر بـ Rust.",
      "",
    ],
    [
      "storytold",
      "materialcraft",
      "MaterialCraft",
      "Rust",
      "543",
      "2026-12-10",
      "مصمم ماتيريال بالعقد (node-based) مفتوح المصدر بـ Rust.",
      "",
    ],
  ];

  var FIXED = [
    [
      "ai",
      "ollama",
      "ollama",
      "Go",
      "189,840",
      "2026-12-10",
      "شغّل نماذج زي DeepSeek وQwen وGemma وgpt-oss وغيرها على جهازك بسهولة.",
    ],
    [
      "ai",
      "ggml-org",
      "llama.cpp",
      "C++",
      "138,588",
      "2026-12-10",
      "استدلال نماذج اللغة الكبيرة (LLM inference) بلغة C/C++.",
    ],
    [
      "ai",
      "janhq",
      "jan",
      "Rust",
      "46,583",
      "2026-11-23",
      "بديل مفتوح المصدر لـChatGPT بيشتغل أوفلاين 100% على جهازك.",
    ],
    [
      "ai",
      "mudler",
      "LocalAI",
      "Go",
      "50,797",
      "2026-12-10",
      "محرك ذكاء اصطناعي مفتوح المصدر: شغّل أي نموذج (نصوص، رؤية، صوت، صور، فيديو) على أي عتاد، ومن غير كارت شاشة.",
    ],
    [
      "ai",
      "open-webui",
      "open-webui",
      "Svelte",
      "160,734",
      "2026-12-10",
      "واجهة ذكاء اصطناعي سهلة الاستخدام، بتدعم Ollama وOpenAI API وغيرهم.",
    ],
  ];
  function injectAdobe(l) {
    ADOBEALT.forEach(function (k) {
      var full = k[0] + "/" + k[1],
        slug = "adobe-" + (k[0] + "-" + k[2]).toLowerCase();
      if (l.querySelector('a.row[data-rh-fixed="' + slug + '"]')) return;
      var dup = [].slice.call(l.querySelectorAll("a.row")).some(function (x) {
        var h = (x.getAttribute("href") || "").toLowerCase();
        return (
          h.indexOf("github.com/" + full.toLowerCase()) >= 0 ||
          h.indexOf("/repo/" + (k[0] + "-" + k[2]).toLowerCase()) >= 0
        );
      });
      if (dup) return;
      var a = doc.createElement("a");
      a.className = "row";
      a.href = "/repo/" + slug + "/";
      window.__rhFixed[slug] = full;
      try {
        var SM = JSON.parse(localStorage.getItem("rh:slugmap") || "{}");
        if (SM[slug] !== full) {
          SM[slug] = full;
          localStorage.setItem("rh:slugmap", JSON.stringify(SM));
        }
      } catch (e) {}
      a.setAttribute("data-rh-fixed", slug);
      a.setAttribute("data-rh-sec", "adobe");
      a.setAttribute("data-rh-oldcat", "بدائل أدوبي");
      if (k[7]) a.setAttribute("data-rh-alt", k[7]);
      a.innerHTML =
        '<div class="rhead"><img class="rthumb" src="https://github.com/' +
        k[0] +
        '.png?size=72" alt="" width="36" height="36" loading="lazy">' +
        '<div class="rtitle"><h3 class="rname"><small>' +
        k[0] +
        '</small><b class="rn">' +
        k[2] +
        "</b></h3>" +
        '<p class="rdesc">' +
        k[6] +
        "</p>" +
        altLine(k[7]) +
        '</div><span class="rk">00</span></div>' +
        '<div class="rmeta"><span class="lang"><i class="dot" style="background:#888"></i>' +
        k[3] +
        '</span><span class="cat">بدائل أدوبي</span>' +
        '<span class="rdate">' +
        k[5] +
        '</span><span class="rstars"><span>' +
        k[4] +
        "</span></span></div>";
      l.appendChild(a);
    });
  }

  window.__rhFixed = window.__rhFixed || {};
  var CRAFTALT = {
    photocraft: "بديل فوتوشوب: تعديل الصور",
    lightcraft: "بديل لايتروم: تعديل صور غير تدميري",
    vectorcraft: "بديل إليستريتور: الرسوم المتجهة",
    filmcraft: "بديل بريمير: مونتاج الفيديو",
    effectcraft: "بديل أفتر إفكتس: موشن جرافيكس وكومبوزيتينج",
    figcraft: "بديل فيجما وXD: تصميم الواجهات والنماذج",
    designcraft: "بديل إن ديزاين: تصميم الصفحات واللاي أوت",
    pdfcraft: "بديل أكروبات: قراءة وتحرير PDF",
    wordcraft: "بديل وورد: معالجة النصوص",
    gridcraft: "بديل إكسل: جداول بيانات",
    "craft-anything": "مفيش بديل أدوبي مباشر: بيشرح طريقة عمل أي برنامج",
    artcraft: "مش بديل لأدوبي: محرك تطبيقات Craft كلها مبنية عليه",
    "craft-launcher": "مش بديل لأدوبي: لانشر تطبيقات Craft",
    cadcraft: "بديل أوتوكاد: رسم وتصميم هندسي",
    texturecraft: "بديل أدوبي سابستنس: تلوين تكستشرات ثلاثية الأبعاد",
    materialcraft: "بديل أدوبي سابستنس ديزاينر: تصميم ماتيريال",
  };

  function decorate(l) {
    [].slice
      .call(l.querySelectorAll('a.row[data-rh-sec="adobe"]'))
      .forEach(function (r) {
        var nm = r.querySelector(".rname .rn"),
          alt = r.getAttribute("data-rh-alt");
        if (!alt && nm) {
          var key = nm.textContent.trim().toLowerCase();
          alt = CRAFTALT[key] || CRAFTALT[key.replace(/\s+/g, "-")];
        }
        if (!alt) return;
        if (r.getAttribute("data-rh-alt") !== alt)
          r.setAttribute("data-rh-alt", alt);
        if (!r.querySelector(".rh-alt")) {
          var d = r.querySelector(".rdesc");
          if (d) d.insertAdjacentHTML("afterend", altLine(alt));
        }
      });
  }

  function altLine(t) {
    return t
      ? '<span class="rh-alt" style="display:block;margin-top:4px;font-size:11.5px;color:#b48a4a">' +
          t +
          "</span>"
      : "";
  }

  function injectFixed(l) {
    var tpl = l.querySelector(
      "a.row:not([data-rh-skill]):not([data-rh-fixed])",
    );
    if (!tpl) return;
    FIXED.forEach(function (k) {
      var full = k[1] + "/" + k[2],
        slug = (k[1] + "-" + k[2]).toLowerCase();
      if (l.querySelector('a.row[data-rh-fixed="' + slug + '"]')) return;
      var dup = [].slice.call(l.querySelectorAll("a.row")).some(function (a) {
        var h = (a.getAttribute("href") || "").toLowerCase();
        return (
          h.indexOf("github.com/" + full.toLowerCase()) >= 0 ||
          h.indexOf("/repo/" + slug) >= 0
        );
      });
      if (dup) return;
      var r = tpl.cloneNode(true);
      r.removeAttribute("data-rh-new");
      r.removeAttribute("data-rh-cat");
      r.removeAttribute("data-rh-oldcat");
      r.setAttribute("data-rh-fixed", slug);
      r.setAttribute("data-rh-sec", k[0]);
      r.setAttribute("data-rh-oldcat", "ذكاء اصطناعي");
      r.href = "https://github.com/" + full;
      r.style.display = "";
      var th = r.querySelector(".rthumb");
      if (th) {
        th.src = "https://github.com/" + k[1] + ".png?size=72";
      }
      var nm = r.querySelector(".rname");
      if (nm)
        nm.innerHTML =
          "<small>" + k[1] + '</small><b class="rn">' + k[2] + "</b>";
      var d = r.querySelector(".rdesc");
      if (d) d.textContent = k[6];
      var old = r.querySelector(".rh-src");
      if (old) old.remove();
      var m = r.querySelector(".rmeta");
      if (m) {
        var lg = m.querySelector(".lang");
        if (lg)
          lg.innerHTML = '<i class="dot" style="background:#888"></i>' + k[3];
        var dt = m.querySelector(".rdate");
        if (dt) dt.textContent = k[5];
        var st = m.querySelector(".rstars span");
        if (st) st.textContent = k[4];
        var c = m.querySelector(".cat");
        if (c) c.textContent = BY[k[0]].name;
      }
      l.appendChild(r);
    });
  }

  function apply() {
    var l = ledger();
    if (!l || !chipsRow()) {
      setTimeout(apply, 400);
      return;
    }
    if (obs) obs.disconnect();
    var auto = doc.getElementById("rh-chips-auto");
    if (auto)
      auto.remove(); /* auto topics feed the sections, they are not their own row */
    injectSkills(l);
    injectFixed(l);
    injectAdobe(l);
    decorate(l);
    var rows = [].slice.call(l.querySelectorAll("a.row"));
    rows.forEach(label);
    var next = signature(rows);
    if (next !== sig) {
      sig = next;
      renderBar();
    }
    if (ROUTE) {
      filter(ROUTE);
      rewriteHeader(ROUTE);
    } else {
      syncHomeLede(rows);
    }
    if (obs) {
      try {
        obs.observe(
          doc.querySelector(".rh-main") ||
            doc.getElementById("root") ||
            doc.body,
          { childList: true, subtree: true, characterData: true },
        );
      } catch (e) {}
    }
  }

  function schedule() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(function () {
      scheduled = false;
      apply();
    }, 300);
  }

  function boot() {
    obs = new MutationObserver(schedule);
    apply();
    if (ROUTE)
      setTimeout(function () {
        enterRoute(0);
      }, 900);
    if (!obs) return;
    try {
      obs.observe(
        doc.querySelector(".rh-main") || doc.getElementById("root") || doc.body,
        { childList: true, subtree: true, characterData: true },
      );
    } catch (e) {}
  }
  if (doc.readyState === "loading")
    doc.addEventListener("DOMContentLoaded", function () {
      setTimeout(boot, 1200);
    });
  else setTimeout(boot, 1200);
})();
