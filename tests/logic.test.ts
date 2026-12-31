import { describe, expect, it } from "vitest";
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
  priceFor,
  runCommand,
  type Lab,
  type QuizQuestion,
} from "../src/logic";
import { LABS, PATHS, PROJECTS } from "../src/data";

const ctx = { user: "pelajar", home: "/home/pelajar", mission: "Baca file ini." };

describe("terminal simulasi whitelist", () => {
  it("help menampilkan daftar perintah", () => {
    const r = runCommand("help", ctx);
    expect(r.ok).toBe(true);
    expect(r.output.join("\n")).toContain("pwd");
    expect(r.output.join("\n")).toContain("cat misi.txt");
  });
  it("pwd, whoami, ls, cat misi.txt", () => {
    expect(runCommand("pwd", ctx).output).toEqual(["/home/pelajar"]);
    expect(runCommand("whoami", ctx).output).toEqual(["pelajar"]);
    expect(runCommand("ls", ctx).output.join(" ")).toContain("misi.txt");
    expect(runCommand("cat misi.txt", ctx).output).toEqual(["Baca file ini."]);
  });
  it("echo mencetak teks sesudahnya", () => {
    expect(runCommand("echo halo dunia", ctx).output).toEqual(["halo dunia"]);
  });
  it("clear memberi sinyal bersihkan layar", () => {
    expect(runCommand("clear", ctx).clear).toBe(true);
  });
  it("perintah di luar whitelist ditolak", () => {
    const r = runCommand("rm -rf /", ctx);
    expect(r.ok).toBe(false);
    expect(r.output.join("\n")).toContain("tidak dikenal");
    expect(runCommand("sudo apt install x", ctx).ok).toBe(false);
    expect(runCommand("cat /etc/passwd", ctx).ok).toBe(false);
  });
  it("input kosong tidak error", () => {
    const r = runCommand("   ", ctx);
    expect(r.ok).toBe(true);
    expect(r.output).toEqual([]);
  });
});

const lab: Lab = {
  id: "uji", title: "Uji", category: "Linux", level: "Pemula",
  minutes: 10, xp: 50, summary: "s", goals: ["g"],
  steps: ["a", "b"], requiredCommands: ["pwd", "ls"], mission: "m",
};

describe("cek tugas lab", () => {
  it("lolos bila semua langkah dan perintah wajib selesai", () => {
    expect(checkTask(lab, [true, true], ["pwd", "ls"]).done).toBe(true);
  });
  it("belum lolos dan menyebut yang kurang", () => {
    const r = checkTask(lab, [true, false], ["pwd"]);
    expect(r.done).toBe(false);
    expect(r.missing.join(" ")).toContain("ls");
  });
});

describe("katalog", () => {
  it("cari dan saring kategori/level", () => {
    expect(filterLabs(LABS, "", "Semua", "Semua").length).toBe(LABS.length);
    const linux = filterLabs(LABS, "", "Linux", "Semua");
    expect(linux.length).toBeGreaterThan(0);
    expect(linux.every((l) => l.category === "Linux")).toBe(true);
    expect(filterLabs(LABS, "zzz-tidak-ada", "Semua", "Semua")).toEqual([]);
    const q = LABS[0].title.split(" ")[0].toLowerCase();
    expect(filterLabs(LABS, q, "Semua", "Semua").length).toBeGreaterThan(0);
  });
  it("data memenuhi jumlah minimum", () => {
    expect(PATHS.length).toBe(6);
    expect(LABS.length).toBeGreaterThanOrEqual(12);
    expect(PROJECTS.length).toBeGreaterThanOrEqual(6);
    expect(PATHS.every((p) => p.nodes.length >= 4)).toBe(true);
  });
});

describe("progres dan XP", () => {
  it("selesai lab menambah XP sekali saja", () => {
    const p1 = completeLab(emptyProgress(), lab);
    expect(p1.xp).toBe(50);
    expect(p1.completed).toEqual(["uji"]);
    const p2 = completeLab(p1, lab);
    expect(p2.xp).toBe(50);
    expect(p2.completed).toEqual(["uji"]);
  });
  it("level 0-5 dari XP", () => {
    expect(levelFromXp(0)).toBe(0);
    expect(levelFromXp(100)).toBe(1);
    expect(levelFromXp(99999)).toBe(5);
  });
  it("parseProgress tahan data rusak", () => {
    expect(parseProgress(null)).toEqual(emptyProgress());
    expect(parseProgress("{rusak")).toEqual(emptyProgress());
    expect(parseProgress('{"xp":70,"completed":["a"],"streak":3}')).toEqual({
      xp: 70, completed: ["a"], streak: 3,
    });
  });
});

const quiz: QuizQuestion = {
  id: "q1", topic: "Linux", question: "Perintah melihat folder saat ini?",
  options: ["ls", "pwd", "cd"], answer: 1,
  hints: ["Petunjuk satu.", "Petunjuk dua."],
  explain: "pwd mencetak folder kerja saat ini.",
};

describe("tutor kuis", () => {
  it("cek jawaban benar dan salah", () => {
    expect(checkQuiz(quiz, 1)).toBe(true);
    expect(checkQuiz(quiz, 0)).toBe(false);
  });
  it("petunjuk bertahap, berhenti di petunjuk terakhir", () => {
    expect(hintFor(quiz, 0)).toContain("Petunjuk satu");
    expect(hintFor(quiz, 5)).toContain("Petunjuk dua");
  });
});

describe("harga contoh", () => {
  it("format rupiah", () => {
    expect(formatRupiah(49000)).toBe("Rp49.000");
    expect(formatRupiah(0)).toBe("Rp0");
  });
  it("tahunan lebih murah per bulan dari bulanan", () => {
    const bulanan = priceFor("pro", "bulanan");
    const tahunanPerBulan = priceFor("pro", "tahunan");
    expect(bulanan).toBeGreaterThan(0);
    expect(tahunanPerBulan).toBeLessThan(bulanan);
    expect(priceFor("gratis", "bulanan")).toBe(0);
    expect(priceFor("gratis", "tahunan")).toBe(0);
  });
});
