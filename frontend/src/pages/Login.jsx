import { useState } from "react";
import { useStore } from "../store/useStore";
import { useNavigate } from "react-router-dom";
import { Lock, User, ArrowRight } from "lucide-react";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const login = useStore((state) => state.login);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        // Simpan token/status di localStorage untuk persistensi manual jika perlu
        localStorage.setItem("bengkel_auth", "true");
        // Panggil fungsi login dari useStore dengan token dan user
        login(data.data.token, data.data.user);
        navigate("/dashboard");
      } else {
        setError(data.message || "Username atau password salah!");
      }
    } catch (err) {
      setError("Gagal terhubung ke server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleLogin} className="space-y-5">
      {error && (
        <div className="rounded bg-red-50 border-l-4 border-red-600 text-red-700 px-4 py-3 text-sm font-semibold">
          {error}
        </div>
      )}

      {/* Username */}
      <div>
        <label className="block text-xs font-black text-slate-900 uppercase tracking-[0.15em] mb-2">
          Username
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <User className="h-4 w-4 text-slate-400" />
          </div>
          <input
            type="text"
            className="rounded block w-full pl-11 pr-4 py-3.5 bg-slate-50 border-2 border-slate-200 text-slate-900 text-sm font-medium placeholder-slate-400 focus:outline-none focus:border-red-600 focus:bg-white transition-all duration-200"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>
      </div>

      {/* Password */}
      <div>
        <label className="block text-xs font-black text-slate-900 uppercase tracking-[0.15em] mb-2">
          Password
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Lock className="h-4 w-4 text-slate-400" />
          </div>
          <input
            type="password"
            className="rounded block w-full pl-11 pr-4 py-3.5 bg-slate-50 border-2 border-slate-200 text-slate-900 text-sm font-medium placeholder-slate-400 focus:outline-none focus:border-red-600 focus:bg-white transition-all duration-200"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
      </div>

      {/* Submit Button */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={loading}
          className="rounded w-full bg-red-600 hover:bg-red-700 text-white font-black py-4 px-6 uppercase tracking-[0.15em] text-sm flex items-center justify-center gap-3 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed group"
        >
          {loading ? (
            <div className="rounded w-5 h-5 border-2 border-white/30 border-t-white animate-spin" />
          ) : (
            <>
              Masuk Sekarang
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>
      </div>


    </form>
  );
}
