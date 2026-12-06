import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { KELAS, kelasDariId } from "../data/kelas";
import { mentorDariId, inisial } from "../data/mentor";
import { kategoriDariSlug } from "../data/kategori";
import { formatRupiah } from "../utils/validasi";
import { jadwalKelas, tugasKelas } from "../utils/jadwal";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useAuthMahasiswa } from "../hooks/useAuthMahasiswa";

const KEY_PENDAFTARAN = "skillup:pendaftaran-kelas";
const KEY_PROGRES = "skillup:progres-mahasiswa";

const PROGRES_KOSONG = { pertemuanSelesai: 0, materiSelesai: [], tugasSelesai: [] };

const progresUntuk = (progres, id) => progres[id] || PROGRES_KOSONG;

const persen = (selesai, total) => (total > 0 ? Math.round((selesai / total) * 100) : 0);

export default function DashboardMahasiswa() {
  const { sesi, logout } = useAuthMahasiswa();
  const [pendaftaran, setPendaftaran] = useLocalStorage(KEY_PENDAFTARAN, []);
  const [progres, setProgres] = useLocalStorage(KEY_PROGRES, {});
  const [idAktif, setIdAktif] = useState(null);

  const enrolled = useMemo(
    () =>
      pendaftaran
        .map((p) => ({ ...p, kelas: kelasDariId(p.idKelas) }))
        .filter((p) => p.kelas),
    [pendaftaran]
  );

  const aktif = enrolled.filter((p) => p.status === "diterima");
  const menunggu = enrolled.filter((p) => p.status !== "diterima");

  const totalPertemuan = aktif.reduce((n, p) => n + p.kelas.pertemuan, 0);
  const totalSelesai = aktif.reduce(
    (n, p) => n + progresUntuk(progres, p.idKelas).pertemuanSelesai,
    0
  );
  const rataProgres = persen(totalSelesai, totalPertemuan);

  const tugasBelum = aktif.reduce((n, p) => {
    const t = tugasKelas(p.kelas);
    const s = progresUntuk(progres, p.idKelas).tugasSelesai;
    return n + t.filter((x) => !s.includes(x.id)).length;
  }, 0);

  const pilih = (id) => setIdAktif((prev) => (prev === id ? null : id));

  const ubahProgres = (idKelas, fn) =>
    setProgres((s) => {
      const lama = progresUntuk(s, idKelas);
      return { ...s, [idKelas]: fn(lama) };
    });

  const tambahPertemuan = (kelas) =>
    ubahProgres(kelas.id, (p) => ({
      ...p,
      pertemuanSelesai: Math.min(kelas.pertemuan, p.pertemuanSelesai + 1),
    }));

  const resetPertemuan = (idKelas) =>
    ubahProgres(idKelas, (p) => ({ ...p, pertemuanSelesai: 0 }));

  const toggleMateri = (idKelas, idx) =>
    ubahProgres(idKelas, (p) => ({
      ...p,
      materiSelesai: p.materiSelesai.includes(idx)
        ? p.materiSelesai.filter((i) => i !== idx)
        : [...p.materiSelesai, idx],
    }));

  const toggleTugas = (idKelas, tid) =>
    ubahProgres(idKelas, (p) => ({
      ...p,
      tugasSelesai: p.tugasSelesai.includes(tid)
        ? p.tugasSelesai.filter((i) => i !== tid)
        : [...p.tugasSelesai, tid],
    }));

  const muatDemo = () => {
    setPendaftaran((list) => {
      const ada = new Set(list.map((p) => Number(p.idKelas)));
      const contoh = [2, 3]
        .filter((id) => !ada.has(id))
        .map((id) => {
          const k = kelasDariId(id);
          return {
            kode: `DEMO-${id}`,
            dibuat: new Date().toISOString(),
            nama: sesi?.nama || "Mahasiswa Demo",
            email: sesi?.email || "demo@skillup.academy",
            noHp: "08000000000",
            idKelas: k.id,
            namaKelas: k.nama,
            metode: "qris",
            catatan: "Contoh data demo",
            totalBayar: k.harga,
            status: "diterima",
          };
        });
      return [...contoh, ...list];
    });
  };

  const kelasTerpilih = enrolled.find((p) => p.idKelas === idAktif) || null;
  const progresTerpilih = progresUntuk(progres, idAktif);

  return (
    <div className="min-h-screen bg-paper font-sans text-ink antialiased">
      <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur">
        <div className="container-x flex h-16 items-center justify-between">
          <Link to="/" className="flex items-baseline gap-2">
            <span className="text-lg font-extrabold tracking-tight">SKILLUP</span>
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-ink/50">Academy</span>
          </Link>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold leading-tight">{sesi?.nama}</p>
              <p className="font-mono text-[11px] text-ink/50">{sesi?.email}</p>
            </div>
            <span
              className="hidden h-9 w-9 items-center justify-center bg-ink font-mono text-xs font-bold text-paper sm:inline-flex"
              aria-hidden="true"
            >
              {inisial(sesi?.nama || "M")}
            </span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={logout}>
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main id="konten" className="container-x py-10 md:py-14">
        <p className="kicker mb-3">06 — Dashboard Mahasiswa</p>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
              Selamat datang kembali, {sesi?.nama?.split(" ")[0] || "Mahasiswa"}.
            </h1>
            <p className="mt-2 max-w-xl text-sm text-ink/65">
              Pantau kelas yang kamu ikuti, progres pertemuan, materi, dan tugas dalam satu tempat.
            </p>
          </div>
          <p className="font-mono text-xs uppercase tracking-wider text-ink/50">
            Sesi aktif sejak {sesi?.masukPada ? new Date(sesi.masukPada).toLocaleDateString("id-ID") : "—"}
          </p>
        </div>

        <div className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-3">
          <div className="bg-ink p-6">
            <p className="stat-num">{String(aktif.length + menunggu.length).padStart(2, "0")}</p>
            <p className="stat-label">Kelas diikuti</p>
          </div>
          <div className="bg-ink p-6">
            <p className="stat-num">{String(rataProgres).padStart(2, "0")}%</p>
            <p className="stat-label">Rata-rata progres</p>
          </div>
          <div className="bg-ink p-6">
            <p className="stat-num">{String(tugasBelum).padStart(2, "0")}</p>
            <p className="stat-label">Tugas belum selesai</p>
          </div>
        </div>

        {enrolled.length === 0 ? (
          <div className="mt-10 border border-line bg-white p-8 md:p-12">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-ink/45">Belum ada kelas</p>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight">
              Kamu belum terdaftar di kelas mana pun.
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink/65">
              Jelajahi katalog, pilih kelas yang sesuai minatmu, lalu kirim formulir pendaftaran. Setelah
              pengelola menerima, kelas akan muncul di sini.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/#daftar-kelas" className="btn btn-primary">
                Jelajahi Katalog Kelas
              </Link>
              <button type="button" className="btn btn-ghost" onClick={muatDemo}>
                Muat contoh data demo
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
            <section aria-labelledby="judul-kelas">
              <div className="mb-4 flex items-end justify-between gap-3">
                <h2 id="judul-kelas" className="text-xl font-extrabold tracking-tight">
                  Kelas saya
                </h2>
                <p className="font-mono text-[11px] uppercase tracking-wider text-ink/50">
                  {enrolled.length} terdaftar
                </p>
              </div>

              <ul className="space-y-4">
                {enrolled.map((p) => {
                  const k = p.kelas;
                  const mentor = mentorDariId(k.mentorId);
                  const kat = kategoriDariSlug(k.kategori);
                  const pr = progresUntuk(progres, k.id);
                  const pAktif = p.status === "diterima";
                  const pct = persen(pr.pertemuanSelesai, k.pertemuan);
                  const dipilih = idAktif === k.id;

                  return (
                    <li key={p.kode}>
                      <button
                        type="button"
                        onClick={() => pilih(k.id)}
                        aria-expanded={dipilih}
                        className={`w-full border p-5 text-left transition-colors ${
                          dipilih ? "border-ink bg-white" : "border-line bg-white hover:bg-paper"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-mono text-[11px] uppercase tracking-wider text-ink/50">
                              {kat?.nama || k.kategori}
                            </p>
                            <h3 className="mt-1 font-bold leading-snug">{k.nama}</h3>
                            <p className="mt-1 text-sm text-ink/65">
                              Mentor: <span className="font-semibold text-ink">{mentor?.nama || "—"}</span>
                            </p>
                          </div>
                          <span
                            className={`chip shrink-0 ${
                              pAktif ? "border-brand/40 text-brand" : "border-accent/50 text-accent"
                            }`}
                          >
                            {pAktif ? "Aktif" : "Menunggu"}
                          </span>
                        </div>

                        <div className="mt-4">
                          <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-ink/55">
                            <span>
                              Pertemuan {pr.pertemuanSelesai}/{k.pertemuan}
                            </span>
                            <span>{pct}%</span>
                          </div>
                          <div
                            className="mt-1.5 h-2 w-full bg-line"
                            role="progressbar"
                            aria-valuenow={pct}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-label={`Progres ${k.nama}`}
                          >
                            <div
                              className="h-full bg-brand transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-ink/45">
                          <span>
                            {k.level} · {k.format} · {k.pertemuan} pertemuan
                          </span>
                          <span>{dipilih ? "Tutup detail" : "Buka detail"}</span>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section aria-labelledby="judul-detail" className="lg:sticky lg:top-24 lg:self-start">
              {!kelasTerpilih ? (
                <div className="border border-line bg-white p-6">
                  <p className="font-mono text-xs uppercase tracking-[0.2em] text-ink/45">Detail kelas</p>
                  <h2 id="judul-detail" className="mt-2 text-xl font-extrabold tracking-tight">
                    Pilih satu kelas
                  </h2>
                  <p className="mt-2 text-sm text-ink/65">
                    Klik salah satu kelas di samping untuk melihat jadwal, materi, dan tugasnya.
                  </p>
                </div>
              ) : (
                <DetailKelas
                  pendaftaran={kelasTerpilih}
                  progres={progresTerpilih}
                  onPertemuan={() => tambahPertemuan(kelasTerpilih.kelas)}
                  onReset={() => resetPertemuan(kelasTerpilih.idKelas)}
                  onMateri={(idx) => toggleMateri(kelasTerpilih.idKelas, idx)}
                  onTugas={(tid) => toggleTugas(kelasTerpilih.idKelas, tid)}
                />
              )}
            </section>
          </div>
        )}
      </main>

      <footer className="border-t border-line">
        <div className="container-x flex flex-wrap items-center justify-between gap-3 py-6 font-mono text-[11px] uppercase tracking-wider text-ink/45">
          <span>Skillup Academy · Dashboard Mahasiswa</span>
          <Link to="/" className="hover:text-ink">
            Kembali ke beranda
          </Link>
        </div>
      </footer>
    </div>
  );
}

function DetailKelas({ pendaftaran, progres, onPertemuan, onReset, onMateri, onTugas }) {
  const k = pendaftaran.kelas;
  const mentor = mentorDariId(k.mentorId);
  const kat = kategoriDariSlug(k.kategori);
  const jadwal = jadwalKelas(k);
  const tugas = tugasKelas(k);
  const pAktif = pendaftaran.status === "diterima";
  const pct = persen(progres.pertemuanSelesai, k.pertemuan);

  return (
    <div className="border border-ink bg-white">
      <div className="border-b border-line bg-ink p-6 text-paper">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-paper/50">
          {kat?.nama || k.kategori} · {k.level}
        </p>
        <h2 id="judul-detail" className="mt-2 text-xl font-extrabold leading-snug tracking-tight">
          {k.nama}
        </h2>
        <p className="mt-2 text-sm text-paper/70">
          Mentor {mentor?.nama} · {formatRupiah(k.harga)} · {k.durasi} jam
        </p>
        <div className="mt-4">
          <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-paper/60">
            <span>
              Pertemuan {progres.pertemuanSelesai}/{k.pertemuan}
            </span>
            <span>{pct}%</span>
          </div>
          <div className="mt-1.5 h-2 w-full bg-paper/20">
            <div className="h-full bg-accent transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-accent btn-sm"
            onClick={onPertemuan}
            disabled={!pAktif || progres.pertemuanSelesai >= k.pertemuan}
          >
            +1 Pertemuan Selesai
          </button>
          <button type="button" className="btn btn-ghost btn-sm border-paper/40 text-paper hover:bg-paper hover:text-ink" onClick={onReset}>
            Reset
          </button>
        </div>
        {!pAktif && (
          <p className="mt-3 border border-accent/50 bg-accent/15 px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-accent">
            Menunggu konfirmasi pengelola
          </p>
        )}
      </div>

      <div className="grid gap-px bg-line md:grid-cols-2">
        <div className="bg-white p-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink/45">Jadwal</p>
          <ul className="mt-3 space-y-2">
            {jadwal.map((j) => (
              <li key={j} className="border border-line bg-paper/60 px-3 py-2 text-sm">
                {j}
              </li>
            ))}
          </ul>
          <p className="mt-3 font-mono text-[11px] uppercase tracking-wider text-ink/45">
            Pendaftaran {pendaftaran.kode}
          </p>
        </div>

        <div className="bg-white p-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink/45">
            Materi ({progres.materiSelesai.length}/{k.materi.length})
          </p>
          <ul className="mt-3 space-y-2">
            {k.materi.map((m, idx) => {
              const selesai = progres.materiSelesai.includes(idx);
              return (
                <li key={m}>
                  <label
                    className={`flex cursor-pointer items-start gap-2.5 border px-3 py-2 text-sm transition-colors ${
                      selesai ? "border-brand/40 bg-brand/10" : "border-line bg-paper/60 hover:bg-paper"
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[#0f766e]"
                      checked={selesai}
                      disabled={!pAktif}
                      onChange={() => onMateri(idx)}
                    />
                    <span className={selesai ? "text-ink/50 line-through" : ""}>{m}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="border-t border-line p-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink/45">Tugas</p>
        <ul className="mt-3 space-y-2">
          {tugas.map((t) => {
            const selesai = progres.tugasSelesai.includes(t.id);
            return (
              <li key={t.id}>
                <label
                  className={`flex cursor-pointer items-start gap-2.5 border px-3 py-2.5 transition-colors ${
                    selesai ? "border-brand/40 bg-brand/10" : "border-line bg-white hover:bg-paper"
                  }`}
                >
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#0f766e]"
                    checked={selesai}
                    disabled={!pAktif}
                    onChange={() => onTugas(t.id)}
                  />
                  <span className="flex-1">
                    <span className={`block text-sm font-semibold ${selesai ? "text-ink/50 line-through" : ""}`}>
                      {t.judul}
                    </span>
                    <span className="mt-0.5 block font-mono text-[11px] uppercase tracking-wider text-ink/45">
                      {t.tenggat}
                    </span>
                  </span>
                  <span className={`chip shrink-0 ${selesai ? "border-brand/40 text-brand" : ""}`}>
                    {selesai ? "Selesai" : "Belum"}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
