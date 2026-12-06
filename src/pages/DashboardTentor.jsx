import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { KELAS, kelasDariId } from "../data/kelas";
import { kategoriDariSlug } from "../data/kategori";
import { mentorDariId, inisial } from "../data/mentor";
import { formatRupiah } from "../utils/validasi";
import { jadwalKelas } from "../utils/jadwal";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useAuthTentor } from "../hooks/useAuthTentor";

const KEY_PENDAFTARAN = "skillup:pendaftaran-kelas";
const KEY_PROGRES = "skillup:progres-mahasiswa";

const progresMahasiswa = (progres, idKelas) => progres[idKelas] || { pertemuanSelesai: 0, materiSelesai: [], tugasSelesai: [] };

export default function DashboardTentor() {
  const { sesi, logout } = useAuthTentor();
  const [pendaftaran, setPendaftaran] = useLocalStorage(KEY_PENDAFTARAN, []);
  const [progres] = useLocalStorage(KEY_PROGRES, {});
  const [idAktif, setIdAktif] = useState(null);

  const kelasDiampu = useMemo(
    () => KELAS.filter((k) => k.mentorId === sesi?.mentorId),
    [sesi?.mentorId]
  );

  const pendaftaranKelas = useMemo(() => {
    const idSet = new Set(kelasDiampu.map((k) => k.id));
    return pendaftaran.filter((p) => idSet.has(Number(p.idKelas)));
  }, [pendaftaran, kelasDiampu]);

  const menunggu = pendaftaranKelas.filter((p) => p.status === "menunggu");
  const aktif = pendaftaranKelas.filter((p) => p.status === "diterima");

  const rataProgres = useMemo(() => {
    if (aktif.length === 0) return 0;
    const total = aktif.reduce((n, p) => {
      const k = kelasDariId(p.idKelas);
      const pr = progresMahasiswa(progres, p.idKelas);
      if (!k || k.pertemuan === 0) return n;
      return n + Math.round((pr.pertemuanSelesai / k.pertemuan) * 100);
    }, 0);
    return Math.round(total / aktif.length);
  }, [aktif, progres]);

  const setujui = (kode) =>
    setPendaftaran((list) => list.map((p) => (p.kode === kode ? { ...p, status: "diterima" } : p)));

  const tolak = (kode) =>
    setPendaftaran((list) => list.map((p) => (p.kode === kode ? { ...p, status: "ditolak" } : p)));

  const kelasTerpilih = kelasDiampu.find((k) => k.id === idAktif) || null;
  const mahasiswaKelas = kelasTerpilih
    ? pendaftaranKelas.filter((p) => Number(p.idKelas) === kelasTerpilih.id)
    : [];

  const mentorProfil = sesi?.mentorId ? mentorDariId(sesi.mentorId) : null;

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
              <p className="font-mono text-[11px] text-ink/50">{mentorProfil?.bidang || "Tentor"}</p>
            </div>
            <span
              className="hidden h-9 w-9 items-center justify-center bg-ink font-mono text-xs font-bold text-paper sm:inline-flex"
              aria-hidden="true"
            >
              {inisial(sesi?.nama || "T")}
            </span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={logout}>
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main id="konten" className="container-x py-10 md:py-14">
        <p className="kicker mb-3">07 — Dashboard Tentor</p>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
              Halo, {sesi?.nama?.split(" ")[0] || "Tentor"}.
            </h1>
            <p className="mt-2 max-w-xl text-sm text-ink/65">
              Kelola kelas yang kamu ampu, tinjau pendaftaran masuk, dan pantau progres mahasiswa.
            </p>
          </div>
          <p className="font-mono text-xs uppercase tracking-wider text-ink/50">
            {mentorProfil ? `${mentorProfil.bidang} · ${mentorProfil.pengalamanTahun} th pengalaman` : "Tentor"}
          </p>
        </div>

        <div className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-4">
          <div className="bg-ink p-6">
            <p className="stat-num">{String(kelasDiampu.length).padStart(2, "0")}</p>
            <p className="stat-label">Kelas diampu</p>
          </div>
          <div className="bg-ink p-6">
            <p className="stat-num">{String(aktif.length).padStart(2, "0")}</p>
            <p className="stat-label">Mahasiswa aktif</p>
          </div>
          <div className="bg-ink p-6">
            <p className="stat-num">{String(menunggu.length).padStart(2, "0")}</p>
            <p className="stat-label">Menunggu tinjauan</p>
          </div>
          <div className="bg-ink p-6">
            <p className="stat-num">{String(rataProgres).padStart(2, "0")}%</p>
            <p className="stat-label">Rata-rata progres</p>
          </div>
        </div>

        {menunggu.length > 0 && (
          <section className="mt-10 border border-accent/50 bg-white" aria-labelledby="judul-tinjau">
            <div className="border-b border-line bg-accent/10 px-5 py-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">Perlu tindakan</p>
              <h2 id="judul-tinjau" className="mt-1 text-lg font-extrabold tracking-tight">
                Pendaftaran menunggu konfirmasi ({menunggu.length})
              </h2>
            </div>
            <ul className="divide-y divide-line">
              {menunggu.map((p) => {
                const k = kelasDariId(p.idKelas);
                return (
                  <li key={p.kode} className="flex flex-wrap items-center gap-3 px-5 py-4">
                    <div className="min-w-48 flex-1">
                      <p className="text-sm font-semibold">{p.nama}</p>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-ink/50">
                        {p.kode} · {p.email}
                      </p>
                      <p className="mt-1 text-sm text-ink/65">{p.namaKelas || k?.nama}</p>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => setujui(p.kode)}>
                        Setujui
                      </button>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => tolak(p.kode)}>
                        Tolak
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {kelasDiampu.length === 0 ? (
          <div className="mt-10 border border-line bg-white p-8 md:p-12">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-ink/45">Belum ada kelas</p>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight">
              Profil mentor kamu belum mengampu kelas.
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink/65">
              Kelas akan muncul di sini setelah pengelola menugaskanmu. Sementara itu, kamu tetap bisa
              meninjau pendaftaran pada kelas lain bila ada.
            </p>
            <Link to="/" className="btn btn-primary mt-6">
              Kembali ke Beranda
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
            <section aria-labelledby="judul-kelas-ampu">
              <div className="mb-4 flex items-end justify-between gap-3">
                <h2 id="judul-kelas-ampu" className="text-xl font-extrabold tracking-tight">
                  Kelas saya
                </h2>
                <p className="font-mono text-[11px] uppercase tracking-wider text-ink/50">
                  {kelasDiampu.length} kelas
                </p>
              </div>

              <ul className="space-y-4">
                {kelasDiampu.map((k) => {
                  const kat = kategoriDariSlug(k.kategori);
                  const jumlahMhs = pendaftaranKelas.filter((p) => Number(p.idKelas) === k.id).length;
                  const dipilih = idAktif === k.id;
                  return (
                    <li key={k.id}>
                      <button
                        type="button"
                        onClick={() => setIdAktif((prev) => (prev === k.id ? null : k.id))}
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
                              {k.level} · {k.format} · {k.pertemuan} pertemuan
                            </p>
                          </div>
                          <span className="chip shrink-0">{jumlahMhs} mhs</span>
                        </div>
                        <div className="mt-3 flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-ink/45">
                          <span>{formatRupiah(k.harga)}</span>
                          <span>{dipilih ? "Tutup detail" : "Buka detail"}</span>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section aria-labelledby="judul-detail-tentor" className="lg:sticky lg:top-24 lg:self-start">
              {!kelasTerpilih ? (
                <div className="border border-line bg-white p-6">
                  <p className="font-mono text-xs uppercase tracking-[0.2em] text-ink/45">Detail kelas</p>
                  <h2 id="judul-detail-tentor" className="mt-2 text-xl font-extrabold tracking-tight">
                    Pilih satu kelas
                  </h2>
                  <p className="mt-2 text-sm text-ink/65">
                    Klik kelas di samping untuk melihat jadwal, materi, dan daftar mahasiswanya.
                  </p>
                </div>
              ) : (
                <DetailKelasTentor
                  kelas={kelasTerpilih}
                  mahasiswa={mahasiswaKelas}
                  progres={progres}
                  onSetujui={setujui}
                />
              )}
            </section>
          </div>
        )}
      </main>

      <footer className="border-t border-line">
        <div className="container-x flex flex-wrap items-center justify-between gap-3 py-6 font-mono text-[11px] uppercase tracking-wider text-ink/45">
          <span>Skillup Academy · Dashboard Tentor</span>
          <Link to="/" className="hover:text-ink">
            Kembali ke beranda
          </Link>
        </div>
      </footer>
    </div>
  );
}

function DetailKelasTentor({ kelas, mahasiswa, progres, onSetujui }) {
  const kat = kategoriDariSlug(kelas.kategori);
  const jadwal = jadwalKelas(kelas);
  const mentor = mentorDariId(kelas.mentorId);

  return (
    <div className="border border-ink bg-white">
      <div className="border-b border-line bg-ink p-6 text-paper">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-paper/50">
          {kat?.nama || kelas.kategori} · {kelas.level}
        </p>
        <h2 id="judul-detail-tentor" className="mt-2 text-xl font-extrabold leading-snug tracking-tight">
          {kelas.nama}
        </h2>
        <p className="mt-2 text-sm text-paper/70">
          {mentor?.nama} · {formatRupiah(kelas.harga)} · {kelas.durasi} jam
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {jadwal.map((j) => (
            <span key={j} className="border border-paper/25 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-paper/80">
              {j}
            </span>
          ))}
        </div>
      </div>

      <div className="border-b border-line p-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink/45">
          Materi ajar ({kelas.materi.length})
        </p>
        <ol className="mt-3 space-y-2">
          {kelas.materi.map((m, idx) => (
            <li key={m} className="flex items-start gap-3 border border-line bg-paper/60 px-3 py-2 text-sm">
              <span className="font-mono text-[11px] text-ink/45">{String(idx + 1).padStart(2, "0")}</span>
              <span>{m}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="p-5">
        <div className="flex items-end justify-between gap-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink/45">
            Mahasiswa ({mahasiswa.length})
          </p>
          <p className="font-mono text-[11px] uppercase tracking-wider text-ink/45">
            {mahasiswa.filter((m) => m.status === "diterima").length} aktif
          </p>
        </div>

        {mahasiswa.length === 0 ? (
          <p className="mt-3 border border-line bg-paper/60 px-4 py-6 text-center text-sm text-ink/60">
            Belum ada pendaftar untuk kelas ini.
          </p>
        ) : (
          <ul className="mt-3 space-y-3">
            {mahasiswa.map((p) => {
              const pr = progres[p.idKelas] || { pertemuanSelesai: 0, materiSelesai: [], tugasSelesai: [] };
              const pct =
                kelas.pertemuan > 0 ? Math.round((pr.pertemuanSelesai / kelas.pertemuan) * 100) : 0;
              const menunggu = p.status === "menunggu";
              const ditolak = p.status === "ditolak";
              return (
                <li key={p.kode} className="border border-line bg-white px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">{p.nama}</p>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-ink/50">
                        {p.kode} · {p.email}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`chip ${
                          p.status === "diterima"
                            ? "border-brand/40 text-brand"
                            : ditolak
                              ? "border-danger/40 text-danger"
                              : "border-accent/50 text-accent"
                        }`}
                      >
                        {p.status}
                      </span>
                      {menunggu && (
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => onSetujui(p.kode)}>
                          Setujui
                        </button>
                      )}
                    </div>
                  </div>
                  {!menunggu && !ditolak && (
                    <div className="mt-3">
                      <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-ink/55">
                        <span>
                          Pertemuan {pr.pertemuanSelesai}/{kelas.pertemuan} · Materi{" "}
                          {pr.materiSelesai.length}/{kelas.materi.length}
                        </span>
                        <span>{pct}%</span>
                      </div>
                      <div className="mt-1 h-2 w-full bg-line" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                        <div className="h-full bg-brand transition-all" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )}
                  {ditolak && (
                    <p className="mt-2 font-mono text-[11px] uppercase tracking-wider text-danger">
                      Pendaftaran ditolak
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
