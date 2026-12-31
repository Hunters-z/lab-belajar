import "./style.css";
import {
  CATEGORIES,
  ENVIRONMENTS,
  EXAMPLE_STATS,
  LABS,
  PATHS,
  PROJECTS,
  QUIZZES,
} from "./data";
import {
  checkQuiz,
  checkTask,
  completeLab,
  emptyProgress,
  filterLabs,
  formatRupiah,
  hintFor,
  levelFromXp,
  parseProgress,
  pathProgress,
  priceFor,
  runCommand,
  type Lab,
  type Period,
  type Progress,
  type QuizQuestion,
} from "./logic";

const STORAGE_KEY = "labbelajar-progress";
let progress: Progress = parseProgress(localStorage.getItem(STORAGE_KEY));

function saveProgress(): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

function esc(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const app = document.querySelector<HTMLDivElement>("#app")!;

app.innerHTML = `
<a class="skip" href="#katalog">Lewati ke katalog lab</a>
<header class="topbar">
  <a class="brand" href="#atas" aria-label="LabBelajar, kembali ke atas">
    <span class="brand-mark" aria-hidden="true">&gt;_</span> LabBelajar
  </a>
  <nav aria-label="Navigasi utama">
    <a href="#jalur">Jalur Belajar</a>
    <a href="#katalog">Katalog Lab</a>
    <a href="#tutor">Tutor</a>
    <a href="#playground">Playground</a>
    <a href="#proyek">Proyek</a>
    <a href="#harga">Harga</a>
    <a href="#dasbor">Dasbor</a>
  </nav>
  <span class="xp-chip" id="xp-chip" title="XP kamu, tersimpan di browser ini"></span>
</header>

<main id="atas">
  <section class="hero">
    <p class="tag">Project pribadi · contoh tampilan</p>
    <h1>Belajar teknologi sambil langsung praktik</h1>
    <p class="lead">
      Di sini kamu tidak cuma membaca. Setiap lab punya misi kecil: baca tujuannya,
      centang langkahnya, ketik perintahnya di terminal simulasi, lalu kumpulkan XP.
      Semua jalan di browser ini, tanpa perlu daftar akun.
    </p>
    <div class="hero-actions">
      <a class="btn btn-primary" href="#katalog">Lihat katalog lab</a>
      <a class="btn" href="#jalur">Pilih jalur belajar</a>
    </div>
    <ul class="stats" aria-label="Angka contoh">
      ${EXAMPLE_STATS.map(
        (s) => `<li><strong>${esc(s.value)}</strong><span>${esc(s.label)}</span></li>`,
      ).join("")}
    </ul>
    <p class="fineprint">Angka di atas contoh untuk project pribadi ini.</p>
  </section>

  <section id="jalur" class="section">
    <h2>Jalur Belajar</h2>
    <p class="section-lead">Enam jalur, urut dari dasar. Node yang terhubung ke lab akan ikut tercentang saat labnya selesai.</p>
    <div class="grid paths" id="paths"></div>
  </section>

  <section id="katalog" class="section">
    <h2>Katalog Lab</h2>
    <p class="section-lead">Cari lab yang kamu mau, atau saring berdasarkan kategori dan level.</p>
    <form class="filters" id="filters">
      <label>
        Cari lab
        <input type="search" id="filter-query" placeholder="mis. terminal, SQL, kata sandi" autocomplete="off" />
      </label>
      <label>
        Kategori
        <select id="filter-category">
          <option>Semua</option>
          ${CATEGORIES.map((c) => `<option>${esc(c)}</option>`).join("")}
        </select>
      </label>
      <label>
        Level
        <select id="filter-level">
          <option>Semua</option><option>Pemula</option><option>Menengah</option><option>Lanjutan</option>
        </select>
      </label>
    </form>
    <p class="result-count" id="result-count" role="status"></p>
    <div class="grid labs" id="labs"></div>
  </section>

  <section id="tutor" class="section">
    <h2>Tutor Socratic</h2>
    <p class="section-lead">
      Tutor ini tidak langsung memberi jawaban. Kamu menjawab soal diagnostik,
      dan kalau macet, minta petunjuknya satu per satu.
    </p>
    <div class="tutor-layout">
      <div class="card tutor-card">
        <label>
          Topik soal
          <select id="quiz-topic">
            ${CATEGORIES.map((c) => `<option>${esc(c)}</option>`).join("")}
          </select>
        </label>
        <div id="quiz-box"></div>
      </div>
      <div class="card">
        <h3>Peta levelmu</h3>
        <p>Level naik dari XP lab yang selesai. Sekarang kamu di level <strong id="level-now"></strong>.</p>
        <ol class="level-map" id="level-map"></ol>
      </div>
    </div>
  </section>

  <section id="playground" class="section">
    <h2>Playground</h2>
    <p class="section-lead">
      Tempat coba-coba perintah. Ini simulasi lokal di browser, jadi tidak ada
      server atau mesin sungguhan yang tersentuh. Perintah yang bisa dipakai
      sama seperti di lab, ketik <code>help</code> untuk melihatnya.
    </p>
    <div class="card">
      <label>
        Lingkungan contoh
        <select id="env-select">
          ${ENVIRONMENTS.map((e) => `<option value="${e.id}">${esc(e.name)}</option>`).join("")}
        </select>
      </label>
      <p class="fineprint" id="env-note" role="status"></p>
      <div id="playground-terminal"></div>
    </div>
  </section>

  <section id="proyek" class="section">
    <h2>Proyek Praktik</h2>
    <p class="section-lead">Sesudah lab-lab kecil, coba bangun sesuatu yang utuh. Ini ide proyeknya, kerjakan dengan caramu sendiri.</p>
    <div class="grid projects">
      ${PROJECTS.map(
        (p) => `
        <article class="card">
          <p class="meta">${esc(p.category)} · ${esc(p.level)} · sekitar ${p.minutes} menit</p>
          <h3>${esc(p.title)}</h3>
          <p>${esc(p.summary)}</p>
          <p class="outcome"><strong>Hasil akhirnya:</strong> ${esc(p.outcome)}</p>
        </article>`,
      ).join("")}
    </div>
  </section>

  <section id="harga" class="section">
    <h2>Harga</h2>
    <p class="section-lead">
      Bagian ini contoh tampilan untuk project pribadi. LabBelajar tidak menjual
      apa pun dan tidak menerima pembayaran, jadi tidak ada tombol checkout di sini.
    </p>
    <div class="toggle" role="group" aria-label="Pilih periode harga contoh">
      <button type="button" id="period-monthly" aria-pressed="true">Bulanan</button>
      <button type="button" id="period-yearly" aria-pressed="false">Tahunan</button>
    </div>
    <div class="grid pricing">
      <article class="card">
        <h3>Gratis</h3>
        <p class="price"><span data-price="gratis"></span><span class="per">/bulan</span></p>
        <ul class="ticks">
          <li>Semua lab contoh di katalog</li>
          <li>Terminal simulasi dan tutor kuis</li>
          <li>Progres tersimpan di browser ini</li>
        </ul>
      </article>
      <article class="card price-pro">
        <p class="tag">Contoh paket</p>
        <h3>Pro</h3>
        <p class="price"><span data-price="pro"></span><span class="per">/bulan</span></p>
        <p class="fineprint" id="price-note"></p>
        <ul class="ticks">
          <li>Contoh: jalur belajar lanjutan</li>
          <li>Contoh: proyek dengan panduan langkah</li>
          <li>Contoh: sertifikat penyelesaian</li>
        </ul>
        <p class="fineprint">Paket ini hanya contoh. Tidak ada layanan berbayar yang dijual di sini.</p>
      </article>
    </div>
  </section>

  <section id="dasbor" class="section">
    <h2>Dasbor</h2>
    <p class="section-lead">Progresmu tersimpan di browser ini saja. Ganti browser atau hapus data situs, progresnya ikut hilang.</p>
    <div class="grid dash">
      <div class="card"><p class="dash-num" id="dash-xp"></p><p>Total XP</p></div>
      <div class="card"><p class="dash-num" id="dash-done"></p><p>Lab selesai</p></div>
      <div class="card"><p class="dash-num" id="dash-streak"></p><p>Hari beruntun (contoh dari data lokal)</p></div>
      <div class="card"><p class="dash-num" id="dash-level"></p><p>Level saat ini</p></div>
    </div>
    <div class="card">
      <h3>Lab yang sudah selesai</h3>
      <ul id="dash-list"></ul>
      <button type="button" class="btn btn-danger" id="reset-progress">Reset progres</button>
      <p class="fineprint" id="reset-note" role="status"></p>
    </div>
  </section>
</main>

<footer>
  <p>LabBelajar adalah project pribadi untuk belajar. Konten, nama, dan tampilannya dibuat sendiri.</p>
  <p>Terminal dan lingkungan di halaman ini simulasi lokal. Harga dan statistik berlabel contoh.</p>
</footer>

<dialog id="lab-dialog" aria-labelledby="lab-dialog-title">
  <div id="lab-dialog-body"></div>
</dialog>
`;

// ---------- Terminal simulasi (komponen) ----------

interface TerminalHandle {
  history: string[];
}

function mountTerminal(
  host: HTMLElement,
  mission: string,
  onCommand?: (command: string) => void,
): TerminalHandle {
  const handle: TerminalHandle = { history: [] };
  host.innerHTML = `
    <div class="terminal">
      <div class="terminal-bar" aria-hidden="true"><span></span><span></span><span></span><em>terminal simulasi</em></div>
      <div class="terminal-out" role="log" aria-label="Keluaran terminal simulasi"></div>
      <form class="terminal-form">
        <label class="sr-only" for="${host.id}-input">Ketik perintah simulasi</label>
        <span class="prompt" aria-hidden="true">pelajar@labbelajar:~$</span>
        <input id="${host.id}-input" type="text" autocomplete="off" autocapitalize="off"
               spellcheck="false" placeholder="ketik help lalu Enter" />
      </form>
    </div>`;
  const out = host.querySelector<HTMLDivElement>(".terminal-out")!;
  const form = host.querySelector<HTMLFormElement>(".terminal-form")!;
  const input = host.querySelector<HTMLInputElement>("input")!;

  const print = (lines: string[], cls = "") => {
    for (const line of lines) {
      const div = document.createElement("div");
      if (cls) div.className = cls;
      div.textContent = line;
      out.appendChild(div);
    }
    out.scrollTop = out.scrollHeight;
  };
  print(["Ini terminal simulasi. Ketik help untuk melihat perintah yang bisa dipakai."], "dim");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const raw = input.value;
    input.value = "";
    if (!raw.trim()) return;
    print([`pelajar@labbelajar:~$ ${raw.trim()}`], "cmd");
    const result = runCommand(raw, {
      user: "pelajar",
      home: "/home/pelajar",
      mission,
    });
    if (result.clear) {
      out.innerHTML = "";
    } else {
      print(result.output, result.ok ? "" : "err");
    }
    if (result.ok && result.command) {
      handle.history.push(result.command);
      onCommand?.(result.command);
    }
  });
  return handle;
}

