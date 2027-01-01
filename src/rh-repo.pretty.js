/* Romeo Hub: in-site repo pages for cards that have no generated page */
(function () {
  "use strict";
  var doc = document,
    LS = window.localStorage;
  var BAKED = {
    "ebookfoundation-free-programming-books":
      "ebookfoundation/free-programming-books",
    "nilbuild-developer-roadmap": "nilbuild/developer-roadmap",
    "mattpocock-skills": "mattpocock/skills",
    "vinta-awesome-python": "vinta/awesome-python",
    "obra-superpowers": "obra/superpowers",
    "affaan-m-ecc": "affaan-m/ecc",
    "deepseek-ai-deepseek-harness": "deepseek-ai/deepseek-harness",
    "practical-tutorials-project-based-learning":
      "practical-tutorials/project-based-learning",
    "nousresearch-hermes-agent": "nousresearch/hermes-agent",
    "anomalyco-opencode": "anomalyco/opencode",
    "thealgorithms-python": "thealgorithms/python",
    "dietrichgebert-ponytail": "dietrichgebert/ponytail",
    "anthropics-skills": "anthropics/skills",
    "microsoft-markitdown": "microsoft/markitdown",
    "avelino-awesome-go": "avelino/awesome-go",
    "microsoft-vscode": "microsoft/vscode",
    "521xueweihan-hellogithub": "521xueweihan/hellogithub",
    "significant-gravitas-autogpt": "significant-gravitas/autogpt",
    "cyc2018-cs-notes": "cyc2018/cs-notes",
    "f-prompts-chat": "f/prompts.chat",
    "github-gitignore": "github/gitignore",
    "twbs-bootstrap": "twbs/bootstrap",
    "msitarzewski-agency-agents": "msitarzewski/agency-agents",
    "huggingface-transformers": "huggingface/transformers",
    "stablyai-orca": "stablyai/orca",
    "voltagent-awesome-design-md": "voltagent/awesome-design-md",
    "leonxlnx-taste-skill": "leonxlnx/taste-skill",
    "storytold-photocraft": "storytold/photocraft",
    "bilawalsidhu-gods-eye-view": "bilawalsidhu/gods-eye-view",
    "gathin23-cleanyourtv": "gathin23/cleanyourtv",
    "niko1221-strata": "niko1221/strata",
    "justvugg-colibri": "justvugg/colibri",
    "storytold-craft-anything": "storytold/craft-anything",
    "yetone-magpie": "yetone/magpie",
    "ccch1mneyyy-dsh-go": "ccch1mneyyy/dsh-go",
    "vorssaint-vorssaint-utils": "vorssaint/vorssaint-utils",
    "nandhakishorm-laya": "nandhakishorm/laya",
    "knifelemon-filee": "knifelemon/filee",
    "baarai-artex": "baarai/artex",
    "baidu-unlimited-ocr": "baidu/unlimited-ocr",
    "t8y2-dbx": "t8y2/dbx",
    "milind-soni-openmausbot": "milind-soni/openmausbot",
    "wheresryan22-anatomy": "wheresryan22/anatomy",
    "guillaumemeyer-watermarks-remover": "guillaumemeyer/watermarks-remover",
    "deepseek-ai-deepinfer": "deepseek-ai/deepinfer",
    "heydamir-unslop": "heydamir/unslop",
    "lemomo-ai-lemo-opuscar": "lemomo-ai/lemo-opuscar",
    "google-elephant-goldfish-model": "google/elephant-goldfish-model",
    "duartesantos8-opengym": "duartesantos8/opengym",
    "xerj-org-xerj": "xerj-org/xerj",
    "jub0t-concat": "jub0t/concat",
    "deepseek-ai-dsh-superagent-prototype":
      "deepseek-ai/dsh-superagent-prototype",
    "lexmount-moli": "lexmount/moli",
    "browser-use-jev-ultrafast": "browser-use/jev-ultrafast",
    "firecrawl-anydoc": "firecrawl/anydoc",
    "droid-deck-droiddeck": "droid-deck/droiddeck",
    "storytold-pdfcraft": "storytold/pdfcraft",
    "anefzaoui-misterdownloadmanager": "anefzaoui/misterdownloadmanager",
    "zagitta-gpu-unlock": "zagitta/gpu-unlock",
    "tangency-labs-solidcraft": "tangency-labs/solidcraft",
    "microsoft-skillopt": "microsoft/skillopt",
    "storytold-filmcraft": "storytold/filmcraft",
    "storytold-wordcraft": "storytold/wordcraft",
    "robbietilton-compositor": "robbietilton/compositor",
    "janestreet-agent_skills": "janestreet/agent_skills",
    "yihui-dev-awesome-opus5-5-videos": "yihui-dev/awesome-opus5-5-videos",
    "storytold-lightcraft": "storytold/lightcraft",
    "libracoder-kiri": "libracoder/kiri",
    "amosblomqvist-learnharness": "amosblomqvist/learnharness",
    "orchestratorinc-agent-orchestrator": "orchestratorinc/agent-orchestrator",
    "cdyforever-how-to-live-better": "cdyforever/how-to-live-better",
    "nightly-labs-openbot": "nightly-labs/openbot",
    "kajisho5-ffmpeg-skill": "kajisho5/ffmpeg-skill",
    "erkamyaman-rust-anything": "erkamyaman/rust-anything",
    "copilotkit-openbot": "copilotkit/openbot",
    "e2e-inc-e2e": "e2e-inc/e2e",
    "openai-codex-security": "openai/codex-security",
    "pengchujin-aerial-tv": "pengchujin/aerial-tv",
    "ersinkoc-phonebox": "ersinkoc/phonebox",
    "l0ng-ai-openidea": "l0ng-ai/openidea",
    "wrong-nebula-sculta": "wrong-nebula/sculta",
    "tencentcloud-octop": "tencentcloud/octop",
    "fareedkhan-dev-kimi-k3-in-c": "fareedkhan-dev/kimi-k3-in-c",
    "storytold-vectorcraft": "storytold/vectorcraft",
    "cobusgreyling-loop-engineering": "cobusgreyling/loop-engineering",
    "patch-gg-pixelfx": "patch-gg/pixelfx",
    "jakeschincariol-replica-skill": "jakeschincariol/replica-skill",
    "omnigent-ai-omnigent": "omnigent-ai/omnigent",
    "trailhq-trail-code": "trailhq/trail-code",
    "crmne-spotifast": "crmne/spotifast",
    "wangzan101-mika": "wangzan101/mika",
    "aws-aws-emulator": "aws/aws-emulator",
    "jaredpalmer-kev": "jaredpalmer/kev",
    "mdiri-ai-soduwork": "mdiri-ai/soduwork",
    "xiaoyang111222-cn-math-taxonomy": "xiaoyang111222/cn-math-taxonomy",
    "anomalyco-rune": "anomalyco/rune",
    "storytold-effectcraft": "storytold/effectcraft",
    "zai-org-zcode": "zai-org/zcode",
    "thtbee-nectarlink": "thtbee/nectarlink",
    "vercel-labs-ui": "vercel-labs/ui",
    "ray-lea-argus": "ray-lea/argus",
    "bojieli-ai-infra-book": "bojieli/ai-infra-book",
    "qybaihe-bla": "qybaihe/bla",
    "microsoft-tokeneconomizer": "microsoft/tokeneconomizer",
    "alchaincyf-huashu-art-motion": "alchaincyf/huashu-art-motion",
    "oldcircle-geo-sleuth": "oldcircle/geo-sleuth",
    "storytold-gridcraft": "storytold/gridcraft",
    "egoist-mygo": "egoist/mygo",
    "openselena-libreget": "openselena/libreget",
    "haydenschmitty-floorplan": "haydenschmitty/floorplan",
    "louis-cfm-coucou": "louis-cfm/coucou",
    "drumih-turbo-fieldfare": "drumih/turbo-fieldfare",
    "n8n-io-nod": "n8n-io/nod",
    "el4cteo-fast-anything": "el4cteo/fast-anything",
    "copilotkit-opendots": "copilotkit/opendots",
    "microsoft-freehand": "microsoft/freehand",
    "pithings-unkernel": "pithings/unkernel",
    "harry0703-mangodisk": "harry0703/mangodisk",
    "leonxlnx-earshot": "leonxlnx/earshot",
    "copilotkit-openfuse": "copilotkit/openfuse",
    "alesha-pro-llm-asm": "alesha-pro/llm.asm",
    "omlahore-removemacai": "omlahore/removemacai",
    "malisper-pgrust": "malisper/pgrust",
    "simplexai-labs-linger": "simplexai-labs/linger",
    "anmolkapil-plexo": "anmolkapil/plexo",
    "nexu-io-opengame": "nexu-io/opengame",
    "jiwoochris-artex-global": "jiwoochris/artex-global",
    "flashml-org-freevideo": "flashml-org/freevideo",
    "expo-exact": "expo/exact",
    "inukaasith-twindesk": "inukaasith/twindesk",
    "ahmadhassan-bted-openheart": "ahmadhassan-bted/openheart",
    "storytold-figcraft": "storytold/figcraft",
    "designfuchen-word-atlas": "designfuchen/word-atlas",
    "crmne-zapfast": "crmne/zapfast",
    "aientech-dossier": "aientech/dossier",
    "vuilabsai-luna-translator": "vuilabsai/luna-translator",
    "storytold-designcraft": "storytold/designcraft",
    "testsprite-testsprite-cli": "testsprite/testsprite-cli",
    "verlintas-noir": "verlintas/noir",
    "shaobeichen-dsh-pocket": "shaobeichen/dsh-pocket",
    "govijr-terminal-mac": "govijr/terminal-mac",
    "shirudo-dev-shirudo": "shirudo-dev/shirudo",
    "open-web-security-open-suite": "open-web-security/open-suite",
    "zenbu-labs-terminal-code": "zenbu-labs/terminal-code",
    "shayanabbas1-dbdelve": "shayanabbas1/dbdelve",
    "ggml-org-llama.cpp": "ggml-org/llama.cpp",
    "janhq-jan": "janhq/jan",
    "mudler-localai": "mudler/LocalAI",
    "open-webui-open-webui": "open-webui/open-webui",
  };
  var P = /^\/repo\/([^\/]+)\/?$/;
  function lsGet(k, d) {
    try {
      return JSON.parse(LS.getItem(k)) || d;
    } catch (e) {
      return d;
    }
  }
  function lsSet(k, v) {
    try {
      LS.setItem(k, JSON.stringify(v));
    } catch (e) {}
  }
  function slugOf(o, n) {
    return (o + "-" + n).toLowerCase();
  }
  var pending = P.test(location.pathname);
  var st = doc.createElement("style");
  st.textContent =
    "body.rh-rp-hide .rh-main > .wrap.art:not(#rh-rp){display:none!important}#rh-rp .shot img{background:#161616}#rh-rp .shots{display:grid;gap:10px;margin:14px 0}#rh-rp .shots img{width:100%;height:auto;border-radius:10px;border:1px solid #2a2a2a;background:#161616}#rh-rp .intro{white-space:pre-line;line-height:1.9;color:#cfcfcf}#rh-rp .rp-load{color:#8a8a8a;font-size:14px;margin:12px 0}";
  doc.head.appendChild(st);
  if (pending) doc.body.classList.add("rh-rp-hide");

  /* ---------- 1. links: any github card goes to an in-site page ---------- */
  var SKILLS = function () {
    return window.__rhSkills || [];
  };
  function rewrite() {
    var map = lsGet("rh:slugmap", {}),
      dirty = false;
    [].forEach.call(doc.querySelectorAll("a.row"), function (a) {
      var sk = a.getAttribute("data-rh-skill");
      if (sk) {
        a.setAttribute("href", "/repo/skill-" + sk + "/");
        a.removeAttribute("target");
        return;
      }
      var h = a.getAttribute("href") || "";
      var own = /^\/repo\/([^\/]+)\/?$/.exec(h);
      if (own) {
        var alt0 = a.getAttribute("data-rh-alt");
        if (alt0) {
          var al0 = lsGet("rh:rpalt", {});
          al0[own[1]] = alt0;
          lsSet("rh:rpalt", al0);
        }
        return;
      }
      var m = /^https:\/\/github\.com\/([^\/]+)\/([^\/#?]+)/.exec(h);
      if (!m) return;
      var s = slugOf(m[1], m[2]);
      var alt = a.getAttribute("data-rh-alt");
      if (alt) {
        var al = lsGet("rh:rpalt", {});
        al[s] = alt;
        lsSet("rh:rpalt", al);
      }
      if (map[s] !== m[1] + "/" + m[2]) {
        map[s] = m[1] + "/" + m[2];
        dirty = true;
      }
      var d = a.querySelector(".rdesc");
      if (d && d.textContent) {
        var c = lsGet("rh:rpcard", {});
        c[s] = d.textContent.replace(/الأصل$/, "").trim();
        lsSet("rh:rpcard", c);
      }
      a.setAttribute("href", "/repo/" + s + "/");
      a.removeAttribute("target");
      a.removeAttribute("rel");
    });
    if (dirty) lsSet("rh:slugmap", map);
  }

  /* ---------- 2. page ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function hasAr(t) {
    return /[\u0600-\u06FF]/.test(t);
  }
  function translate(text) {
    if (!text) return Promise.resolve("");
    if (hasAr(text)) return Promise.resolve(text);
    var cache = lsGet("rh:tr2", {}),
      key = text.slice(0, 200);
    if (cache[key]) return Promise.resolve(cache[key]);
    var q = encodeURIComponent(text.slice(0, 1200));
    return fetch(
      "https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=ar&dt=t&q=" +
        q,
    )
      .then(function (r) {
        if (!r.ok) throw 0;
        return r.json();
      })
      .then(function (j) {
        var o = (j[0] || [])
          .map(function (x) {
            return x[0] || "";
          })
          .join("");
        if (!o) throw 0;
        return o;
      })
      .catch(function () {
        return fetch(
          "https://api.mymemory.translated.net/get?q=" +
            encodeURIComponent(text.slice(0, 450)) +
            "&langpair=auto|ar",
        )
          .then(function (r) {
            return r.json();
          })
          .then(function (j) {
            return (j.responseData && j.responseData.translatedText) || "";
          });
      })
      .then(function (ar) {
        if (ar) {
          cache[key] = ar;
          lsSet("rh:tr2", cache);
        }
        return ar;
      })
      .catch(function () {
        return "";
      });
  }
  function gh(url) {
    return fetch(url, {
      headers: { Accept: "application/vnd.github+json" },
    }).then(function (r) {
      if (!r.ok) {
        var e = new Error("gh " + r.status);
        e.status = r.status;
        throw e;
      }
      return r.json();
    });
  }
  function resolveRepo(slug) {
    if (window.__rhFixed && window.__rhFixed[slug])
      return Promise.resolve(window.__rhFixed[slug]);
    if (BAKED[slug]) return Promise.resolve(BAKED[slug]);
    var map = lsGet("rh:slugmap", {});
    if (map[slug]) return Promise.resolve(map[slug]);
    var words = slug.replace(/[^a-z0-9]+/g, " ").trim();
    var srch = words
      ? fetch(
          "https://api.github.com/search/repositories?q=" +
            encodeURIComponent(words + " in:name") +
            "&per_page=5",
        )
          .then(function (x) {
            return x.ok ? x.json() : null;
          })
          .then(function (j) {
            var it = j && j.items && j.items[0];
            if (!it) throw new Error("nf");
            return it.full_name;
          })
      : Promise.reject();
    var idx = [],
      i = -1;
    while ((i = slug.indexOf("-", i + 1)) > 0) idx.push(i);
    idx = idx.slice(0, 5);
    var p = Promise.reject();
    idx.forEach(function (k) {
      p = p.catch(function () {
        var full = slug.slice(0, k) + "/" + slug.slice(k + 1);
        return gh("https://api.github.com/repos/" + full).then(function (j) {
          return j.full_name;
        });
      });
    });
    return p.catch(function () {
      return srch;
    });
  }
  function cacheRepo(full) {
    var c = lsGet("rh:rpdata", {}),
      e = c[full];
    if (e && Date.now() - e.t < 86400000) return Promise.resolve(e.d);
    return Promise.all([
      gh("https://api.github.com/repos/" + full),
      fetch("https://raw.githubusercontent.com/" + full + "/HEAD/README.md")
        .then(function (r) {
          return r.ok ? r.text() : "";
        })
        .catch(function () {
          return "";
        }),
    ]).then(function (a) {
      var d = {
        r: {
          full_name: a[0].full_name,
          description: a[0].description,
          stargazers_count: a[0].stargazers_count,
          language: a[0].language,
          pushed_at: a[0].pushed_at,
          topics: a[0].topics,
          html_url: a[0].html_url,
          owner: a[0].owner && a[0].owner.login,
          name: a[0].name,
        },
        md: a[1].slice(0, 60000),
      };
      c[full] = { t: Date.now(), d: d };
      lsSet("rh:rpdata", c);
      return d;
    });
  }
  function readmeImages(md, full) {
    var out = [],
      base = "https://raw.githubusercontent.com/" + full + "/HEAD/";
    var re = /!\[[^\]]*\]\(\s*<?([^)\s>]+)|<img[^>]+src=["']([^"']+)["']/gi,
      m;
    while ((m = re.exec(md)) && out.length < 4) {
      var u = m[1] || m[2];
      if (!u) continue;
      if (
        /shields\.io|badge|travis|circleci|codecov|github\.com\/[^\/]+\/[^\/]+\/(actions|workflows)|\.svg(\?|$)|sponsor|buymeacoffee|visitor|star-history|contrib\.rocks|emoji|avatar/i.test(
          u,
        )
      )
        continue;
      if (!/^https?:/.test(u)) u = base + u.replace(/^\.?\//, "");
      if (/github\.com\/.+\/blob\//.test(u))
        u = u
          .replace("github.com", "raw.githubusercontent.com")
          .replace("/blob/", "/");
      if (out.indexOf(u) < 0) out.push(u);
    }
    return out;
  }
  function readmeIntro(md) {
    var t = md
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/```[\s\S]*?```/g, "")
      .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
      .replace(/\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)/g, "")
      .replace(/\[[^\]]*\]\([^)]*\)/g, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\[\]/g, "");
    var paras = t
      .split(/\n\s*\n/)
      .map(function (s) {
        return s
          .replace(/^#+\s*/gm, "")
          .replace(/[*_`>|]/g, "")
          .replace(/\s+/g, " ")
          .trim();
      })
      .filter(function (s) {
        var words = s
          .replace(/[^a-zA-Z\u0600-\u06FF ]/g, " ")
          .trim()
          .split(/\s+/)
          .filter(function (w) {
            return w.length > 2;
          });
        return s.length > 60 && words.length >= 8;
      });
    return paras.slice(0, 2).join("\n\n").slice(0, 700);
  }
  function shell(html) {
    var main = doc.querySelector(".rh-main");
    if (!main) return null;
    var el = doc.getElementById("rh-rp");
    if (!el) {
      el = doc.createElement("div");
      el.id = "rh-rp";
      el.className = "wrap art";
      main.appendChild(el);
    }
    el.setAttribute("data-path", location.pathname);
    el.innerHTML = html;
    return el;
  }
  function crumbs(last) {
    return (
      '<nav class="crumbs"><a href="/">المستودعات</a><span>/</span><span>' +
      esc(last) +
      "</span></nav>"
    );
  }
  function done() {}

  function renderSkill(name) {
    var k = SKILLS().filter(function (s) {
      return s[2] === name;
    })[0];
    if (!k) return false;
    var sec = (window.__rhSecName || {})[k[0]] || "";
    shell(
      crumbs(name) +
        '<h1><span class="own">claude-code-templates /</span> ' +
        esc(name) +
        '</h1><p class="lead">' +
        esc(k[3]) +
        "</p>" +
        '<dl class="facts"><div><dt>النوع</dt><dd>مهارة (Skill)</dd></div><div><dt>المصدر</dt><dd>claude-code-templates</dd></div>' +
        (sec ? "<div><dt>القسم</dt><dd>" + esc(sec) + "</dd></div>" : "") +
        "</dl>" +
        '<div class="start"><h2>إزاي تبدأ</h2><p>أمر التثبيت من كتالوج claude-code-templates:</p><pre class="cmd"><code>npx claude-code-templates@latest --skill=' +
        esc(k[1]) +
        "</code></pre></div>" +
        '<div class="actions"><a class="btn primary" href="' +
        esc(window.__rhSkillRaw + k[1] + "/SKILL.md") +
        '" target="_blank" rel="noopener nofollow">ادخل على المستودع</a><a class="btn" href="/">رجوع للمستودعات</a></div>' +
        '<div class="note">الشرح مترجم من وصف المهارة الأصلي في ملف SKILL.md، من غير أي إضافة من برّه.</div>',
    );
    done();
    return true;
  }

  function renderRepo(slug) {
    var card = lsGet("rh:rpcard", {})[slug] || "";
    if (/^مستودع جديد/.test(card)) card = "";
    shell(
      crumbs(slug) +
        "<h1>" +
        esc(slug) +
        "</h1>" +
        (card ? '<p class="lead">' + esc(card) + "</p>" : "") +
        '<p class="rp-load">بنجيب بيانات المستودع…</p>',
    );
    done();
    resolveRepo(slug)
      .then(function (full) {
        return cacheRepo(full).then(function (d) {
          return [full, d];
        });
      })
      .then(function (x) {
        var full = x[0],
          d = x[1],
          r = d.r,
          el = doc.getElementById("rh-rp");
        if (!el || el.getAttribute("data-path") !== location.pathname) return;
        var imgs = readmeImages(d.md, full),
          intro = readmeIntro(d.md),
          url = r.html_url || "https://github.com/" + full;
        var date = (r.pushed_at || "").slice(0, 10);
        var shots =
          '<figure class="shot"><img src="https://opengraph.githubassets.com/1/' +
          esc(full) +
          '" alt="بطاقة معاينة مستودع ' +
          esc(full) +
          ' على GitHub" width="1200" height="600" onerror="this.parentNode.remove()"><figcaption>بطاقة المعاينة اللي GitHub بيعملها للمستودع.</figcaption></figure>';
        var more = imgs.length
          ? '<div class="shots">' +
            imgs
              .map(function (u) {
                return (
                  '<img src="' +
                  esc(u) +
                  '" alt="صورة من المستودع" loading="lazy" onerror="this.remove()">'
                );
              })
              .join("") +
            "</div>"
          : "";
        el.innerHTML =
          crumbs(r.name || slug) +
          '<h1><span class="own">' +
          esc(r.owner || "") +
          " /</span> " +
          esc(r.name || slug) +
          '</h1><p class="lead" id="rp-lead">' +
          esc(card) +
          "</p>" +
          (lsGet("rh:rpalt", {})[slug]
            ? '<p style="margin:6px 0 0;font-size:13px;color:#b48a4a">' +
              esc(lsGet("rh:rpalt", {})[slug]) +
              "</p>"
            : "") +
          shots +
          more +
          '<dl class="facts"><div><dt>النجوم</dt><dd class="mono">' +
          Number(r.stargazers_count || 0).toLocaleString("en-US") +
          "</dd></div><div><dt>اللغة</dt><dd>" +
          esc(r.language || "—") +
          '</dd></div><div><dt>آخر تحديث</dt><dd class="mono">' +
          esc(date) +
          "</dd></div></dl>" +
          '<div class="start" id="rp-intro-box" style="display:none"><h2>عن المشروع</h2><p class="intro" id="rp-intro"></p></div>' +
          '<div class="actions"><a class="btn primary" href="' +
          esc(url) +
          '" target="_blank" rel="noopener nofollow">ادخل على المستودع</a><a class="btn" href="/">رجوع للمستودعات</a></div>' +
          '<div class="note">الشرح مترجم من وصف المستودع وأول جزء من الـREADME، والصور من نفس المستودع، من غير أي إضافة من برّه. النجوم بتزيد كل يوم.</div>';
        if (!card)
          translate(r.description || "").then(function (ar) {
            var l = doc.getElementById("rp-lead");
            if (l && ar) l.textContent = ar;
          });
        if (intro)
          translate(intro).then(function (ar) {
            var b = doc.getElementById("rp-intro-box"),
              t = doc.getElementById("rp-intro");
            if (b && t && ar) {
              t.textContent = ar;
              b.style.display = "";
            }
          });
      })
      .catch(function (e) {
        var el = doc.getElementById("rh-rp");
        if (!el) return;
        var l = el.querySelector(".rp-load");
        var full = lsGet("rh:slugmap", {})[slug];
        if (l)
          l.textContent =
            e && e.status === 403
              ? "GitHub مقفّل الطلبات مؤقتًا من الشبكة دي، جرّب بعد شوية. ممكن تفتح المستودع مباشرة من الزرار."
              : "مقدرناش نجيب تفاصيل المستودع دلوقتي.";
        if (full) {
          var a = doc.createElement("div");
          a.className = "actions";
          a.innerHTML =
            '<a class="btn primary" href="https://github.com/' +
            esc(full) +
            '" target="_blank" rel="noopener nofollow">ادخل على المستودع</a><a class="btn" href="/">رجوع للمستودعات</a>';
          el.appendChild(a);
        } else {
          var b = doc.createElement("div");
          b.className = "actions";
          b.innerHTML = '<a class="btn" href="/">رجوع للمستودعات</a>';
          el.appendChild(b);
        }
      });
  }

  /* ---------- 3. watcher: take over only when the app shows its 404 ---------- */
  var lastPath = location.pathname;
  function check() {
    var path = location.pathname;
    var mine = doc.getElementById("rh-rp");
    if (mine && mine.getAttribute("data-path") !== path) {
      mine.remove();
    }
    rewrite();
    var m = P.exec(path);
    if (!m) {
      doc.body.classList.remove("rh-rp-hide");
      return;
    }
    var main = doc.querySelector(".rh-main");
    if (!main) return;
    if (doc.getElementById("rh-rp")) {
      doc.body.classList.add("rh-rp-hide");
      return;
    }
    var art = main.querySelector(".wrap.art");
    if (!art) return;
    var h1 = art.querySelector("h1");
    var is404 = h1 && /الصفحة دي مش موجودة/.test(h1.textContent);
    if (!is404) {
      doc.body.classList.remove("rh-rp-hide");
      return;
    }
    doc.body.classList.add("rh-rp-hide");
    var slug = decodeURIComponent(m[1]);
    if (slug.indexOf("skill-") === 0 && renderSkill(slug.slice(6))) return;
    renderRepo(slug);
  }
  var t = null;
  function sched() {
    if (t) return;
    t = setTimeout(function () {
      t = null;
      check();
    }, 0);
  }
  function boot() {
    new MutationObserver(function () {
      if (location.pathname !== lastPath) {
        lastPath = location.pathname;
      }
      sched();
    }).observe(doc.body, { childList: true, subtree: true });
    check();
    setInterval(check, 800);
  }
  if (doc.readyState === "loading")
    doc.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
