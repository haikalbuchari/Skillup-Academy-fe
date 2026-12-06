import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthMahasiswa } from "../hooks/useAuthMahasiswa";
import ErrMsg from "../components/ErrMsg";

const KOSONG = { nama: "", email: "", password: "" };

export default function LoginMahasiswa() {
  const [mode, setMode] = useState("masuk");
  const [v, setV] = useState(KOSONG);
  const [err, setErr] = useState({});
  const [pesan, setPesan] = useState("");
  const { login, daftar, loginDemo } = useAuthMahasiswa();
  const navigate = useNavigate();

  const ubah = (k) => (e) => {
    setV((s) => ({ ...s, [k]: e.target.value }));
    setErr((s) => ({ ...s, [k]: "" }));
    setPesan("");
  };

  const pindahMode = (m) => {
    setMode(m);
    setV(KOSONG);
    setErr({});
    setPesan("");
  };

  const submit = async (e) => {
    e.preventDefault();
    const hasil = await (mode === "masuk" ? login(v) : daftar(v));
    if (!hasil.ok) {
      setPesan("");
      setErr({ umum: hasil.error });
      return;
    }
    navigate("/dashboard-mahasiswa", { replace: true });
  };

  const demo = () => {
    const hasil = loginDemo();
    if (!hasil.ok) {
      setErr({ umum: hasil.error });
      return;
    }
    navigate("/dashboard-mahasiswa", { replace: true });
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
          <p className="kicker mb-3">Masuk Mahasiswa</p>
          <h1 className="text-3xl font-extrabold tracking-tight">
            {mode === "masuk" ? "Selamat datang kembali." : "Buat akun mahasiswa."}
          </h1>
          <p className="mt-2 text-sm text-ink/65">
            {mode === "masuk"
              ? "Masuk untuk melihat kelas yang kamu ikuti, progres, dan tugas."
              : "Daftar untuk mulai mengikuti kelas Skillup Academy."}
          </p>

          <div className="card mt-8 p-6 md:p-8">
            <div className="mb-6 flex border border-line" role="tablist" aria-label="Mode masuk">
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
                <div>
                  <label className="label" htmlFor="mhs-nama">
                    Nama Lengkap
                  </label>
                  <input
                    id="mhs-nama"
                    name="nama"
                    type="text"
                    className="input"
                    placeholder="Nama sesuai identitas"
                    autoComplete="name"
                    required
                    aria-invalid={err.nama ? "true" : undefined}
                    aria-describedby="err-mhs-nama"
                    value={v.nama}
                    onChange={ubah("nama")}
                  />
                  <ErrMsg id="err-mhs-nama" pesan={err.nama} />
                </div>
              )}

              <div>
                <label className="label" htmlFor="mhs-email">
                  Email
                </label>
                <input
                  id="mhs-email"
                  name="email"
                  type="email"
                  className="input"
                  placeholder="nama@email.com"
                  autoComplete="email"
                  required
                  aria-invalid={err.email ? "true" : undefined}
                  aria-describedby="err-mhs-email"
                  value={v.email}
                  onChange={ubah("email")}
                />
                <ErrMsg id="err-mhs-email" pesan={err.email} />
              </div>

              <div>
                <label className="label" htmlFor="mhs-password">
                  Password
                </label>
                <input
                  id="mhs-password"
                  name="password"
                  type="password"
                  className="input"
                  placeholder="Minimal 6 karakter"
                  autoComplete={mode === "masuk" ? "current-password" : "new-password"}
                  required
                  aria-invalid={err.password ? "true" : undefined}
                  aria-describedby="helper-mhs-password err-mhs-password"
                  value={v.password}
                  onChange={ubah("password")}
                />
                <span className="helper" id="helper-mhs-password">
                  Minimal 6 karakter.
                </span>
                <ErrMsg id="err-mhs-password" pesan={err.password} />
              </div>

              <ErrMsg id="err-mhs-umum" pesan={err.umum} />

              <div className="flex flex-wrap items-center gap-4 border-t border-line pt-5">
                <button type="submit" className="btn btn-primary">
                  {mode === "masuk" ? "Masuk" : "Daftar & Masuk"}
                </button>
                <p className="font-mono text-[11px] uppercase tracking-wider text-ink/45">
                  Autentikasi simulasi
                </p>
              </div>

              {pesan && (
                <p className="border border-brand/40 bg-brand/10 p-4 text-sm font-medium text-brand" role="status">
                  {pesan}
                </p>
              )}
            </form>

            <div className="mt-6 border-t border-line pt-5">
              <button type="button" className="btn btn-ghost w-full" onClick={demo}>
                Masuk sebagai mahasiswa demo
              </button>
              <p className="helper mt-3">
                Akun demo: <span className="font-mono">demo@skillup.academy</span> · password{" "}
                <span className="font-mono">demopassword</span>
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
