
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BrainCircuit,
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  FileText,
  Loader2,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email.trim(), password);
      navigate("/dashboard");
    } catch {
      setError("Invalid email or password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-border bg-surface-muted py-3.5 pl-11 pr-4 text-sm text-text-primary outline-none transition placeholder:text-text-secondary/60 focus:border-primary focus:ring-2 focus:ring-primary/20";

  return (
    <div className="flex min-h-screen bg-app-bg text-text-primary transition-colors duration-300">

      {/* Left Branding Panel */}
      <section className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-slate-950 p-12 text-white lg:flex xl:p-16">

        {/* Background Decorations */}
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-indigo-600/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-violet-600/25 blur-3xl" />

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/30">
            <BrainCircuit size={27} />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight">
              AI Knowledge Hub
            </h1>
            <p className="mt-0.5 text-xs text-slate-400">
              Your intelligent knowledge workspace
            </p>
          </div>
        </div>

        {/* Main Branding Content */}
        <div className="relative z-10 my-12 max-w-xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/10 px-4 py-2 text-xs font-semibold text-indigo-300">
            <Sparkles size={14} />
            YOUR KNOWLEDGE, ENHANCED BY AI
          </div>

          <h2 className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
            Turn your documents into
            <span className="block bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
              intelligent answers.
            </span>
          </h2>

          <p className="mt-6 max-w-md text-base leading-8 text-slate-400">
            Organize your knowledge, upload your documents, and
            interact with your information using an AI-powered
            assistant.
          </p>

          {/* Feature Highlights */}
          <div className="mt-10 space-y-5">
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-indigo-300">
                <FileText size={21} />
              </div>
              <div>
                <p className="font-semibold">Smart Document Search</p>
                <p className="mt-1 text-sm text-slate-400">
                  Find information across your documents.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-violet-300">
                <BrainCircuit size={21} />
              </div>
              <div>
                <p className="font-semibold">AI-Powered Answers</p>
                <p className="mt-1 text-sm text-slate-400">
                  Ask questions and get context-based answers.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-green-300">
                <ShieldCheck size={21} />
              </div>
              <div>
                <p className="font-semibold">Your Personal Workspace</p>
                <p className="mt-1 text-sm text-slate-400">
                  Keep your knowledge organized in one place.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-500">
          AI Knowledge Hub · Your knowledge, one conversation away.
        </p>
      </section>

      {/* Right Login Panel */}
      <section className="flex min-h-screen w-full items-center justify-center px-5 py-10 lg:w-1/2 lg:px-12">

        <div className="w-full max-w-md">

          {/* Mobile Logo */}
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/25">
              <BrainCircuit size={26} />
            </div>

            <div>
              <h1 className="text-lg font-bold text-text-primary">
                AI Knowledge Hub
              </h1>
              <p className="text-xs text-text-secondary">
                Your intelligent workspace
              </p>
            </div>
          </div>

          {/* Form Heading */}
          <div className="mb-9">
            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-primary">
              <Sparkles size={23} />
            </div>

            <h2 className="text-3xl font-bold tracking-tight text-text-primary">
              Welcome back
            </h2>

            <p className="mt-3 text-sm leading-6 text-text-secondary">
              Sign in to continue exploring your knowledge workspace.
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-5">

            {/* Email */}
            <div>
              <label
                htmlFor="login-email"
                className="mb-2 block text-sm font-semibold text-text-primary"
              >
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary"
                />

                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  placeholder="Enter your email"
                  className={inputClass}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="text-sm font-semibold text-text-primary"
                >
                  Password
                </label>
              </div>

              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary"
                />

                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className={`${inputClass} pr-12`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary transition hover:text-primary"
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-danger"
              >
                <Lock size={17} className="mt-0.5 shrink-0" />
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || !email.trim() || !password}
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3.5 font-semibold text-white shadow-lg shadow-indigo-500/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
            >
              {loading ? (
                <>
                  <Loader2 size={19} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight
                    size={19}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </>
              )}
            </button>
          </form>

          {/* Registration Link */}
          <div className="mt-8 border-t border-border pt-7 text-center">
            <p className="text-sm text-text-secondary">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-bold text-primary transition hover:text-primary-hover"
              >
                Create an account
              </Link>
            </p>
          </div>

          <p className="mt-8 text-center text-xs text-text-secondary">
            Securely access your personal knowledge workspace.
          </p>

        </div>
      </section>
    </div>
  );
}

export default Login;