// ---------- Jalur belajar ----------

function renderPaths(): void {
  const host = document.querySelector<HTMLDivElement>("#paths")!;
  host.innerHTML = PATHS.map((path) => {
    const pct = pathProgress(path, progress);
    const nodes = path.nodes
      .map((node) => {
        const done = node.labId ? progress.completed.includes(node.labId) : false;
        const label = node.labId
          ? `<button type="button" class="node-link" data-open-lab="${node.labId}">${esc(node.name)}</button>`
          : `<span>${esc(node.name)}</span>`;
        return `<li class="${done ? "done" : ""}"><span class="node-dot" aria-hidden="true">${done ? "✓" : ""}</span>${label}${done ? '<span class="sr-only">(selesai)</span>' : ""}</li>`;
      })
      .join("");
    return `
      <article class="card">
        <h3>${esc(path.title)}</h3>
        <p>${esc(path.blurb)}</p>
        <div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"
             aria-label="Progres jalur ${esc(path.title)}"><span style="width:${pct}%"></span></div>
        <p class="fineprint">${pct}% dari lab di jalur ini selesai</p>
        <ol class="nodes">${nodes}</ol>
      </article>`;
  }).join("");
  host.querySelectorAll<HTMLButtonElement>("[data-open-lab]").forEach((btn) => {
    btn.addEventListener("click", () => openLab(btn.dataset.openLab!));
  });
}

