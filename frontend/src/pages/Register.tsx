
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  BrainCircuit,
  Eye,
  EyeOff,
  User,
  Mail,
  Lock,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  FileText,
  Loader2,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

import api from "../services/api";

function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (name.trim().length < 2) {
      setError("Please enter a name with at least 2 characters.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      await api.post("/users/", {
        name: name.trim(),
        email: email.trim(),
        password,
      });

      setSuccess("Account created successfully! Redirecting to login...");

      setTimeout(() => {
        navigate("/login");
      }, 1200);
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
          "Registration failed. Please try again."
      );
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

        {/* Branding Content */}
        <div className="relative z-10 my-12 max-w-xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/10 px-4 py-2 text-xs font-semibold text-indigo-300">
            <Sparkles size={14} />
            START YOUR KNOWLEDGE JOURNEY
          </div>

          <h2 className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
            Your documents.
            <span className="block bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
              Your AI assistant.
            </span>
            One workspace.
          </h2>

          <p className="mt-6 max-w-md text-base leading-8 text-slate-400">
            Create your account and bring your documents together.
            Discover a smarter way to organize, search and interact
            with your knowledge.
          </p>

          {/* Feature Highlights */}
          <div className="mt-10 space-y-5">
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-indigo-300">
                <FileText size={21} />
              </div>
              <div>
                <p className="font-semibold">Organize Your Documents</p>
                <p className="mt-1 text-sm text-slate-400">
                  Keep your files together in knowledge bases.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-violet-300">
                <BrainCircuit size={21} />
              </div>
              <div>
                <p className="font-semibold">Discover with AI</p>
                <p className="mt-1 text-sm text-slate-400">
                  Ask questions and explore your documents.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-green-300">
                <ShieldCheck size={21} />
              </div>
              <div>
                <p className="font-semibold">Your Own Workspace</p>
                <p className="mt-1 text-sm text-slate-400">
                  Access your personal knowledge library.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-500">
          AI Knowledge Hub · Your knowledge, one conversation away.
        </p>
      </section>

      {/* Right Registration Panel */}
      <section className="flex min-h-screen w-full items-center justify-center px-5 py-10 lg:w-1/2 lg:px-12">

        <div className="w-full max-w-md">

          {/* Mobile Logo */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">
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
          <div className="mb-7">
            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-primary">
              <Sparkles size={23} />
            </div>

            <h2 className="text-3xl font-bold tracking-tight text-text-primary">
              Create your account
            </h2>

            <p className="mt-3 text-sm leading-6 text-text-secondary">
              Get started with your personal AI-powered knowledge workspace.
            </p>
          </div>

          {/* Registration Form */}
          <form onSubmit={handleRegister} className="space-y-5">

            {/* Full Name */}
            <div>
              <label
                htmlFor="register-name"
                className="mb-2 block text-sm font-semibold text-text-primary"
              >
                Full Name
              </label>

              <div className="relative">
                <User
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary"
                />

                <input
                  id="register-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  placeholder="Enter your full name"
                  className={inputClass}
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="register-email"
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
                  id="register-email"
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
              <label
                htmlFor="register-password"
                className="mb-2 block text-sm font-semibold text-text-primary"
              >
                Password
              </label>

              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary"
                />

                <input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="Create a password"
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

              <p className="mt-2 text-xs text-text-secondary">
                Use at least 8 characters.
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-danger"
              >
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                {error}
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-xl border border-green-500/20 bg-green-500/10 p-3 text-sm text-success"
              >
                <CheckCircle size={18} className="mt-0.5 shrink-0" />
                {success}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={
                loading ||
                !name.trim() ||
                !email.trim() ||
                password.length < 8
              }
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3.5 font-semibold text-white shadow-lg shadow-indigo-500/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
            >
              {loading ? (
                <>
                  <Loader2 size={19} className="animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight
                    size={19}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </>
              )}
            </button>
          </form>

          {/* Login Link */}
          <div className="mt-8 border-t border-border pt-7 text-center">
            <p className="text-sm text-text-secondary">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-bold text-primary transition hover:text-primary-hover"
              >
                Sign in
              </Link>
            </p>
          </div>

          <p className="mt-7 text-center text-xs text-text-secondary">
            Create your personal knowledge workspace securely.
          </p>

        </div>
      </section>
    </div>
  );
}

export default Register;
