const SLOT = [
  { hari: "Senin", jam: "19.00–21.00" },
  { hari: "Selasa", jam: "19.00–21.00" },
  { hari: "Rabu", jam: "20.00–22.00" },
  { hari: "Kamis", jam: "19.00–21.00" },
  { hari: "Jumat", jam: "16.00–18.00" },
  { hari: "Sabtu", jam: "09.00–11.00" },
  { hari: "Sabtu", jam: "13.00–15.00" },
  { hari: "Minggu", jam: "10.00–12.00" },
];

const LABEL_FORMAT = { online: "Online", offline: "Offline", hybrid: "Hybrid" };

/** Jadwal mock deterministik: 2 slot per minggu dipilih dari id kelas. */
export function jadwalKelas(kelas) {
  if (!kelas) return [];
  const a = SLOT[kelas.id % SLOT.length];
  const b = SLOT[(kelas.id + 3) % SLOT.length];
  const format = LABEL_FORMAT[kelas.format] || kelas.format;
  const unik = [a, b].filter((s, i, arr) => arr.findIndex((x) => x.hari === s.hari && x.jam === s.jam) === i);
  return unik.map((s) => `${s.hari}, ${s.jam} · ${format}`);
}

/** 3 tugas deterministik per kelas, diturunkan dari daftar materi. */
export function tugasKelas(kelas) {
  if (!kelas) return [];
  const materi = kelas.materi || [];
  return [0, 1, 2].map((i) => ({
    id: `t${i + 1}`,
    judul: `Tugas ${i + 1}: ${materi[i] || "Latihan mandiri"}`,
    tenggat: `H+${(i + 1) * 7} dari pertemuan ${Math.min(kelas.pertemuan, i * 3 + 1)}`,
  }));
}