// ---------- Katalog lab ----------

function labCard(lab: Lab): string {
  const done = progress.completed.includes(lab.id);
  return `
    <article class="card lab-card">
      <p class="meta">${esc(lab.category)} · ${esc(lab.level)} · ${lab.minutes} menit · ${lab.xp} XP</p>
      <h3>${esc(lab.title)}</h3>
      <p>${esc(lab.summary)}</p>
      <button type="button" class="btn ${done ? "" : "btn-primary"}" data-open-lab="${lab.id}">
        ${done ? "Buka lagi (sudah selesai ✓)" : "Mulai lab"}
      </button>
    </article>`;
}

function renderLabs(): void {
  const query = document.querySelector<HTMLInputElement>("#filter-query")!.value;
  const category = document.querySelector<HTMLSelectElement>("#filter-category")!.value;
  const level = document.querySelector<HTMLSelectElement>("#filter-level")!.value;
  const labs = filterLabs(LABS, query, category, level);
  const host = document.querySelector<HTMLDivElement>("#labs")!;
  document.querySelector("#result-count")!.textContent =
    labs.length === 0
      ? "Tidak ada lab yang cocok. Coba longgarkan saringannya."
      : `Menampilkan ${labs.length} lab.`;
  host.innerHTML = labs.map(labCard).join("");
  host.querySelectorAll<HTMLButtonElement>("[data-open-lab]").forEach((btn) => {
    btn.addEventListener("click", () => openLab(btn.dataset.openLab!));
  });
}

