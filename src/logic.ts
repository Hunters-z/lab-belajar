// Logika murni LabBelajar. Semua fungsi di sini tidak menyentuh DOM,
// jadi gampang dites. Terminalnya simulasi lokal dengan daftar perintah
// yang diizinkan. Tidak ada perintah yang benar-benar dijalankan di mesin.

export type Level = "Pemula" | "Menengah" | "Lanjutan";

export interface Lab {
  id: string;
  title: string;
  category: string;
  level: Level;
  minutes: number;
  xp: number;
  summary: string;
  goals: string[];
  steps: string[];
  requiredCommands: string[];
  mission: string;
}

export interface PathNode {
  name: string;
  labId?: string;
}

export interface LearningPath {
  id: string;
  title: string;
  blurb: string;
  nodes: PathNode[];
}

export interface Project {
  id: string;
  title: string;
  category: string;
  level: Level;
  minutes: number;
  summary: string;
  outcome: string;
}

export interface QuizQuestion {
  id: string;
  topic: string;
  question: string;
  options: string[];
  answer: number;
  hints: string[];
  explain: string;
}

export interface Progress {
  xp: number;
  completed: string[];
  streak: number;
}

export function emptyProgress(): Progress {
  return { xp: 0, completed: [], streak: 0 };
}

export function parseProgress(raw: string | null): Progress {
  if (!raw) return emptyProgress();
  try {
    const data = JSON.parse(raw) as Partial<Progress>;
    return {
      xp: typeof data.xp === "number" && data.xp >= 0 ? data.xp : 0,
      completed: Array.isArray(data.completed)
        ? data.completed.filter((x): x is string => typeof x === "string")
        : [],
      streak: typeof data.streak === "number" && data.streak >= 0 ? data.streak : 0,
    };
  } catch {
    return emptyProgress();
  }
}

// ---------- Terminal simulasi (whitelist) ----------

export interface TerminalContext {
  user: string;
  home: string;
  mission: string;
  files?: string[];
}

export interface CommandResult {
  ok: boolean;
  output: string[];
  clear?: boolean;
  command: string;
}

export const ALLOWED_COMMANDS = [
  "help",
  "pwd",
  "ls",
  "cat misi.txt",
  "whoami",
  "echo",
  "clear",
] as const;

export function runCommand(input: string, ctx: TerminalContext): CommandResult {
  const command = input.trim().replace(/\s+/g, " ");
  if (!command) return { ok: true, output: [], command };

  const [head, ...rest] = command.split(" ");
  const files = ctx.files ?? ["misi.txt", "catatan.md", "latihan/"];

  switch (head) {
    case "help":
      return {
        ok: true,
        command,
        output: [
          "Perintah yang bisa dipakai di simulasi ini:",
          "  help          lihat daftar ini",
          "  pwd           folder yang sedang dibuka",
          "  ls            isi folder",
          "  cat misi.txt  baca file misi",
          "  whoami        nama pengguna simulasi",
          "  echo <teks>   cetak teks",
          "  clear         bersihkan layar",
        ],
      };
    case "pwd":
      return { ok: true, command, output: [ctx.home] };
    case "whoami":
      return { ok: true, command, output: [ctx.user] };
    case "ls":
      return { ok: true, command, output: [files.join("  ")] };
    case "cat":
      if (rest.join(" ") === "misi.txt") {
        return { ok: true, command, output: ctx.mission.split("\n") };
      }
      return {
        ok: false,
        command,
        output: ["Di simulasi ini yang bisa dibaca cuma misi.txt. Coba: cat misi.txt"],
      };
    case "echo":
      return { ok: true, command, output: [rest.join(" ")] };
    case "clear":
      return { ok: true, command, output: [], clear: true };
    default:
      return {
        ok: false,
        command,
        output: [
          `Perintah "${head}" tidak dikenal di simulasi ini. Ketik help untuk lihat yang bisa dipakai.`,
        ],
      };
  }
}

// ---------- Cek tugas lab ----------

export interface TaskCheck {
  done: boolean;
  missing: string[];
}

export function checkTask(
  lab: Lab,
  doneSteps: boolean[],
  commandHistory: string[],
): TaskCheck {
  const missing: string[] = [];
  lab.steps.forEach((step, i) => {
    if (!doneSteps[i]) missing.push(`Langkah belum dicentang: ${step}`);
  });
  const ran = new Set(commandHistory.map((c) => c.trim().replace(/\s+/g, " ")));
  for (const required of lab.requiredCommands) {
    const hit = [...ran].some(
      (c) => c === required || c.startsWith(required + " "),
    );
    if (!hit) missing.push(`Perintah belum dijalankan: ${required}`);
  }
  return { done: missing.length === 0, missing };
}

// ---------- Katalog ----------

export function filterLabs(
  labs: Lab[],
  query: string,
  category: string,
  level: string,
): Lab[] {
  const q = query.trim().toLowerCase();
  return labs.filter((lab) => {
    if (category !== "Semua" && lab.category !== category) return false;
    if (level !== "Semua" && lab.level !== level) return false;
    if (!q) return true;
    const haystack = `${lab.title} ${lab.summary} ${lab.category}`.toLowerCase();
    return haystack.includes(q);
  });
}

// ---------- Progres, XP, level ----------

export function completeLab(progress: Progress, lab: Lab): Progress {
  if (progress.completed.includes(lab.id)) return progress;
  return {
    xp: progress.xp + lab.xp,
    completed: [...progress.completed, lab.id],
    streak: Math.max(progress.streak, 1),
  };
}

export const LEVEL_XP = [0, 100, 250, 500, 900, 1400];

export function levelFromXp(xp: number): number {
  let level = 0;
  LEVEL_XP.forEach((need, i) => {
    if (xp >= need) level = i;
  });
  return Math.min(level, 5);
}

export function pathProgress(path: LearningPath, progress: Progress): number {
  const linked = path.nodes.filter((n) => n.labId);
  if (linked.length === 0) return 0;
  const done = linked.filter((n) => progress.completed.includes(n.labId!)).length;
  return Math.round((done / linked.length) * 100);
}

// ---------- Tutor kuis ----------

export function checkQuiz(question: QuizQuestion, answerIndex: number): boolean {
  return answerIndex === question.answer;
}

export function hintFor(question: QuizQuestion, hintIndex: number): string {
  if (question.hints.length === 0) return "Belum ada petunjuk untuk soal ini.";
  const i = Math.min(Math.max(hintIndex, 0), question.hints.length - 1);
  return question.hints[i];
}

// ---------- Harga contoh ----------

export type PlanId = "gratis" | "pro";
export type Period = "bulanan" | "tahunan";

// Angka contoh untuk project pribadi. Tahunan dihitung per bulan.
const PRICES: Record<PlanId, Record<Period, number>> = {
  gratis: { bulanan: 0, tahunan: 0 },
  pro: { bulanan: 49000, tahunan: 39000 },
};

export function priceFor(plan: PlanId, period: Period): number {
  return PRICES[plan][period];
}

export function formatRupiah(n: number): string {
  return "Rp" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
