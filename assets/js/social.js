/* ============================================================
   球迷看台 · social.js
   点赞 + 评论：纯前端实现，localStorage 持久化，零依赖
   暴露：window.PlayerSocial
     .mountBar(el, player)      紧凑条（年鉴页脚用）
     .mount(el, player)         完整模块（详情页用）
     .openDrawer(player)        浮层（年鉴里点「评论」时弹）
     .isOpen()                  浮层是否打开（年鉴用来屏蔽翻页键）
   ============================================================ */
(function (global) {
  "use strict";

  var K_DATA = "nba_social_v1";
  var K_UID = "nba_social_uid_v1";
  var ANON = "匿名球迷";
  var MAX_LEN = 240;
  var MAX_CMTS = 200;

  var watchers = [];
  var drawer = null, drawerHost = null, sheetTitle = null;
  var isOpen = false;

  /* ---------------- 基础工具 ---------------- */
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function uid() {
    var u = "";
    try { u = localStorage.getItem(K_UID) || ""; } catch (e) {}
    if (!u) {
      u = "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      try { localStorage.setItem(K_UID, u); } catch (e) {}
    }
    return u;
  }

  function load() {
    var d = null;
    try { d = JSON.parse(localStorage.getItem(K_DATA) || "null"); } catch (e) { d = null; }
    if (!d || typeof d !== "object" || !d.players || typeof d.players !== "object") {
      d = { v: 1, players: {} };
    }
    return d;
  }

  function save(d) {
    try { localStorage.setItem(K_DATA, JSON.stringify(d)); } catch (e) {}
  }

  function blank() { return { likes: [], comments: [] }; }

  function rec(id) {
    var d = load();
    var r = d.players[id];
    if (!r || typeof r !== "object") { r = blank(); d.players[id] = r; save(d); }
    if (!Array.isArray(r.likes)) r.likes = [];
    if (!Array.isArray(r.comments)) r.comments = [];
    return r;
  }

  function stat(id) {
    var r = rec(id);
    return {
      likes: r.likes.length,
      comments: r.comments.length,
      mine: r.likes.indexOf(uid()) > -1
    };
  }

  function toggleLike(id) {
    var d = load();
    var r = d.players[id] || blank();
    d.players[id] = r;
    if (!Array.isArray(r.likes)) r.likes = [];
    var me = uid(), i = r.likes.indexOf(me);
    if (i > -1) r.likes.splice(i, 1); else r.likes.push(me);
    save(d);
    notify(id);
    return { liked: i === -1, likes: r.likes.length };
  }

  function addComment(id, text) {
    var d = load();
    var r = d.players[id] || blank();
    d.players[id] = r;
    if (!Array.isArray(r.comments)) r.comments = [];
    var c = {
      id: "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      uid: uid(),
      name: "",
      text: text,
      ts: Date.now()
    };
    r.comments.unshift(c);
    if (r.comments.length > MAX_CMTS) r.comments.length = MAX_CMTS;
    save(d);
    notify(id);
    return c;
  }

  function removeComment(id, cid) {
    var d = load();
    var r = d.players[id];
    if (!r || !Array.isArray(r.comments)) return false;
    var i = -1;
    for (var k = 0; k < r.comments.length; k++) {
      if (r.comments[k].id === cid) { i = k; break; }
    }
    if (i < 0) return false;
    if (r.comments[i].uid !== uid()) return false;
    r.comments.splice(i, 1);
    save(d);
    notify(id);
    return true;
  }

  function notify(id) {
    watchers = watchers.filter(function (w) {
      if (w.id !== id) return true;
      if (!w.el || !w.el.isConnected) return false;
      try { w.fn(); } catch (e) {}
      return true;
    });
  }

  function ago(ts) {
    var sec = (Date.now() - ts) / 1000;
    if (sec < 60) return "刚刚";
    if (sec < 3600) return Math.floor(sec / 60) + " 分钟前";
    if (sec < 86400) return Math.floor(sec / 3600) + " 小时前";
    if (sec < 86400 * 7) return Math.floor(sec / 86400) + " 天前";
    var t = new Date(ts);
    return (t.getMonth() + 1) + " 月 " + t.getDate() + " 日";
  }

  /* 每位访客一个稳定的色相，让匿名头像彼此有点区别 */
  function hueOf(seed) {
    var s = String(seed || ""), h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360;
    return h;
  }

  function toast(msg) {
    var t = document.createElement("div");
    t.className = "psl-toast";
    t.textContent = msg;
    document.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add("on"); });
    setTimeout(function () {
      t.classList.remove("on");
      setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 300);
    }, 1800);
  }

  function copyText(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(txt).then(function () { return true; }, function () { return legacyCopy(txt); });
    }
    return Promise.resolve(legacyCopy(txt));
  }

  function legacyCopy(txt) {
    try {
      var ta = document.createElement("textarea");
      ta.value = txt;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }

  function playerUrl(p) {
    try {
      return new URL("player.html?id=" + encodeURIComponent(p.id), location.href).href;
    } catch (e) {
      return "player.html?id=" + encodeURIComponent(p.id);
    }
  }

  /* ---------------- 紧凑条（年鉴页脚） ---------------- */
  function mountBar(el, p) {
    if (!el || !p) return;
    el.classList.add("psl-bar");
    el.setAttribute("data-nof", "");
    el.innerHTML =
      '<button type="button" class="psl-like" aria-pressed="false" aria-label="为 ' + esc(p.cn) + ' 点赞">' +
        '<span class="psl-h">♥</span><b class="psl-n">0</b>' +
      "</button>" +
      '<button type="button" class="psl-cmt" aria-label="查看 ' + esc(p.cn) + ' 的评论">' +
        '<svg class="psl-ci" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.2 3.4h11.6v7.1H7.6L4.2 13.4V10.5H2.2z" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/></svg>' +
        '<b class="psl-cn">0</b>' +
      "</button>";

    var likeBtn = el.querySelector(".psl-like");
    var cmtBtn = el.querySelector(".psl-cmt");

    function refresh() {
      if (!el.isConnected) return;
      var s = stat(p.id);
      el.querySelector(".psl-n").textContent = s.likes;
      el.querySelector(".psl-cn").textContent = s.comments;
      likeBtn.classList.toggle("on", s.mine);
      likeBtn.setAttribute("aria-pressed", s.mine ? "true" : "false");
      el.classList.toggle("has-cmt", s.comments > 0);
    }

    function stop(e) { e.stopPropagation(); }
    [likeBtn, cmtBtn].forEach(function (b) {
      b.addEventListener("pointerdown", stop);
      b.addEventListener("mousedown", stop);
      b.addEventListener("touchstart", stop, { passive: true });
    });

    likeBtn.addEventListener("click", function (e) {
      e.preventDefault(); e.stopPropagation();
      var st = toggleLike(p.id);
      if (st.liked) burst(likeBtn);
      refresh();
    });

    cmtBtn.addEventListener("click", function (e) {
      e.preventDefault(); e.stopPropagation();
      openDrawer(p);
    });

    watchers.push({ id: p.id, el: el, fn: refresh });
    refresh();
  }

  function burst(btn) {
    btn.classList.remove("pop");
    void btn.offsetWidth;
    btn.classList.add("pop");
    var n = 6;
    for (var i = 0; i < n; i++) {
      var s = document.createElement("i");
      s.className = "psl-spark";
      s.style.setProperty("--a", (i * (360 / n) + Math.random() * 20) + "deg");
      s.style.setProperty("--d", (14 + Math.random() * 10).toFixed(0) + "px");
      btn.appendChild(s);
      (function (node) {
        setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 620);
      })(s);
    }
  }

  /* ---------------- 完整模块 ---------------- */
  function panelHTML(p, opts) {
    opts = opts || {};
    var drawerMode = !!opts.drawer;
    return (
      '<div class="psl-hero">' +
        '<div class="psl-hero-l">' +
          (drawerMode
            ? '<p class="psl-sub">点个赞，或者写两句，都会立刻记在这一页上。</p>'
            : '<div class="psl-eyebrow">Fan Stand · 球迷看台</div>' +
              "<h3>你怎么看 " + esc(p.cn) + "？</h3>" +
              '<p class="psl-sub">点个赞，或者写两句。数据存在你自己的浏览器里，刷新不会丢。</p>') +
        "</div>" +
        '<div class="psl-hero-r">' +
          '<button type="button" class="psl-big" aria-pressed="false">' +
            '<span class="psl-bh">♥</span><span class="psl-bl">点赞</span><b class="psl-bn">0</b>' +
          "</button>" +
          '<div class="psl-mini"><b class="psl-mn">0</b> 条留言</div>' +
        "</div>" +
      "</div>" +

      '<div class="psl-compose">' +
        '<div class="psl-ava" data-ava>匿</div>' +
        '<div class="psl-form">' +
          '<div class="psl-who">' + ANON + '<span class="psl-dot">·</span>无需署名</div>' +
          '<div class="psl-ta-wrap">' +
            '<textarea class="psl-ta" rows="3" maxlength="' + MAX_LEN + '" placeholder="说说你对 ' + esc(p.cn) + ' 的看法…… 比如：他的背身脚步，是我见过最干净的。"></textarea>' +
            '<span class="psl-cc">0/' + MAX_LEN + "</span>" +
          "</div>" +
          '<div class="psl-frow">' +
            '<span class="psl-hint">Ctrl / ⌘ + Enter 快速发表</span>' +
            '<button type="button" class="psl-send" disabled>发表看法</button>' +
          "</div>" +
        "</div>" +
      "</div>" +

      '<div class="psl-list"></div>' +
      '<p class="psl-note">🔒 本站是纯前端作品：点赞与留言只保存在你当前的浏览器里，不会上传服务器，换设备就看不到了。</p>'
    );
  }

  function mount(el, p, opts) {
    if (!el || !p) return;
    el.classList.add("psl-panel");
    el.setAttribute("data-nof", "");
    el.innerHTML = panelHTML(p, opts || {});

    var likeBtn = el.querySelector(".psl-big");
    var ta = el.querySelector(".psl-ta");
    var cc = el.querySelector(".psl-cc");
    var sendBtn = el.querySelector(".psl-send");
    var ava = el.querySelector(".psl-ava");
    var list = el.querySelector(".psl-list");

    ava.style.setProperty("--pc", p.color || "#f97316");

    function paintCount() {
      var s = stat(p.id);
      el.querySelector(".psl-bn").textContent = s.likes;
      el.querySelector(".psl-mn").textContent = s.comments;
      likeBtn.classList.toggle("on", s.mine);
      likeBtn.setAttribute("aria-pressed", s.mine ? "true" : "false");
      likeBtn.querySelector(".psl-bl").textContent = s.mine ? "已点赞" : "点赞";
    }

    function paintList() {
      var r = rec(p.id);
      if (!r.comments.length) {
        list.innerHTML =
          '<div class="psl-empty">' +
            '<span class="psl-eball">🏀</span>' +
            "<p><b>还没有人留言</b><br />来当第一个评价 " + esc(p.cn) + " 的人。</p>" +
          "</div>";
        return;
      }
      var me = uid();
      list.innerHTML = r.comments.map(function (c) {
        var mine = c.uid === me;
        return (
          '<div class="psl-c" data-cid="' + esc(c.id) + '">' +
            '<div class="psl-cava" style="--pc:hsl(' + hueOf(c.uid) + ' 52% 46%)">匿</div>' +
            '<div class="psl-cbody">' +
              '<div class="psl-cmeta">' +
                "<b>" + ANON + "</b>" +
                (mine ? '<span class="psl-you">你</span>' : "") +
                '<span class="psl-time" title="' + esc(new Date(c.ts).toLocaleString()) + '">' + ago(c.ts) + "</span>" +
                (mine ? '<button type="button" class="psl-del">删除</button>' : "") +
              "</div>" +
              '<p class="psl-ctext">' + esc(c.text) + "</p>" +
            "</div>" +
          "</div>"
        );
      }).join("");
    }

    likeBtn.addEventListener("click", function (e) {
      e.preventDefault();
      var st = toggleLike(p.id);
      if (st.liked) burst(likeBtn);
      paintCount();
    });

    ta.addEventListener("input", function () {
      cc.textContent = ta.value.length + "/" + MAX_LEN;
      sendBtn.disabled = ta.value.trim().length === 0;
      cc.classList.toggle("near", ta.value.length > MAX_LEN - 40);
    });

    ta.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        submit();
      }
    });

    function submit() {
      var txt = ta.value.trim();
      if (!txt) { ta.focus(); return; }
      addComment(p.id, txt.slice(0, MAX_LEN));
      ta.value = "";
      ta.blur();
      cc.textContent = "0/" + MAX_LEN;
      sendBtn.disabled = true;
      paintCount();
      paintList();
      toast("已发布，谢谢你的看法 🏀");
    }

    sendBtn.addEventListener("click", submit);

    list.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest(".psl-del") : null;
      if (!btn) return;
      var row = btn.closest(".psl-c");
      if (!row) return;
      if (!confirm("删除这条留言？")) return;
      if (removeComment(p.id, row.getAttribute("data-cid"))) {
        paintCount();
        paintList();
        toast("已删除");
      }
    });

    function refresh() {
      if (!el.isConnected) return;
      paintCount();
      paintList();
    }

    watchers.push({ id: p.id, el: el, fn: refresh });
    paintCount();
    paintList();
  }

  /* ---------------- 浮层（年鉴里用） ---------------- */
  function ensureDrawer() {
    if (drawer) return;
    drawer = document.createElement("div");
    drawer.className = "psl-drawer";
    drawer.hidden = true;
    drawer.innerHTML =
      '<div class="psl-mask" data-close></div>' +
      '<div class="psl-sheet" role="dialog" aria-modal="true" aria-label="球迷看台">' +
        '<div class="psl-sheet-in">' +
          '<div class="psl-sheet-head">' +
            '<div>' +
              '<div class="psl-eyebrow">Fan Stand</div>' +
              '<h3 class="psl-sheet-t"></h3>' +
            "</div>" +
            '<button type="button" class="psl-x" data-close aria-label="关闭">✕</button>' +
          "</div>" +
          '<div class="psl-sheet-body"></div>' +
        "</div>" +
      "</div>";
    document.body.appendChild(drawer);
    drawerHost = drawer.querySelector(".psl-sheet-body");
    sheetTitle = drawer.querySelector(".psl-sheet-t");

    drawer.addEventListener("click", function (e) {
      if (e.target.hasAttribute && e.target.hasAttribute("data-close")) closeDrawer();
      else if (e.target.closest && e.target.closest("[data-close]")) closeDrawer();
    });

    document.addEventListener("keydown", function (e) {
      if (!isOpen) return;
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        closeDrawer();
      }
    }, true);
  }

  function openDrawer(p) {
    if (!p) return;
    ensureDrawer();
    sheetTitle.textContent = p.cn + (p.nick ? " · " + p.nick : "");
    drawer.hidden = false;
    isOpen = true;
    document.documentElement.classList.add("psl-lock");
    drawerHost.innerHTML = "";
    mount(drawerHost, p, { drawer: true });
    requestAnimationFrame(function () { drawer.classList.add("on"); });
  }

  function closeDrawer() {
    if (!drawer) return;
    isOpen = false;
    drawer.classList.remove("on");
    document.documentElement.classList.remove("psl-lock");
    setTimeout(function () {
      if (isOpen) return;
      drawer.hidden = true;
      drawerHost.innerHTML = "";
    }, 260);
  }

  /* ---------------- 导出 ---------------- */
  global.PlayerSocial = {
    mount: mount,
    mountBar: mountBar,
    openDrawer: openDrawer,
    closeDrawer: closeDrawer,
    isOpen: function () { return isOpen; },
    stats: stat,
    share: function (p) {
      return copyText(playerUrl(p)).then(function (ok) {
        toast(ok ? "链接已复制，去分享吧 🔗" : "复制失败，请手动复制地址栏链接");
        return ok;
      });
    }
  };
})(window);
