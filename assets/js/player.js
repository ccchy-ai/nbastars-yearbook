// 球星详情页：根据 ?id= 渲染
(function () {
  const players = window.NBA_PLAYERS || [];
  const root = document.getElementById("detail");

  function getParam(name) {
    const m = new URLSearchParams(location.search).get(name);
    return m || "";
  }

  const id = getParam("id");
  const p = players.find((x) => x.id === id);

  if (!p) {
    root.innerHTML = `
      <section class="section"><div class="container">
        <a class="back-link" href="players.html">← 返回球星汇总</a>
        <h2 style="margin-top:10px;">未找到该球星 🤔</h2>
        <p style="color:var(--text-dim);">请返回汇总页重新选择。</p>
      </div></section>`;
    return;
  }

  const grad = (color) =>
    `linear-gradient(135deg, ${color} 0%, rgba(0,0,0,0.7) 120%)`;

  document.title = `${p.cn} · NBA 精彩操作集锦`;

  root.innerHTML = `
    <section class="detail-hero">
      <div class="container dg">
        <div class="portrait" style="background:${grad(p.color)}">
          <span class="pos">${p.pos}</span>
          ${p.img ? `<img class="portrait-photo" src="${p.img}" alt="${p.cn}" onerror="nbaImgFallback(this, ${p.num}, 'bignum')">` : `<span class="bignum">${p.num}</span>`}
        </div>
        <div>
          <a class="back-link" href="players.html">← 返回球星汇总</a>
          <h1>${p.cn}</h1>
          <div class="nick">${p.name} · ${p.nick}</div>
          <div class="meta">
            <span class="meta-pill">🏀 ${p.teamCn}</span>
            <span class="meta-pill">📐 ${p.posCn} (${p.pos})</span>
            <span class="meta-pill">👕 ${p.num} 号</span>
            <span class="meta-pill">🕰️ ${p.eraCn}</span>
          </div>
          <div class="honors">
            ${p.honors.map((h) => `<span class="honor">🏆 ${h}</span>`).join("")}
          </div>
          <p class="bio" style="margin-top:16px;">${p.bio}</p>
        </div>
      </div>
    </section>

    <section class="detail-section" style="background:var(--bg-soft);border-top:1px solid var(--border);border-bottom:1px solid var(--border);">
      <div class="container">
        <div class="section-head">
          <div class="eyebrow">Life &amp; Career</div>
          <h2>${p.cn} 的生平经历</h2>
          <p>从少年时代到生涯转折——那些塑造了他的关键片段。</p>
        </div>
        <div class="story-list">
          ${(p.story || [])
            .map(
              (s, i) => `
            <div class="story-item fade-in">
              <div class="story-idx">${String(i + 1).padStart(2, "0")}</div>
              <div class="story-main">
                <div class="story-t">${s.t}</div>
                <div class="story-d">${s.d}</div>
              </div>
            </div>`
            )
            .join("")}
        </div>
      </div>
    </section>

    <section class="detail-section">
      <div class="container">
        <div class="section-head">
          <div class="eyebrow">Signature Moves</div>
          <h2>${p.cn} 的精彩操作集锦</h2>
          <p>那些被反复播放的招牌动作与关键瞬间。</p>
        </div>
        <div class="move-grid">
          ${p.moves
            .map(
              (m) => `
            <div class="move-card fade-in">
              <div class="t"><span class="i">${m.i}</span>${m.t}</div>
              <div class="d">${m.d}</div>
            </div>`
            )
            .join("")}
        </div>
      </div>
    </section>

    <section class="detail-section" style="background:var(--bg-soft);border-top:1px solid var(--border);">
      <div class="container">
        <div class="section-head">
          <div class="eyebrow">Highlight Reel</div>
          <h2>${p.cn} 集锦视频</h2>
          <p>本站已转载自托管播放${p.video ? ` · 原始投稿《${p.video.title}》` : ""}</p>
        </div>
        ${
          p.clip
            ? `<div class="video-wrap">
            <video controls preload="metadata" playsinline
              ${p.img ? `poster="${p.img}"` : ""}
              onerror="this.closest('.video-wrap').classList.add('video-error')">
              <source src="${p.clip}" type="video/mp4">
              你的浏览器不支持 HTML5 视频播放。
            </video>
          </div>
          <p class="video-src">
            ▶ 该集锦已<strong style="color:var(--text)">转载并自托管在本站</strong>，不依赖第三方平台，离线也能播。
            ${
              p.video
                ? ` · 原始出处：<a href="https://www.bilibili.com/video/${p.video.bvid}" target="_blank" rel="noopener">哔哩哔哩 · ${p.video.title}</a>`
                : ""
            }
            ${p.video && p.video.up ? ` · UP：${p.video.up}` : ""}
            ${p.video && p.video.reprint ? ` · <span class="tag-ok">✓ ${p.video.reprint}</span>` : ""}
          </p>`
            : p.video
            ? `<div class="video-wrap">
            <iframe src="https://player.bilibili.com/player.html?bvid=${p.video.bvid}&page=1&autoplay=0&danmaku=0&as_wide=1&high_quality=0" scrolling="no" frameborder="0" allowfullscreen="true" loading="lazy"></iframe>
          </div>
          <p class="video-src">
            ▶ 视频来源：哔哩哔哩 · <a href="https://www.bilibili.com/video/${p.video.bvid}" target="_blank" rel="noopener">${p.video.title}</a>
            ${p.video.up ? ` · UP：${p.video.up}` : ""}
            ${p.video.reprint ? ` · <span class="tag-ok">✓ ${p.video.reprint}</span>` : ""}
          </p>`
            : `<div class="video-fallback">暂无集锦视频，<a href="https://search.bilibili.com/all?keyword=${encodeURIComponent(p.cn + " 集锦")}" target="_blank" rel="noopener">在 B 站搜索「${p.cn} 集锦」→</a></div>`
        }
      </div>
    </section>

    <section class="detail-section" style="border-top:1px solid var(--border);">
      <div class="container">
        <div class="section-head">
          <div class="eyebrow">Career Timeline</div>
          <h2>生涯时间线</h2>
        </div>
        <div class="timeline">
          ${p.timeline
            .map(
              (t) => `
            <div class="tl-item">
              <div class="yr">${t.yr}</div>
              <div class="ev">${t.ev}${t.small ? `<small>${t.small}</small>` : ""}</div>
            </div>`
            )
            .join("")}
        </div>
        <a class="btn btn-ghost" style="margin-top:20px;" href="players.html">← 返回汇总看更多球星</a>
      </div>
    </section>

    <section class="detail-section" style="border-top:1px solid var(--border);">
      <div class="container">
        <div class="section-head">
          <div class="eyebrow">Fan Stand</div>
          <h2>球迷看台</h2>
          <p>${p.cn}值不值得一个赞？他的哪一球最让你难忘？留一句话，让后来的人看到你的看法。</p>
        </div>
        <div id="socialPanel"></div>
        <div class="social-share">
          <button class="btn btn-ghost" id="shareBtn" type="button">🔗 复制这一页的链接</button>
          <a class="btn btn-ghost" href="book.html#p=1">📖 去翻页年鉴</a>
        </div>
      </div>
    </section>
  `;

  // 球迷看台：点赞 + 评论
  if (window.PlayerSocial) {
    var socialHost = document.getElementById("socialPanel");
    if (socialHost) window.PlayerSocial.mount(socialHost, p);
    var shareBtn = document.getElementById("shareBtn");
    if (shareBtn) shareBtn.addEventListener("click", function () { window.PlayerSocial.share(p); });
  }

  // 移动端菜单
  const toggle = document.getElementById("navToggle");
  const links = document.getElementById("navLinks");
  if (toggle && links) {
    toggle.addEventListener("click", () => links.classList.toggle("open"));
  }
})();
