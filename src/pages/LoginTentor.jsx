import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MENTOR } from "../data/mentor";
import { useAuthTentor } from "../hooks/useAuthTentor";
import ErrMsg from "../components/ErrMsg";

const KOSONG = { nama: "", email: "", password: "", mentorId: "" };

export default function LoginTentor() {
  const [mode, setMode] = useState("masuk");
  const [v, setV] = useState(KOSONG);
  const [err, setErr] = useState({});
  const { login, daftar, loginDemo } = useAuthTentor();
  const navigate = useNavigate();

  const ubah = (k) => (e) => {
    setV((s) => ({ ...s, [k]: e.target.value }));
    setErr((s) => ({ ...s, [k]: "" }));
  };

  const pindahMode = (m) => {
    setMode(m);
    setV(KOSONG);
    setErr({});
  };

  const submit = async (e) => {
    e.preventDefault();
    const hasil = await (mode === "masuk" ? login(v) : daftar(v));
    if (!hasil.ok) {
      setErr({ umum: hasil.error });
      return;
    }
    navigate("/dashboard-tentor", { replace: true });
  };

  const demo = () => {
    const hasil = loginDemo();
    if (!hasil.ok) {
      setErr({ umum: hasil.error });
      return;
    }
    navigate("/dashboard-tentor", { replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper font-sans text-ink antialiased">
      <header className="border-b border-line">
        <div className="container-x flex h-16 items-center justify-between">
          <Link to="/" className="flex items-baseline gap-2">
            <span className="text-lg font-extrabold tracking-tight">SKILLUP</span>
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-ink/50">Academy</span>
          </Link>
          <Link to="/" className="btn btn-ghost btn-sm">
            Kembali ke Beranda
          </Link>
        </div>
      </header>

      <main id="konten" className="flex flex-1 items-center justify-center px-5 py-12">
        <div className="w-full max-w-md">
          <p className="kicker mb-3">Masuk Tentor</p>
          <h1 className="text-3xl font-extrabold tracking-tight">
            {mode === "masuk" ? "Ruang tentor." : "Daftar jadi tentor."}
          </h1>
          <p className="mt-2 text-sm text-ink/65">
            {mode === "masuk"
              ? "Kelola kelas yang kamu ampu, tinjau pendaftaran, dan pantau progres mahasiswa."
              : "Daftarkan diri sebagai tentor, lalu kelola kelas dari dashboard."}
          </p>

          <div className="card mt-8 p-6 md:p-8">
            <div className="mb-6 flex border border-line" role="tablist" aria-label="Mode masuk tentor">
              <button
                type="button"
                role="tab"
                aria-selected={mode === "masuk"}
                className={`flex-1 px-4 py-2.5 text-sm font-semibold transition-colors ${
                  mode === "masuk" ? "bg-ink text-paper" : "bg-white text-ink/60 hover:text-ink"
                }`}
                onClick={() => pindahMode("masuk")}
              >
                Masuk
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "daftar"}
                className={`flex-1 px-4 py-2.5 text-sm font-semibold transition-colors ${
                  mode === "daftar" ? "bg-ink text-paper" : "bg-white text-ink/60 hover:text-ink"
                }`}
                onClick={() => pindahMode("daftar")}
              >
                Daftar
              </button>
            </div>

            <form onSubmit={submit} className="grid gap-5" noValidate>
              {mode === "daftar" && (
                <>
                  <div>
                    <label className="label" htmlFor="ttr-nama">
                      Nama Lengkap
                    </label>
                    <input
                      id="ttr-nama"
                      name="nama"
                      type="text"
                      className="input"
                      placeholder="Nama sesuai identitas"
                      autoComplete="name"
                      required
                      aria-invalid={err.nama ? "true" : undefined}
                      aria-describedby="err-ttr-nama"
                      value={v.nama}
                      onChange={ubah("nama")}
                    />
                    <ErrMsg id="err-ttr-nama" pesan={err.nama} />
                  </div>

                  <div>
                    <label className="label" htmlFor="ttr-mentor">
                      Identitas Mentor
                    </label>
                    <select
                      id="ttr-mentor"
                      name="mentorId"
                      className="input"
                      required
                      aria-invalid={err.mentorId ? "true" : undefined}
                      aria-describedby="err-ttr-mentor helper-ttr-mentor"
                      value={v.mentorId}
                      onChange={ubah("mentorId")}
                    >
                      <option value="">Pilih profil mentor</option>
                      {MENTOR.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.nama} — {m.bidang}
                        </option>
                      ))}
                    </select>
                    <span className="helper" id="helper-ttr-mentor">
                      Profil ini menentukan kelas yang akan kamu ampu.
                    </span>
                    <ErrMsg id="err-ttr-mentor" pesan={err.mentorId} />
                  </div>
                </>
              )}

              <div>
                <label className="label" htmlFor="ttr-email">
                  Email
                </label>
                <input
                  id="ttr-email"
                  name="email"
                  type="email"
                  className="input"
                  placeholder="nama@email.com"
                  autoComplete="email"
                  required
                  aria-invalid={err.email ? "true" : undefined}
                  aria-describedby="err-ttr-email"
                  value={v.email}
                  onChange={ubah("email")}
                />
                <ErrMsg id="err-ttr-email" pesan={err.email} />
              </div>

              <div>
                <label className="label" htmlFor="ttr-password">
                  Password
                </label>
                <input
                  id="ttr-password"
                  name="password"
                  type="password"
                  className="input"
                  placeholder="Minimal 6 karakter"
                  autoComplete={mode === "masuk" ? "current-password" : "new-password"}
                  required
                  aria-invalid={err.password ? "true" : undefined}
                  aria-describedby="helper-ttr-password err-ttr-password"
                  value={v.password}
                  onChange={ubah("password")}
                />
                <span className="helper" id="helper-ttr-password">
                  Minimal 6 karakter.
                </span>
                <ErrMsg id="err-ttr-password" pesan={err.password} />
              </div>

              <ErrMsg id="err-ttr-umum" pesan={err.umum} />

              <div className="flex flex-wrap items-center gap-4 border-t border-line pt-5">
                <button type="submit" className="btn btn-primary">
                  {mode === "masuk" ? "Masuk" : "Daftar & Masuk"}
                </button>
                <p className="font-mono text-[11px] uppercase tracking-wider text-ink/45">
                  Autentikasi simulasi
                </p>
              </div>
            </form>

            <div className="mt-6 border-t border-line pt-5">
              <button type="button" className="btn btn-ghost w-full" onClick={demo}>
                Masuk sebagai tentor demo
              </button>
              <p className="helper mt-3">
                Akun demo: <span className="font-mono">tentor@skillup.academy</span> · password{" "}
                <span className="font-mono">demopassword</span>
              </p>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-ink/60">
            Mahasiswa?{" "}
            <Link to="/login" className="font-semibold text-brand hover:underline">
              Masuk di sini
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
