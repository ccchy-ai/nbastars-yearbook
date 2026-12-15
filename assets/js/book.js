// 翻页年鉴 · book.js
// 固定版式（单页 520×720）+ CSS 3D 翻页，全部内容由 data.js 实时排版
(function () {
  "use strict";

  var P = (window.NBA_PLAYERS || []).slice();
  var $ = function (s, r) { return (r || document).querySelector(s); };

  var ERAS = [
    {
      key: "80s", cn: "80年代", en: "The Eighties", years: "1980 — 1989",
      tagline: "黑白双雄 · 联盟重生",
      desc: "魔术师的 Showtime 对上伯德的凯尔特人，80 年代靠这一对宿敌把 NBA 从录像带里的深夜节目，变成了黄金时段的全球生意。",
      tags: ["黑白双雄", "Showtime", "坏孩子军团"],
      notes: [
        { k: "1980", t: "新秀魔术师顶替受伤的贾巴尔打中锋，拿下 42 分 15 篮板与总决赛 MVP。" },
        { k: "1984", t: "伯德与魔术师第一次在总决赛相遇，系列赛打到抢七，收视率翻了一倍。" },
        { k: "1985", t: "38 岁的贾巴尔拿下总决赛 MVP，天勾成了那个年代最没法防的一招。" },
        { k: "1988", t: "活塞在东决七场淘汰凯尔特人，坏孩子军团正式接管东部。" }
      ]
    },
    {
      key: "90s", cn: "90年代", en: "The Nineties", years: "1980 — 1999",
      tagline: "乔丹时代 · 铁血禁区",
      desc: "乔丹用两个三连冠把 NBA 推成全球文化现象；同一片禁区里，奥拉朱旺、尤因、奥尼尔们用身体和脚步争夺每一寸土地。",
      tags: ["公牛王朝", "四大中锋", "坏孩子军团"]
    },
    {
      key: "00s", cn: "00年代", en: "The Two Thousands", years: "2000 — 2009",
      tagline: "群雄并起 · 分卫盛世",
      desc: "科比、艾弗森、卡特、麦迪把得分后卫变成最耀眼的角色；邓肯与马刺用二十年如一日的稳定给出另一种答案。这也是本书最长的一章——二十个人，二十种活法。",
      tags: ["四大分卫", "马刺王朝", "跑轰太阳"]
    },
    {
      key: "10s", cn: "10年代", en: "The Twenty Tens", years: "2010 — 2019",
      tagline: "三分革命 · 小球风暴",
      desc: "库里把三分线往外推了两米，勇士用四冠改写战术史。与此同时，一群不靠得分的球员——防守专家、第六人、落选秀——在巨星身边写下了自己的故事。",
      tags: ["勇士王朝", "三分革命", "角色球员"]
    },
    {
      key: "20s", cn: "20年代", en: "The Twenty Twenties", years: "2020 — 2026",
      tagline: "国际接管 · 数据爆炸",
      desc: "约基奇用传球重新定义中锋，东契奇用节奏重新定义控卫，亚历山大用最慢的步子过掉最快的人。联盟的权力，正在从美国本土向全世界转移。",
      tags: ["欧洲中锋", "全能组织", "新王登基"],
      notes: [
        { k: "2020", t: "湖人在奥兰多园区夺冠，詹姆斯拿到第四座总冠军与第四座 FMVP。" },
        { k: "2023", t: "约基奇率掘金拿下队史首冠，中锋第一次以组织者的身份当选 FMVP。" },
        { k: "2025", t: "雷霆夺冠，亚历山大包揽得分王、常规赛 MVP 与总决赛 MVP。" },
        { k: "2025", t: "塔图姆跟腱断裂，凯尔特人的卫冕之路在半决赛被迫按下暂停。" }
      ]
    }
  ];

  var BALL =
    '<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="1.8">' +
    '<circle cx="50" cy="50" r="46"/><path d="M4 50h92M50 4v92"/>' +
    '<path d="M18 12c20 22 20 54 0 76M82 12c-20 22-20 54 0 76"/></svg>';

  var BY_ID = {};
  P.forEach(function (p) { BY_ID[p.id] = p; });

  var ERAS_BY_KEY = {};
  ERAS.forEach(function (e) { ERAS_BY_KEY[e.key] = e; });

  var totalMoves = P.reduce(function (a, p) { return a + p.moves.length; }, 0);
  var totalStory = P.reduce(function (a, p) { return a + (p.story ? p.story.length : 0); }, 0);
  var undrafted = ["bowen", "haslem", "bigben", "lin"];
  var CN_ERA_COUNT = ["零", "一", "二", "三", "四", "五", "六"][ERAS.length] + "时代";

  /* ---------------- 页面模型 ---------------- */
  var items = [];
  function add(t, extra) {
    var o = { t: t };
    if (extra) Object.keys(extra).forEach(function (k) { o[k] = extra[k]; });
    items.push(o);
    return o;
  }

  add("cover", { chap: "封面" });
  add("inside", { chap: "卷首" });
  add("preface", { chap: "序" });
  add("toc", { chap: "目录" });
  add("map", { chap: "时代星图" });
  add("guide", { chap: "阅读指南" });
  add("poster", { chap: "卷首" });

  ERAS.forEach(function (era) {
    var list = P.filter(function (p) { return p.era === era.key; });
    if (!list.length) return;
    add("eraOpen", { era: era, list: list, chap: era.cn });
    add("eraList", { era: era, list: list, chap: era.cn });
    list.forEach(function (p) {
      add("portrait", { p: p, chap: era.cn });
      add("profile", { p: p, chap: era.cn });
    });
  });

  add("index", { part: 1, chap: "索引" });
  add("index", { part: 2, chap: "索引" });
  add("colophon", { chap: "版权" });
  add("back", { chap: "封底" });
  add("blank", { chap: "" });

  items.forEach(function (it, i) { it.no = i + 1; });

  function pageOf(pred) {
    for (var i = 0; i < items.length; i++) if (pred(items[i])) return items[i].no;
    return 0;
  }
  function pagesOfPlayer(p) {
    for (var i = 0; i < items.length; i++) {
      if (items[i].t === "portrait" && items[i].p === p) return items[i].no;
    }
    return 0;
  }

  /* ---------------- 片段 ---------------- */
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function runhead(left, right) {
    return '<div class="runhead"><span class="rh-l"><i class="rh-ball"></i>' + esc(left) +
      '</span><span>' + esc(right || "") + "</span></div>";
  }
  function folio(no, side) {
    return '<div class="folio' + (side === "left" ? " left" : "") + '">' + no + "</div>";
  }
  function photo(p) {
    return '<img class="pp-photo' + (p.photo ? " is-photo" : "") + '" src="' + p.img +
      '" alt="' + esc(p.cn) + '" decoding="async" onerror="this.style.display=\'none\'">';
  }

  /* ---------------- 各类页面 ---------------- */
  function pgCover(it) {
    return {
      cls: "p-cover",
      html:
        '<div class="cover-frame"></div>' +
        '<div class="cover-sheen"></div>' +
        '<div class="cover-ball">' + BALL + "</div>" +
        '<div class="cover-inner">' +
          '<div class="cover-top"><span>Career Archive · <b>Vol. 01</b></span><span>NBA Collection</span></div>' +
          '<div class="cover-title">' +
            '<div class="cn">NBA 生涯年鉴</div>' +
            '<div class="big">' + P.length + "</div>" +
            '<div class="sub">位球员的<em>一页</em></div>' +
          "</div>" +
          '<div class="cover-rule"></div>' +
          '<div class="cover-meta">' +
            "<div><b>" + ERAS.length + "</b>个时代</div>" +
            "<div><b>" + totalMoves + "</b>个招牌动作</div>" +
            "<div><b>" + totalStory + "</b>段生平</div>" +
          "</div>" +
          '<div class="cover-open"><span>翻开年鉴</span><span class="arrow"></span></div>' +
          '<div class="cover-seal"><b>2026</b>EDITION<br>EST. 1980</div>' +
        "</div>"
    };
  }

  function pgInside(it) {
    return {
      cls: "p-dark",
      html:
        '<div class="page">' +
          '<div class="inside-quote">' +
            '<div class="q-mark">“</div>' +
            "<p>不是每个人都能成为乔丹。<br>但每个人的生涯，<br>都值得被认真翻过一遍。</p>" +
            '<div class="by">— 编者的话 · 2026</div>' +
          "</div>" +
          '<div class="inside-foot"><span>NBA CAREER ARCHIVE</span><span>' + P.length + " PLAYERS · " + ERAS.length + " ERAS</span></div>" +
          folio(it.no, "left") +
        "</div>"
    };
  }

  function pgPreface(it) {
    return {
      cls: "page preface",
      html:
        runhead("Preface", "卷首") +
        "<h1>序</h1>" +
        '<div class="rule-gold"></div>' +
        '<div class="lede">' +
          '<p class="dropcap">这本书里没有主角和配角之分。乔丹有六枚戒指，霍里有七枚；科尔球员时代投进过总决赛的制胜球，后来当了九年主教练；哈斯勒姆生涯场均不到八分，却被整座城市叫作队魂。</p>' +
          "<p>我们把 " + P.length + " 位球员放进同一本册子里：五个时代，一人两页——左边是他的样子，右边是他怎么走到这里。你可以从第一页顺序读下去，也可以随手翻到某一页，看看一个陌生名字背后到底发生过什么。</p>" +
          "<p>资料来自公开信息，叙述尽量克制。它不负责下结论，只负责把这些人的高光与曲折摆在一起，让你自己看见：篮球史从来不是几个天才的传记，而是一大群人的合订本。</p>" +
        "</div>" +
        '<div class="sign">—— <b>NBA 集锦</b> · 2026 年秋</div>' +
        folio(it.no)
    };
  }

  function pgToc(it) {
    var rows = ERAS.map(function (era) {
      var list = P.filter(function (p) { return p.era === era.key; });
      if (!list.length) return "";
      var no = pageOf(function (x) { return x.t === "eraOpen" && x.era.key === era.key; });
      return '<div class="toc-row" data-page="' + no + '">' +
        '<span class="toc-age">' + era.key + "</span>" +
        '<span class="toc-name">' + era.cn + " · " + era.tagline + "</span>" +
        '<span class="toc-dots"></span>' +
        '<span class="toc-pg">' + String(no).padStart(2, "0") + "</span>" +
      "</div>";
    }).join("");

    var misc = [
      { n: "序　言", p: pageOf(function (x) { return x.t === "preface"; }) },
      { n: "时代星图", p: pageOf(function (x) { return x.t === "map"; }) },
      { n: "阅读指南", p: pageOf(function (x) { return x.t === "guide"; }) },
      { n: "人名索引", p: pageOf(function (x) { return x.t === "index"; }) },
      { n: "版权页", p: pageOf(function (x) { return x.t === "colophon"; }) }
    ].map(function (m) {
      return '<div class="toc-row" data-page="' + m.p + '">' +
        '<span class="toc-name">' + m.n + "</span>" +
        '<span class="toc-dots"></span>' +
        '<span class="toc-pg">' + String(m.p).padStart(2, "0") + "</span></div>";
    }).join("");

    return {
      cls: "page",
      html:
        runhead("Contents", "目录") +
        '<div class="toc-list">' +
          '<div class="toc-grp"><div class="toc-grp-title">五个时代 · 四十八个人</div>' + rows + "</div>" +
          '<div class="toc-grp"><div class="toc-grp-title">卷首与附录</div>' + misc + "</div>" +
        "</div>" +
        folio(it.no, "left")
    };
  }

  function pgMap(it) {
    var max = Math.max.apply(null, ERAS.map(function (e) {
      return P.filter(function (p) { return p.era === e.key; }).length;
    }));
    var bars = ERAS.map(function (era) {
      var list = P.filter(function (p) { return p.era === era.key; });
      var w = Math.max(6, Math.round((list.length / max) * 100));
      var names = list.slice(0, 4).map(function (p) { return p.cn; }).join(" · ");
      return '<div class="era-bar">' +
        '<div class="eb-name">' + era.cn + "<small>" + era.en + "</small></div>" +
        '<div class="eb-track"><div class="eb-fill" style="width:' + w + '%"></div></div>' +
        '<div class="eb-count">' + list.length + "</div>" +
        '<div class="eb-names">' + names + (list.length > 4 ? " 等" : "") + "</div>" +
      "</div>";
    }).join("");

    return {
      cls: "page",
      html:
        runhead("The Eras", "时代星图") +
        '<div class="map-head"><h1>五个时代，<br>' + P.length + " 个人</h1>" +
          "<p>按生涯高峰把球员分进五个时代。横条长度＝该时代收录人数，" + ERAS.length + " 段历史拼成一条不断裂的线。</p>" +
        "</div>" +
        '<div class="era-bars">' + bars + "</div>" +
        '<div class="timeline-strip">' +
          '<div class="tl-line">' +
            '<span style="left:0%"></span><span style="left:25%"></span><span style="left:50%"></span>' +
            '<span style="left:75%"></span><span style="left:calc(100% - 11px)"></span>' +
          "</div>" +
          '<div class="tl-years"><span>1980</span><span>1990</span><span>2000</span><span>2010</span><span>2026</span></div>' +
        "</div>" +
        folio(it.no)
    };
  }

  function pgGuide(it) {
    var cards = [
      { i: "📖", t: "三种翻页方式", d: "点右页角、按住纸页拖动、或按 ← → 方向键，都可以翻页。" },
      { i: "🧭", t: "跳着读", d: "点底部「目录」可直接跳到任意一章，也可以在索引里按名字找人。" },
      { i: "🖼️", t: "一人两页", d: "左页是肖像与荣誉，右页是生平五段、招牌动作与生涯里程碑。" },
      { i: "▶️", t: "看真集锦", d: "每页右下角「完整生涯」进入详情页，那里有可离线播放的自托管集锦。" }
    ].map(function (c) {
      return '<div class="guide-card"><div class="gi">' + c.i + '</div><div class="gt">' + c.t +
        '</div><div class="gd">' + c.d + "</div></div>";
    }).join("");

    return {
      cls: "page",
      html:
        runhead("How to read", "阅读指南") +
        "<h1 style=\"font-family:var(--serif);font-size:30px;letter-spacing:1px;\">怎么读这本书</h1>" +
        '<p style="font-size:11.5px;color:var(--ink-2);margin-top:6px;line-height:1.8;">它既是一本可以顺序读完的册子，也是一台可以随手翻的机器。</p>' +
        '<div class="guide-grid">' + cards + "</div>" +
        '<div class="big-stats">' +
          "<div class=\"big-stat\"><b>" + P.length + "</b><span>位球员</span></div>" +
          "<div class=\"big-stat\"><b>" + totalMoves + "</b><span>个招牌动作</span></div>" +
          "<div class=\"big-stat\"><b>" + totalStory + "</b><span>段生平</span></div>" +
        "</div>" +
        '<p style="margin-top:auto;font-size:9.5px;color:var(--ink-3);line-height:1.9;">提示：翻页时纸页上会有一层随角度变化的光影，底部可以关掉翻页声。</p>' +
        folio(it.no, "left")
    };
  }

  function pgPoster(it) {
    return {
      cls: "page",
      html:
        '<div class="poster">' +
          '<div class="p-ball">' + BALL + "</div>" +
          '<div class="p-kicker">Draft Night</div>' +
          "<blockquote>伟大的故事，<br>往往从一次落选开始。</blockquote>" +
          '<div class="p-sub">本书 ' + P.length + " 人里有 " + undrafted.length +
            " 位落选秀——鲍文、哈斯勒姆、本·华莱士、林书豪。<br>他们后来一共戴上了 8 枚总冠军戒指。</div>" +
        "</div>" +
        folio(it.no)
    };
  }

  function pgEraOpen(it) {
    var era = it.era;
    var idx = ERAS.indexOf(era) + 1;
    return {
      cls: "page era-open",
      html:
        '<div class="eo-bg"></div>' +
        '<div class="eo-num">0' + idx + "</div>" +
        '<div class="eo-kicker kicker">Chapter 0' + idx + " · " + esc(era.en) + "</div>" +
        "<h1>" + era.cn + "</h1>" +
        '<div class="eo-en">' + era.years + "</div>" +
        '<div class="eo-desc">' + era.desc + "</div>" +
        '<div class="eo-tags">' + era.tags.map(function (t) { return '<span class="eo-tag">' + t + "</span>"; }).join("") + "</div>" +
        '<div class="eo-stats">' +
          "<div><b>" + it.list.length + "</b><span>位球员</span></div>" +
          "<div><b>" + it.list.reduce(function (a, p) { return a + p.moves.length; }, 0) + "</b><span>个招牌动作</span></div>" +
          "<div><b>" + String(pageOf(function (x) { return x.t === "eraOpen" && x.era.key === era.key; })).padStart(2, "0") + "</b><span>起始页码</span></div>" +
        "</div>" +
        folio(it.no, "left")
    };
  }

  function pgEraList(it) {
    var era = it.era;
    var rows = it.list.map(function (p) {
      var no = pagesOfPlayer(p);
      return '<div class="roster-item" data-page="' + no + '">' +
        '<span class="ri-num">' + p.num + "</span>" +
        '<span class="ri-name">' + p.cn + "</span>" +
        '<span class="ri-team">P.' + no + "</span>" +
      "</div>";
    }).join("");
    var sparse = it.list.length <= 8 && era.notes;
    var notes = sparse ? '<div class="era-notes"><div class="en-t">本章看点 · Era Notes</div>' +
      era.notes.map(function (n) {
        return '<div class="en-row"><span class="en-k">' + n.k + "</span><span class=\"en-d\">" + n.t + "</span></div>";
      }).join("") + "</div>" : "";
    return {
      cls: "page",
      html:
        runhead(era.en, era.years) +
        '<div class="roster-head"><h2>' + era.cn + " · 名录</h2><span>" + it.list.length + " PLAYERS</span></div>" +
        '<div class="roster-grid' + (sparse ? " sparse" : "") + '">' + rows + "</div>" +
        notes +
        '<div class="roster-note">按数据收录顺序排列。点击任意名字，直接翻到他的那一页。</div>' +
        folio(it.no)
    };
  }

  function pgPortrait(it) {
    var p = it.p;
    var honors = (p.honors || []).slice(0, 3).map(function (h) {
      return '<span class="pp-honor">' + h + "</span>";
    }).join("");
    return {
      cls: "p-portrait",
      style: "--c:" + p.color,
      html:
        '<div class="pp-num">' + p.num + "</div>" +
        photo(p) +
        '<div class="pp-top"><span>' + esc(ERAS_BY_KEY[p.era] ? ERAS_BY_KEY[p.era].en : p.eraCn) + "</span><span>NO. <b>" + p.num + "</b></span></div>" +
        (p.clip ? '<div class="pp-badge">▶ 集锦已收录</div>' : "") +
        '<div class="pp-foot">' +
          '<div class="pp-name" style="font-size:' + (p.cn.length > 9 ? 28 : p.cn.length > 7 ? 33 : 40) + 'px">' + p.cn + "</div>" +
          '<div class="pp-en">' + esc(p.name) + "</div>" +
          '<div class="pp-nick">' + esc(p.nick) + "</div>" +
          '<div class="pp-honors">' + honors + "</div>" +
        "</div>" +
        '<div class="pp-team"><b>' + esc(p.teamCn) + "</b>" + esc(p.posCn) + " · " + p.pos + "</div>" +
        '<div class="folio" style="left:30px;color:rgba(255,255,255,.55)">' + it.no + "</div>"
    };
  }

  function pgProfile(it) {
    var p = it.p;
    var story = (p.story || []).map(function (s) {
      return '<div class="pf-item"><div class="pf-i-t">' + s.t + '</div><div class="pf-i-d">' + s.d + "</div></div>";
    }).join("");
    var moves = (p.moves || []).map(function (m) {
      return '<div class="pf-move"><span class="mi">' + m.i + '</span><span class="mt">' + m.t +
        '</span><span class="md">' + m.d + "</span></div>";
    }).join("");
    var tl = (p.timeline || []).slice(0, 3).map(function (t) {
      return "<i><b>" + t.yr + "</b>" + t.ev + "</i>";
    }).join("");
    return {
      cls: "page p-profile",
      html:
        runhead(p.cn, "档案") +
        '<div class="pf-head"><span class="pf-t">' + p.cn + '</span><span class="pf-e">' + esc(p.name) + "</span></div>" +
        '<div class="pf-bio">' + p.bio + "</div>" +
        '<div class="pf-story">' + story + "</div>" +
        '<div class="pf-sec"><div class="pf-sec-t">Signature Moves · 招牌动作</div>' + moves + "</div>" +
        '<div class="pf-foot">' +
          '<div class="pf-tl">' + tl + "</div>" +
          '<div class="pf-acts">' +
            '<div class="pf-social" data-social="' + p.id + '"></div>' +
            '<a class="pf-link" href="player.html?id=' + p.id + '">完整生涯 →</a>' +
          "</div>" +
        "</div>" +
        folio(it.no)
    };
  }

  function pgIndex(it) {
    var sorted = P.slice().sort(function (a, b) {
      return a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1;
    });
    var half = Math.ceil(sorted.length / 2);
    var list = it.part === 1 ? sorted.slice(0, half) : sorted.slice(half);
    var rows = list.map(function (p) {
      return '<div class="idx-row" data-page="' + pagesOfPlayer(p) + '">' +
        '<span class="idx-n">' + p.cn + '</span><span class="idx-e">' + esc(p.name) + "</span>" +
        '<span class="idx-p">' + pagesOfPlayer(p) + "</span></div>";
    }).join("");
    return {
      cls: "page",
      html:
        runhead("Index", "人名索引") +
        '<div class="roster-head"><h2>人名索引</h2><span>' + (it.part === 1 ? "A — M" : "N — Z") + "</span></div>" +
        '<div class="index-cols" style="margin-top:10px;">' + rows + "</div>" +
        folio(it.no, it.part === 1 ? "left" : "")
    };
  }

  function pgColophon(it) {
    return {
      cls: "page p-colophon",
      html:
        runhead("Colophon", "版权") +
        "<h2>关于这本书</h2>" +
        '<div class="rule-gold"></div>' +
        "<p>这是一个纯前端项目：书页由 JavaScript 依据球员数据实时排版，翻页由 CSS 3D 变换完成，不依赖任何框架与后端。</p>" +
        "<p>全书 " + P.length + " 位球员的图片与集锦均转载自公开渠道并自托管于本站，仅供学习交流；资料为公开篮球常识整理，非官方数据。若有疏漏，欢迎指正。</p>" +
        '<div class="credit">数据整理 · 版式 · 代码：NBA 集锦<br>2026 年 10 月 · 共 ' + items.length + " 页<br>全部集锦可离线播放</div>" +
        folio(it.no, "left")
    };
  }

  function pgBack(it) {
    return {
      cls: "p-back",
      html:
        '<div class="b-ball">' + BALL + "</div>" +
        '<div class="b-t">' + P.length + " · " + CN_ERA_COUNT + "</div>" +
        '<div class="b-s">THANKS FOR READING</div>' +
        '<div class="b-q">合上书之前，<br>不妨再从第一页翻一遍。</div>' +
        '<div class="b-foot">NBA CAREER ARCHIVE · 2026</div>'
    };
  }

  function pgBlank() { return { cls: "", html: "" }; }

  var BUILDERS = {
    cover: pgCover, inside: pgInside, preface: pgPreface, toc: pgToc,
    map: pgMap, guide: pgGuide, poster: pgPoster,
    eraOpen: pgEraOpen, eraList: pgEraList,
    portrait: pgPortrait, profile: pgProfile,
    index: pgIndex, colophon: pgColophon, back: pgBack, blank: pgBlank
  };

  function renderFace(it) {
    if (!it) return '<div class="pg"></div>';
    var built = BUILDERS[it.t](it);
    return '<div class="pg ' + built.cls + '" data-no="' + it.no + '"' +
      (built.style ? ' style="' + built.style + '"' : "") + ">" + built.html + "</div>";
  }

  /* ---------------- 渲染 ---------------- */
  var bookArea = $("#bookArea");
  var sheetsEl = $("#sheets");
  var sheets = [];
  var built = [];       // 纸张内容是否已渲染（手机上按需渲染，避免 130 页一次性压垮 WebView）
  var mode = "spread";
  var cur = 0;          // spread: 已翻过的纸页数；single: 当前页下标
  var animating = false;
  var soundOn = true;

  // 窄屏或矮屏（手机竖屏 / 横屏）都走单页模式
  function isSingle() {
    return window.innerWidth < 760 || window.innerHeight < 560;
  }

  // 只给真正要看的几页渲染内容：手机上一个 WebView 里同时挂 130 页 3D DOM，
  // iOS 会因合成层/内存超限直接杀掉页面（表现为白屏反复重载）
  function ensureSheet(i) {
    if (i < 0 || i >= sheets.length || built[i]) return;
    var s = sheets[i];
    var front = s.querySelector(".face.front");
    var back = s.querySelector(".face.back");
    if (front) front.innerHTML = mode === "single" ? renderFace(items[i]) : renderFace(items[i * 2]);
    if (back && mode !== "single") back.innerHTML = renderFace(items[i * 2 + 1]);
    built[i] = true;
    if (window.PlayerSocial && window.PlayerSocial.mountBar) {
      var hosts = s.querySelectorAll("[data-social]");
      for (var k = 0; k < hosts.length; k++) {
        var pl = BY_ID[hosts[k].getAttribute("data-social")];
        if (pl) window.PlayerSocial.mountBar(hosts[k], pl);
      }
    }
  }

  function releaseSheet(i) {
    if (i < 0 || i >= sheets.length || !built[i]) return;
    var faces = sheets[i].querySelectorAll(".face");
    for (var k = 0; k < faces.length; k++) faces[k].innerHTML = '<div class="pg"></div>';
    built[i] = false;
  }

  // 当前页前后各 2 页保留内容，其余释放掉
  function syncWindow() {
    var lo = cur - 2, hi = cur + 2;
    for (var i = lo; i <= hi; i++) ensureSheet(i);
    for (var j = 0; j < sheets.length; j++) {
      if (j < cur - 3 || j > cur + 3) releaseSheet(j);
    }
  }

  // 只有当前页与左右相邻的纸张参与 3D 合成，其余 display:none 不建图层
  function setWindow(c) {
    for (var i = 0; i < sheets.length; i++) {
      var s = sheets[i];
      var show = i >= c - 1 && i <= c + 1;
      if (show && s.style.display === "none") {
        // 之前被隐藏的纸张重新露面时，先把朝向摆正，避免带着上次的角度闪一下
        s.style.transition = "none";
        s.style.transform = i < c ? "rotateY(-180deg)" : "rotateY(0deg)";
      }
      s.style.display = show ? "" : "none";
    }
  }

  function buildSheets() {
    var single = isSingle();
    var modeChanged = single !== (mode === "single");
    if (modeChanged) {
      var pageIdx = mode === "spread" ? cur * 2 : cur;
      mode = single ? "single" : "spread";
      cur = single ? pageIdx : Math.floor(pageIdx / 2);
    }
    var n = single ? items.length : Math.ceil(items.length / 2);
    sheetsEl.innerHTML = "";
    sheets = [];
    built = [];
    var frag = document.createDocumentFragment();
    for (var i = 0; i < n; i++) {
      var s = document.createElement("div");
      s.className = "sheet";
      s.innerHTML = '<div class="face front"><div class="pg"></div></div><div class="face back"><div class="pg"></div></div>';
      frag.appendChild(s);
      sheets.push(s);
    }
    sheetsEl.appendChild(frag);
    bookArea.classList.toggle("single", single);
    layout();
    applyState();
    buildTocPanel();
    if (modeChanged || !hintSynced) { syncHint(); hintSynced = true; }
  }

  var hintSynced = false;
  function syncHint() {
    var h = document.getElementById("hint");
    if (!h) return;
    h.innerHTML = mode === "single"
      ? '<span class="hint-hand">☜</span> 轻点右半边翻页 · 左半边回退'
      : '<span class="hint-hand">☜</span> 点击右侧页角 / 拖动 / 方向键 翻页';
  }

  function applyState() {
    var N = sheets.length;
    setWindow(cur);
    sheets.forEach(function (s, i) {
      if (i < cur - 1 || i > cur + 1) return;
      s.style.transition = "none";
      s.style.transform = i < cur ? "rotateY(-180deg)" : "rotateY(0deg)";
      s.style.zIndex = i < cur ? 100 + i : 100 + N + (N - i);
      s.querySelectorAll(".face").forEach(function (f) { f.style.setProperty("--shade", 0); });
    });
    syncWindow();
    bookArea.classList.toggle("closed", cur === 0);
    bookArea.classList.toggle("end", cur >= sheets.length - 1);
    updateHUD();
  }

  function layout() {
    var vw = window.innerWidth;
    // 手机浏览器地址栏收放时 innerHeight 会变，优先用 visualViewport 的真实可视高度
    var vh = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
    var single = mode === "single";
    var w = single ? 520 : 1040;
    var h = 720;
    var availW = vw - (single ? 28 : 64);
    var availH = vh - (single ? 168 : 150);
    var s = Math.min(availW / w, availH / h, 1.45);
    if (single) s = Math.min(availW / w, (vh - 150) / h);
    s = Math.max(0.2, s);
    document.documentElement.style.setProperty("--s", s.toFixed(4));
    if (location.search.indexOf("debug") > -1) {
      document.title = "DBG " + vw + "x" + Math.round(vh) + " s=" + s.toFixed(3) + " single=" + single;
    }
    bookArea.style.width = single ? "520px" : "1040px";
  }

  /* ---------------- 翻页引擎 ---------------- */
  function sound() {
    if (!soundOn) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      window.__actx = window.__actx || new AC();
      var ctx = window.__actx;
      if (ctx.state === "suspended") ctx.resume();
      var dur = 0.42, sr = ctx.sampleRate;
      var buf = ctx.createBuffer(1, Math.floor(sr * dur), sr);
      var d = buf.getChannelData(0);
      for (var i = 0; i < d.length; i++) {
        var t = i / d.length;
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2.6);
      }
      var src = ctx.createBufferSource();
      src.buffer = buf;
      var bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(900, ctx.currentTime);
      bp.frequency.exponentialRampToValueAtTime(2600, ctx.currentTime + 0.22);
      bp.Q.value = 0.7;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.16, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      src.connect(bp); bp.connect(g); g.connect(ctx.destination);
      src.start();
    } catch (e) { /* 忽略音频错误 */ }
  }

  function shadeSweep(sheet, forward) {
    var faces = sheet.querySelectorAll(".face");
    var t0 = performance.now(), dur = 900;
    function step(t) {
      var p = Math.min(1, (t - t0) / dur);
      var v = Math.sin(p * Math.PI) * 0.5;
      faces.forEach(function (f) { f.style.setProperty("--shade", v.toFixed(3)); });
      if (p < 1) requestAnimationFrame(step);
      else faces.forEach(function (f) { f.style.setProperty("--shade", 0); });
    }
    requestAnimationFrame(step);
  }

  function flip(dir) {
    if (animating) return;
    var N = sheets.length;
    if (dir > 0 && cur >= N) return;
    if (dir < 0 && cur <= 0) return;
    animating = true;
    sound();
    if (dir > 0) {
      var s = sheets[cur];
      cur++;
      ensureSheet(cur);
      ensureSheet(cur + 1);
      setWindow(cur);
      s.style.transition = "transform .92s cubic-bezier(.24,.72,.14,1)";
      s.style.zIndex = 9000;
      s.style.transform = "rotateY(-180deg)";
      shadeSweep(s, true);
      setTimeout(function () { settle(); }, 930);
    } else {
      cur--;
      ensureSheet(cur - 1);
      ensureSheet(cur);
      setWindow(cur);
      var b = sheets[cur];
      b.style.transition = "transform .92s cubic-bezier(.24,.72,.14,1)";
      b.style.zIndex = 9000;
      b.style.transform = "rotateY(0deg)";
      shadeSweep(b, false);
      setTimeout(function () { settle(); }, 930);
    }
    updateHUD(true);
  }

  function settle() {
    animating = false;
    applyState();
  }

  function jump(target) {
    if (animating) return;
    var N = sheets.length;
    target = Math.max(0, Math.min(N, target));
    if (target === cur) return;
    sound();
    cur = target;
    applyState();
  }

  function goToPage(no) {
    if (!no) return;
    jump(mode === "single" ? no - 1 : Math.floor(no / 2));
  }

  /* ---------------- 拖拽 ---------------- */
  var drag = null;
  var book = $("#book");

  book.addEventListener("pointerdown", function (e) {
    if (animating || e.button > 0) return;
    if (e.target.closest && e.target.closest("[data-page], a, [data-nof], button, input, textarea")) return;
    var rect = bookArea.getBoundingClientRect();
    var cx = rect.left + rect.width / 2;
    var dir = e.clientX > cx ? 1 : -1;
    var N = sheets.length;
    if (dir > 0 && cur >= N) return;
    if (dir < 0 && cur <= 0) return;
    if (mode === "single" && dir < 0) {
      // 单页模式：左半边轻点回退。不做 3D 拖拽，避免翻出一张空白背面
      drag = { dir: -1, idx: -1, sheet: null, x0: e.clientX, y0: e.clientY, w: rect.width, p: 0, moved: false, tapOnly: true };
      hideHint();
      return;
    }
    var idx = dir > 0 ? cur : cur - 1;
    var sheet = sheets[idx];
    if (!sheet) return;
    var pageW = rect.width / (mode === "single" ? 1 : 2);
    drag = { dir: dir, idx: idx, sheet: sheet, x0: e.clientX, y0: e.clientY, w: pageW, p: 0, moved: false };
    sheet.style.transition = "none";
    sheet.style.zIndex = 9000;
    if (book.setPointerCapture) { try { book.setPointerCapture(e.pointerId); } catch (err) {} }
    hideHint();
  });

  book.addEventListener("pointermove", function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x0;
    if (Math.abs(dx) > 6) drag.moved = true;
    if (drag.tapOnly) return;
    var p = drag.dir > 0 ? -dx / drag.w : dx / drag.w;
    p = Math.max(0, Math.min(1, p));
    drag.p = p;
    var deg = drag.dir > 0 ? -180 * p : -180 + 180 * p;
    drag.sheet.style.transform = "rotateY(" + deg + "deg)";
    var v = Math.sin(p * Math.PI) * 0.5;
    drag.sheet.querySelectorAll(".face").forEach(function (f) { f.style.setProperty("--shade", v.toFixed(3)); });
  });

  function endDrag(e) {
    if (!drag) return;
    var d = drag;
    drag = null;
    if (d.tapOnly) {
      if (!d.moved) jump(cur - 1);
      return;
    }
    if (!d.moved) {
      applyState();
      flip(d.dir);
      return;
    }
    var complete = d.p > 0.32;
    var to = d.dir > 0 ? (complete ? -180 : 0) : (complete ? 0 : -180);
    d.sheet.style.transition = "transform .5s cubic-bezier(.3,.7,.2,1)";
    d.sheet.style.transform = "rotateY(" + to + "deg)";
    animating = true;
    if (complete) { cur += d.dir; sound(); }
    setTimeout(settle, 520);
  }
  book.addEventListener("pointerup", endDrag);
  book.addEventListener("pointercancel", endDrag);

  /* ---------------- 键盘 ---------------- */
  document.addEventListener("keydown", function (e) {
    if (window.PlayerSocial && window.PlayerSocial.isOpen()) return;
    var tag = e.target && e.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || (e.target && e.target.isContentEditable)) return;
    if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
      e.preventDefault(); flip(1);
    } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
      e.preventDefault(); flip(-1);
    } else if (e.key === "Home") {
      jump(0);
    } else if (e.key === "End") {
      jump(items.length);
    } else if (e.key === "r" || e.key === "R") {
      randomPage();
    } else if (e.key === "Escape") {
      closeToc();
    }
  });

  /* ---------------- HUD ---------------- */
  var hudFill = $("#hudFill"), pageLabel = $("#pageLabel"), chapLabel = $("#chapLabel");
  var prevBtn = $("#prevBtn"), nextBtn = $("#nextBtn");

  function updateHUD(pending) {
    var N = sheets.length;
    var pct = N ? (cur / N) * 100 : 0;
    hudFill.style.width = pct + "%";
    var leftNo = mode === "single" ? cur + 1 : Math.max(1, cur * 2);
    var rightNo = mode === "single" ? cur + 1 : Math.min(items.length, cur * 2 + 1);
    pageLabel.textContent = cur === 0 ? "封面" : "P." + leftNo + (mode === "single" ? "" : "–" + rightNo);
    var it = items[mode === "single" ? Math.min(cur, items.length - 1) : Math.min(cur * 2, items.length - 1)] || items[0];
    chapLabel.textContent = it.chap || "卷首";
    prevBtn.disabled = cur <= 0;
    nextBtn.disabled = cur >= N;
  }

  prevBtn.addEventListener("click", function () { flip(-1); });
  nextBtn.addEventListener("click", function () { flip(1); });
  $("#fullBtn").addEventListener("click", function () {
    if (!document.fullscreenElement) {
      (document.documentElement.requestFullscreen || function () {}).call(document.documentElement);
    } else {
      document.exitFullscreen();
    }
  });
  var soundBtn = $("#soundBtn");
  soundBtn.addEventListener("click", function () {
    soundOn = !soundOn;
    soundBtn.classList.toggle("off", !soundOn);
    soundBtn.textContent = soundOn ? "🔊 翻页声" : "🔇 静音";
    soundBtn.setAttribute("aria-pressed", soundOn);
    if (soundOn) sound();
  });

  /* ---------------- 目录浮层 ---------------- */
  var tocSheet = $("#tocSheet"), tocBody = $("#tocBody");
  function buildTocPanel() {
    tocBody.innerHTML = ERAS.map(function (era) {
      var list = P.filter(function (p) { return p.era === era.key; });
      if (!list.length) return "";
      var links = list.map(function (p) {
        return '<a href="javascript:void(0)" data-page="' + pagesOfPlayer(p) + '">' + p.cn + "</a>";
      }).join("");
      return '<div class="toc-era"><h3>' + era.cn + "<span>" + list.length + " 人</span></h3>" + links + "</div>";
    }).join("");
  }
  function openToc() { tocSheet.hidden = false; }
  function closeToc() { tocSheet.hidden = true; }
  function randomPage() {
    var pool = items.filter(function (it) { return it.t === "portrait"; });
    if (!pool.length) return;
    var it = pool[Math.floor(Math.random() * pool.length)];
    goToPage(it.no);
  }
  $("#randBtn").addEventListener("click", randomPage);
  $("#tocBtn").addEventListener("click", openToc);
  $("#tocClose").addEventListener("click", closeToc);
  tocSheet.addEventListener("click", function (e) { if (e.target === tocSheet) closeToc(); });

  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("[data-page]") : null;
    if (!t) return;
    if (t.closest(".toc-sheet")) closeToc();
    goToPage(parseInt(t.dataset.page, 10));
  });

  /* ---------------- 杂项 ---------------- */
  var hint = $("#hint");
  var hintTimer = setTimeout(hideHint, 7000);
  function hideHint() { hint.classList.add("hide"); clearTimeout(hintTimer); }

  var dust = $("#dust");
  var frag = document.createDocumentFragment();
  for (var i = 0; i < 26; i++) {
    var d = document.createElement("i");
    d.style.setProperty("--x", (Math.random() * 100).toFixed(1) + "%");
    d.style.setProperty("--y", (40 + Math.random() * 60).toFixed(1) + "%");
    d.style.setProperty("--d", (1 + Math.random() * 2.4).toFixed(1) + "px");
    d.style.setProperty("--t", (11 + Math.random() * 12).toFixed(1) + "s");
    d.style.setProperty("--dl", (-Math.random() * 14).toFixed(1) + "s");
    d.style.setProperty("--dx", (Math.random() * 70 - 35).toFixed(0) + "px");
    frag.appendChild(d);
  }
  dust.appendChild(frag);

  /* ---------------- 启动 ---------------- */
  buildSheets();
  updateHUD();
  hideBoot();

  // 首屏装订遮罩：书搭好后淡出；出错时把错误写在遮罩上，方便判断
  function hideBoot() {
    var b = document.getElementById("bkBoot");
    if (!b) return;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        b.classList.add("off");
        setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 620);
      });
    });
  }

  window.addEventListener("error", function (e) {
    var b = document.getElementById("bkBoot");
    if (!b) return;
    var em = b.querySelector("em");
    if (em) em.textContent = "加载出错：" + (e.message || "未知错误，请刷新重试");
  });

  // 支持 #p=页码 直达（方便分享某一页）
  (function () {
    var m = /p=(\d+)/.exec(location.hash || "");
    if (m) {
      var no = Math.max(1, Math.min(items.length, parseInt(m[1], 10)));
      setTimeout(function () { goToPage(no); }, 60);
    }
  })();

  // 只在「单页 / 双页」模式真的变化时才重建纸张；单纯缩放（手机地址栏收放、
  // 横竖屏切换）只重算缩放，避免整本书重排导致的卡顿和闪白
  var rt, rt2;
  function onViewportChange() {
    clearTimeout(rt);
    rt = setTimeout(function () {
      if (isSingle() !== (mode === "single")) buildSheets();
      else layout();
    }, 150);
  }
  window.addEventListener("resize", onViewportChange);
  window.addEventListener("orientationchange", onViewportChange);
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", function () {
      clearTimeout(rt2);
      rt2 = setTimeout(layout, 120);
    });
  }

})();