// ---------- Detail lab ----------

const dialog = document.querySelector<HTMLDialogElement>("#lab-dialog")!;

function openLab(labId: string): void {
  const lab = LABS.find((l) => l.id === labId);
  if (!lab) return;
  const alreadyDone = progress.completed.includes(lab.id);
  const body = document.querySelector<HTMLDivElement>("#lab-dialog-body")!;
  body.innerHTML = `
    <div class="dialog-head">
      <div>
        <p class="meta">${esc(lab.category)} · ${esc(lab.level)} · ${lab.minutes} menit · ${lab.xp} XP</p>
        <h2 id="lab-dialog-title">${esc(lab.title)}</h2>
      </div>
      <button type="button" class="btn" id="lab-close">Tutup</button>
    </div>
    <p>${esc(lab.summary)}</p>
    <h3>Tujuan lab ini</h3>
    <ul>${lab.goals.map((g) => `<li>${esc(g)}</li>`).join("")}</ul>
    <h3>Langkah-langkah</h3>
    <ol class="steps">
      ${lab.steps
        .map(
          (step, i) => `
        <li><label><input type="checkbox" data-step="${i}" /> ${esc(step)}</label></li>`,
        )
        .join("")}
    </ol>
    <h3>Terminal simulasi</h3>
    <p class="fineprint">Perintah wajib lab ini: ${lab.requiredCommands.map((c) => `<code>${esc(c)}</code>`).join(", ")}.
    Terminal ini simulasi lokal dengan daftar perintah terbatas.</p>
    <div id="lab-terminal"></div>
    <div class="dialog-actions">
      <button type="button" class="btn btn-primary" id="lab-finish">
        ${alreadyDone ? "Lab ini sudah selesai" : `Periksa dan selesaikan (+${lab.xp} XP)`}
      </button>
      <p role="status" id="lab-status"></p>
    </div>`;

  const terminal = mountTerminal(
    body.querySelector<HTMLDivElement>("#lab-terminal")!,
    lab.mission,
  );
  body.querySelector("#lab-close")!.addEventListener("click", () => dialog.close());
  body.querySelector("#lab-finish")!.addEventListener("click", () => {
    const status = body.querySelector<HTMLParagraphElement>("#lab-status")!;
    if (progress.completed.includes(lab.id)) {
      status.textContent = "Lab ini sudah pernah selesai, XP-nya tidak ditambah lagi.";
      return;
    }
    const doneSteps = lab.steps.map(
      (_, i) =>
        body.querySelector<HTMLInputElement>(`[data-step="${i}"]`)!.checked,
    );
    const check = checkTask(lab, doneSteps, terminal.history);
    if (!check.done) {
      status.textContent = `Belum lengkap. ${check.missing.join(" ")}`;
      return;
    }
    progress = completeLab(progress, lab);
    saveProgress();
    status.textContent = `Berhasil. Kamu dapat ${lab.xp} XP. Total XP sekarang ${progress.xp}.`;
    renderAll();
  });

  if (!dialog.open) dialog.showModal();
  body.querySelector<HTMLButtonElement>("#lab-close")!.focus();
}

