// 球星汇总页：渲染 + 筛选 + 搜索
(function () {
  const players = window.NBA_PLAYERS || [];
  const grid = document.getElementById("playerGrid");
  const searchInput = document.getElementById("searchInput");
  const posFilters = document.getElementById("posFilters");
  const eraFilters = document.getElementById("eraFilters");
  const totalCount = document.getElementById("totalCount");

  const state = { pos: "all", era: "all", q: "" };

  const grad = (color) =>
    `linear-gradient(135deg, ${color} 0%, rgba(0,0,0,0.65) 120%)`;

  function render() {
    const q = state.q.trim().toLowerCase();
    const list = players.filter((p) => {
      const okPos = state.pos === "all" || p.pos === state.pos;
      const okEra = state.era === "all" || p.era === state.era;
      const okQ =
        !q ||
        p.cn.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.nick.toLowerCase().includes(q) ||
        p.teamCn.toLowerCase().includes(q) ||
        p.team.toLowerCase().includes(q);
      return okPos && okEra && okQ;
    });

    if (totalCount) totalCount.textContent = players.length;

    if (!list.length) {
      grid.innerHTML = `<div class="empty">没有匹配的球星，换个关键词或筛选条件试试 🏀</div>`;
      return;
    }

    grid.innerHTML = list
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

  // 筛选事件
  if (posFilters) {
    posFilters.addEventListener("click", (e) => {
      const btn = e.target.closest(".chip");
      if (!btn) return;
      posFilters.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
      btn.classList.add("active");
      state.pos = btn.dataset.pos;
      render();
    });
  }
  if (eraFilters) {
    eraFilters.addEventListener("click", (e) => {
      const btn = e.target.closest(".chip");
      if (!btn) return;
      eraFilters.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
      btn.classList.add("active");
      state.era = btn.dataset.era;
      render();
    });
  }
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      state.q = e.target.value;
      render();
    });
  }

  // 移动端菜单
  const toggle = document.getElementById("navToggle");
  const links = document.getElementById("navLinks");
  if (toggle && links) {
    toggle.addEventListener("click", () => links.classList.toggle("open"));
  }

  render();
})();
