let solved = 0, total = 0, sec = 0, timer = null, playing = false;
const norm = s => s.replace(/[\s　・＝=]/g, "");

function setAll(flag) {
  if (playing) return;
  document.querySelectorAll("#selector input").forEach(c => c.checked = flag);
  render();
}

function lockUI(flag) {
  document.querySelectorAll("#selector input, #btn-all, #btn-none").forEach(e => e.disabled = flag);
}

function render() {
  if (playing) return;
  const board = document.getElementById("board");
  board.innerHTML = "";
  total = 0;
  const checked = Array.from(document.querySelectorAll("#selector input:checked")).map(c => c.value);
  const lines = document.getElementById("idol-data").textContent.trim().split("\n");
  
  let currentGrid = null, currentTitle = null, countInBrand = 0, brandTitleText = "";
  
  lines.forEach(line => {
    line = line.trim();
    if (!line) return;
    if (line.startsWith("#")) {
      if (currentTitle) currentTitle.textContent = `${brandTitleText} (${countInBrand}人)`;
      const [id, title] = line.slice(1).split("|");
      if (!checked.includes(id)) { currentGrid = null; currentTitle = null; return; }
      const secEl = document.createElement("div");
      secEl.className = `brand-section ${id}`;
      currentTitle = document.createElement("div");
      currentTitle.className = "brand-title";
      brandTitleText = title;
      countInBrand = 0;
      secEl.appendChild(currentTitle);
      currentGrid = document.createElement("div");
      currentGrid.className = "grid";
      secEl.appendChild(currentGrid);
      board.appendChild(secEl);
    } else if (currentGrid) {
      const [name, kana] = line.split("|");
      if (!name || !kana) return;
      const card = document.createElement("div");
      card.className = "card";
      card.dataset.n = norm(name);
      card.dataset.k = norm(kana);
      card.textContent = name;
      currentGrid.appendChild(card);
      total++;
      countInBrand++;
    }
  });
  if (currentTitle) currentTitle.textContent = `${brandTitleText} (${countInBrand}人)`;
  document.getElementById("total").textContent = total;
}

function start() {
  if (playing) return;
  if (total === 0) return alert("1つ以上のブランドを選択してください！");
  playing = true;
  lockUI(true);
  document.getElementById("start-btn").style.display = "none";
  const inp = document.getElementById("input");
  inp.disabled = false;
  inp.placeholder = "名前を入力";
  document.getElementById("giveup-btn").disabled = false;
  inp.focus();
  timer = setInterval(() => {
    sec++;
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    document.getElementById("timer").textContent = `${m}:${s}`;
  }, 1000);
}

function stopGame() {
  playing = false;
  clearInterval(timer);
  timer = null;
  document.getElementById("input").disabled = true;
  document.getElementById("giveup-btn").disabled = true;
  document.getElementById("reset-btn").style.display = "inline-block";
}

function check() {
  if (!playing) return;
  const inp = document.getElementById("input");
  const val = norm(inp.value);
  if (!val) return;
  let hit = false;
  document.querySelectorAll(".card:not(.solved)").forEach(c => {
    if (c.dataset.n === val || c.dataset.k === val) {
      c.classList.add("solved");
      solved++;
      hit = true;
    }
  });
  if (hit) {
    document.getElementById("count").textContent = solved;
    inp.value = "";
  }
  if (solved === total) {
    stopGame();
    setTimeout(() => alert(`制覇おめでとうございます！タイム: ${document.getElementById("timer").textContent}`), 100);
  }
}

function giveup() {
  if (!playing) return;
  stopGame();
  document.querySelectorAll(".card:not(.solved)").forEach(c => c.classList.add("missed"));
}

function reset() {
  solved = 0; sec = 0; playing = false;
  document.getElementById("count").textContent = "0";
  document.getElementById("timer").textContent = "00:00";
  const inp = document.getElementById("input");
  inp.value = ""; inp.disabled = true; inp.placeholder = "スタートを押して開始";
  document.getElementById("giveup-btn").disabled = true;
  document.getElementById("reset-btn").style.display = "none";
  document.getElementById("start-btn").style.display = "inline-block";
  lockUI(false);
  render();
}

window.addEventListener("DOMContentLoaded", render);