// ---------- Tutor kuis ----------

let quizIndex = 0;
let hintIndex = 0;

function currentQuiz(): QuizQuestion {
  const topic = document.querySelector<HTMLSelectElement>("#quiz-topic")!.value;
  const pool = QUIZZES.filter((q) => q.topic === topic);
  return pool[quizIndex % pool.length];
}

function renderQuiz(): void {
  const quiz = currentQuiz();
  const box = document.querySelector<HTMLDivElement>("#quiz-box")!;
  box.innerHTML = `
    <p class="quiz-q">${esc(quiz.question)}</p>
    <form id="quiz-form">
      ${quiz.options
        .map(
          (opt, i) => `
        <label class="quiz-opt"><input type="radio" name="quiz-answer" value="${i}" /> ${esc(opt)}</label>`,
        )
        .join("")}
      <div class="quiz-actions">
        <button type="submit" class="btn btn-primary">Cek jawaban</button>
        <button type="button" class="btn" id="quiz-hint">Minta petunjuk</button>
        <button type="button" class="btn" id="quiz-next">Soal berikutnya</button>
      </div>
    </form>
    <p role="status" id="quiz-status"></p>
    <p class="hint" id="quiz-hint-text" role="status"></p>`;

  box.querySelector("#quiz-form")!.addEventListener("submit", (event) => {
    event.preventDefault();
    const picked = box.querySelector<HTMLInputElement>(
      'input[name="quiz-answer"]:checked',
    );
    const status = box.querySelector<HTMLParagraphElement>("#quiz-status")!;
    if (!picked) {
      status.textContent = "Pilih dulu satu jawaban, lalu cek lagi.";
      return;
    }
    status.textContent = checkQuiz(quiz, Number(picked.value))
      ? `Betul. ${quiz.explain}`
      : "Belum tepat. Coba pikirkan lagi, atau minta petunjuknya.";
  });
  box.querySelector("#quiz-hint")!.addEventListener("click", () => {
    box.querySelector("#quiz-hint-text")!.textContent =
      `Petunjuk ${Math.min(hintIndex + 1, quiz.hints.length)} dari ${quiz.hints.length}: ${hintFor(quiz, hintIndex)}`;
    hintIndex += 1;
  });
  box.querySelector("#quiz-next")!.addEventListener("click", () => {
    quizIndex += 1;
    hintIndex = 0;
    renderQuiz();
  });
}

