
import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  User,
  Lock,
  Save,
  Loader2,
  CheckCircle,
  AlertCircle,
  Mail,
  ShieldCheck,
  Sparkles,
  KeyRound,
  AtSign,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function Settings() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [profileMessage, setProfileMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [profileError, setProfileError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user]);

  const handleProfileUpdate = async (e: FormEvent) => {
    e.preventDefault();

    setProfileMessage("");
    setProfileError("");

    try {
      setProfileLoading(true);

      const response = await api.patch("/users/me", {
        name: name.trim(),
        email: email.trim(),
      });

      updateUser(response.data);
      setProfileMessage("Profile updated successfully.");
    } catch (error: any) {
      setProfileError(
        error.response?.data?.detail || "Unable to update profile."
      );
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError("Password must contain at least 8 characters.");
      return;
    }

    try {
      setPasswordLoading(true);

      const response = await api.patch("/users/me/password", {
        current_password: currentPassword,
        new_password: newPassword,
      });

      setPasswordMessage(
        response.data.message || "Password updated successfully."
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: any) {
      setPasswordError(
        error.response?.data?.detail || "Unable to change password."
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  const initials = (user?.name || "User")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  const inputClass =
    "w-full rounded-xl border border-border bg-surface-muted px-4 py-3.5 text-sm text-text-primary outline-none transition placeholder:text-text-secondary/60 focus:border-primary focus:ring-2 focus:ring-primary/20";

  const labelClass =
    "mb-2 block text-sm font-semibold text-text-primary";

  const sectionClass =
    "rounded-2xl border border-border bg-surface p-5 shadow-xl shadow-indigo-950/5 transition-colors duration-300 md:p-7";

  return (
    <div className="min-h-screen bg-app-bg px-4 py-7 text-text-primary transition-colors duration-300 md:px-8 md:py-10">
      <div className="mx-auto max-w-5xl">

        {/* Back Navigation */}
        <button
          onClick={() => navigate("/dashboard")}
          className="group mb-8 flex items-center gap-2 text-sm font-medium text-text-secondary transition hover:text-primary"
        >
          <ArrowLeft
            size={18}
            className="transition-transform group-hover:-translate-x-1"
          />
          Back to Dashboard
        </button>

        {/* Page Header */}
        <div className="mb-9">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-accent-soft px-3 py-1 text-xs font-semibold text-primary">
            <Sparkles size={14} />
            ACCOUNT PREFERENCES
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-text-primary md:text-4xl">
            Settings
          </h1>

          <p className="mt-3 text-sm leading-6 text-text-secondary md:text-base">
            Manage your personal information and keep your account secure.
          </p>
        </div>

        {/* Profile Overview */}
        <section className="relative mb-8 overflow-hidden rounded-2xl border border-border bg-surface p-6 shadow-xl shadow-indigo-950/5 md:p-8">
          <div className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-indigo-500/10 blur-3xl" />

          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-500 to-violet-600 text-2xl font-bold text-white shadow-xl shadow-indigo-500/25">
              {initials}
            </div>

            <div className="min-w-0">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <h2 className="break-words text-2xl font-bold tracking-tight text-text-primary">
                  {user?.name || "Your Account"}
                </h2>

                <span className="inline-flex items-center gap-1 rounded-full border border-green-500/20 bg-green-500/10 px-2.5 py-1 text-xs font-semibold text-success">
                  <ShieldCheck size={13} />
                  Account
                </span>
              </div>

              <p className="flex items-center gap-2 break-all text-sm text-text-secondary">
                <Mail size={15} className="shrink-0" />
                {user?.email}
              </p>

              <p className="mt-2 text-xs text-text-secondary">
                Manage your AI Knowledge Hub account details below.
              </p>
            </div>
          </div>
        </section>

        {/* Personal Information */}
        <section className={`${sectionClass} mb-7`}>
          <div className="mb-7 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/20">
              <User size={23} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-text-primary">
                Personal Information
              </h2>
              <p className="mt-1 text-sm text-text-secondary">
                Update your name and email address.
              </p>
            </div>
          </div>

          <form onSubmit={handleProfileUpdate} className="space-y-5">
            <div>
              <label className={labelClass} htmlFor="profile-name">
                Full Name
              </label>

              <div className="relative">
                <User
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary"
                />

                <input
                  id="profile-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  minLength={2}
                  maxLength={100}
                  placeholder="Enter your full name"
                  className={`${inputClass} pl-11`}
                />
              </div>
            </div>

            <div>
              <label className={labelClass} htmlFor="profile-email">
                Email Address
              </label>

              <div className="relative">
                <AtSign
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary"
                />

                <input
                  id="profile-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="Enter your email address"
                  className={`${inputClass} pl-11`}
                />
              </div>
            </div>

            {profileMessage && (
              <div className="flex items-center gap-2 rounded-xl border border-green-500/20 bg-green-500/10 p-3 text-sm text-success">
                <CheckCircle size={18} />
                {profileMessage}
              </div>
            )}

            {profileError && (
              <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-danger">
                <AlertCircle size={18} />
                {profileError}
              </div>
            )}

            <div className="flex justify-end border-t border-border pt-5">
              <button
                type="submit"
                disabled={profileLoading || !name.trim() || !email.trim()}
                className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 font-semibold text-white shadow-lg shadow-indigo-500/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
              >
                {profileLoading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Save size={18} />
                )}
                Save Changes
              </button>
            </div>
          </form>
        </section>

        {/* Security Settings */}
        <section className={sectionClass}>
          <div className="mb-7 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-700 text-white shadow-lg shadow-violet-500/20">
              <Lock size={23} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-text-primary">
                Security & Password
              </h2>
              <p className="mt-1 text-sm text-text-secondary">
                Change your password to protect your account.
              </p>
            </div>
          </div>

          <div className="mb-6 flex items-start gap-3 rounded-xl border border-primary/20 bg-accent-soft/50 p-4">
            <ShieldCheck size={20} className="mt-0.5 shrink-0 text-primary" />

            <div>
              <p className="text-sm font-semibold text-text-primary">
                Keep your account protected
              </p>
              <p className="mt-1 text-xs leading-5 text-text-secondary">
                Choose a strong password with at least 8 characters.
              </p>
            </div>
          </div>

          <form onSubmit={handlePasswordChange} className="space-y-5">
            <div>
              <label className={labelClass} htmlFor="current-password">
                Current Password
              </label>

              <div className="relative">
                <KeyRound
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary"
                />

                <input
                  id="current-password"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your current password"
                  className={`${inputClass} pl-11`}
                />
              </div>
            </div>

            <div>
              <label className={labelClass} htmlFor="new-password">
                New Password
              </label>

              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary"
                />

                <input
                  id="new-password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="Enter your new password"
                  className={`${inputClass} pl-11`}
                />
              </div>
            </div>

            <div>
              <label className={labelClass} htmlFor="confirm-password">
                Confirm New Password
              </label>

              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary"
                />

                <input
                  id="confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="Confirm your new password"
                  className={`${inputClass} pl-11`}
                />
              </div>
            </div>

            {passwordMessage && (
              <div className="flex items-center gap-2 rounded-xl border border-green-500/20 bg-green-500/10 p-3 text-sm text-success">
                <CheckCircle size={18} />
                {passwordMessage}
              </div>
            )}

            {passwordError && (
              <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-danger">
                <AlertCircle size={18} />
                {passwordError}
              </div>
            )}

            <div className="flex justify-end border-t border-border pt-5">
              <button
                type="submit"
                disabled={
                  passwordLoading ||
                  !currentPassword ||
                  !newPassword ||
                  !confirmPassword
                }
                className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 font-semibold text-white shadow-lg shadow-indigo-500/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
              >
                {passwordLoading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Lock size={18} />
                )}
                Update Password
              </button>
            </div>
          </form>
        </section>

        {/* Footer */}
        <p className="mt-8 text-center text-xs text-text-secondary">
          AI Knowledge Hub · Account Settings
        </p>

      </div>
    </div>
  );
}

export default Settings;
