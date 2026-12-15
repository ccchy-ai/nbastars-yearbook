// 首页脚本：渲染精选球星 + 招牌操作
(function () {
  const players = window.NBA_PLAYERS || [];

  // 精选：乔丹、詹姆斯、科比、库里
  const featuredIds = ["jordan", "lebron", "kobe", "curry"];
  const featured = featuredIds
    .map((id) => players.find((p) => p.id === id))
    .filter(Boolean);

  const grad = (color) =>
    `linear-gradient(135deg, ${color} 0%, rgba(0,0,0,0.65) 120%)`;

  const featuredGrid = document.getElementById("featuredGrid");
  if (featuredGrid) {
    featuredGrid.innerHTML = featured
      .map(
        (p) => `
      <a class="card fade-in" href="player.html?id=${p.id}">
        <div class="cover" style="background:${grad(p.color)}">
          <span class="pos">${p.pos}</span>
          ${p.video || p.clip ? `<span class="playbadge">▶ 集锦</span>` : ""}
          ${p.img ? `<img class="photo" src="${p.img}" alt="${p.cn}" onerror="nbaImgFallback(this, ${p.num})">` : `<span class="num">${p.num}</span>`}
          <span class="team">${p.teamCn}</span>
        </div>
        <div class="body">
          <div class="name">${p.cn}</div>
          <div class="nick">${p.nick}</div>
          <div class="moves">
            ${p.moves
              .slice(0, 3)
              .map((m) => `<span class="tag-move">${m.t}</span>`)
              .join("")}
          </div>
          <span class="more">查看生涯集锦 →</span>
        </div>
      </a>`
      )
      .join("");
  }

  // 招牌操作：跨所有球星取前 6 个代表动作
  const allMoves = [];
  players.forEach((p) => {
    p.moves.forEach((m) => allMoves.push({ ...m, who: p.cn, color: p.color }));
  });
  const pick = allMoves.filter((m) =>
    ["The Shot 绝杀", "战斧劈扣", "后仰跳投", "超远三分", "欧洲步暴扣", "交叉步过人"].includes(m.t)
  );
  const hlList = document.getElementById("hlList");
  if (hlList) {
    hlList.innerHTML = pick
      .map(
        (m) => `
      <div class="hl-item fade-in">
        <div class="ico">${m.i}</div>
        <div>
          <div class="who">${m.who}</div>
          <div class="mv">${m.t}</div>
          <div class="ds">${m.d}</div>
        </div>
      </div>`
      )
      .join("");
  }

  // 统计数字（动态）
  const sp = document.getElementById("statPlayers");
  if (sp) sp.textContent = players.length;
  const sm = document.getElementById("statMoves");
  if (sm) sm.textContent = allMoves.length + "+";
  const se = document.getElementById("statEras");
  if (se) se.textContent = new Set(players.map((p) => p.era)).size;

  // 移动端菜单
  const toggle = document.getElementById("navToggle");
  const links = document.getElementById("navLinks");
  if (toggle && links) {
    toggle.addEventListener("click", () => links.classList.toggle("open"));
  }
})();