function renderLevelMap(): void {
  const level = levelFromXp(progress.xp);
  document.querySelector("#level-now")!.textContent = String(level);
  const names = ["Baru mulai", "Pemanasan", "Mulai terbiasa", "Cukup mandiri", "Percaya diri", "Siap mengajari orang lain"];
  document.querySelector("#level-map")!.innerHTML = names
    .map(
      (name, i) =>
        `<li class="${i <= level ? "reached" : ""}"><strong>Level ${i}</strong>: ${esc(name)}${i === level ? " (kamu di sini)" : ""}</li>`,
    )
    .join("");
}

// ---------- Playground ----------

function renderPlayground(): void {
  const select = document.querySelector<HTMLSelectElement>("#env-select")!;
  const update = () => {
    const env = ENVIRONMENTS.find((e) => e.id === select.value)!;
    document.querySelector("#env-note")!.textContent =
      `${env.name}: ${env.note} Labelnya jelas, ini simulasi lokal.`;
    mountTerminal(
      document.querySelector<HTMLDivElement>("#playground-terminal")!,
      "Ini playground. Tidak ada misi wajib di sini.\nCoba help, ls, lalu cat misi.txt.",
    );
  };
  select.addEventListener("change", update);
  update();
}

// ---------- Harga ----------

let period: Period = "bulanan";

function renderPricing(): void {
  document.querySelector('[data-price="gratis"]')!.textContent = formatRupiah(
    priceFor("gratis", period),
  );
  document.querySelector('[data-price="pro"]')!.textContent = formatRupiah(
    priceFor("pro", period),
  );
  document.querySelector("#price-note")!.textContent =
    period === "tahunan"
      ? `Dihitung per bulan, ditagih setahun sekali: ${formatRupiah(priceFor("pro", "tahunan") * 12)} per tahun (contoh).`
      : "Ditagih tiap bulan (contoh).";
  document
    .querySelector("#period-monthly")!
    .setAttribute("aria-pressed", String(period === "bulanan"));
  document
    .querySelector("#period-yearly")!
    .setAttribute("aria-pressed", String(period === "tahunan"));
}

// ---------- Dasbor ----------

function renderDashboard(): void {
  document.querySelector("#dash-xp")!.textContent = String(progress.xp);
  document.querySelector("#dash-done")!.textContent =
    `${progress.completed.length} dari ${LABS.length}`;
  document.querySelector("#dash-streak")!.textContent = String(progress.streak);
  document.querySelector("#dash-level")!.textContent = String(
    levelFromXp(progress.xp),
  );
  document.querySelector("#xp-chip")!.textContent =
    `${progress.xp} XP · Level ${levelFromXp(progress.xp)}`;
  const list = document.querySelector<HTMLUListElement>("#dash-list")!;
  list.innerHTML =
    progress.completed.length === 0
      ? "<li>Belum ada lab yang selesai. Mulai dari katalog di atas, yang pemula saja dulu.</li>"
      : progress.completed
          .map((id) => {
            const lab = LABS.find((l) => l.id === id);
            return lab ? `<li>${esc(lab.title)} <span class="fineprint">(${lab.xp} XP)</span></li>` : "";
          })
          .join("");
}

function renderAll(): void {
  renderPaths();
  renderLabs();
  renderLevelMap();
  renderDashboard();
}

// ---------- Pasang interaksi ----------

document.querySelector("#filters")!.addEventListener("input", renderLabs);
document.querySelector("#filters")!.addEventListener("submit", (e) => e.preventDefault());
document.querySelector("#quiz-topic")!.addEventListener("change", () => {
  quizIndex = 0;
  hintIndex = 0;
  renderQuiz();
});
document.querySelector("#period-monthly")!.addEventListener("click", () => {
  period = "bulanan";
  renderPricing();
});
document.querySelector("#period-yearly")!.addEventListener("click", () => {
  period = "tahunan";
  renderPricing();
});
document.querySelector("#reset-progress")!.addEventListener("click", () => {
  progress = emptyProgress();
  saveProgress();
  renderAll();
  document.querySelector("#reset-note")!.textContent =
    "Progres sudah direset. XP kembali ke nol, lab bisa dikerjakan ulang.";
});

renderAll();
renderQuiz();
renderPlayground();
renderPricing();
