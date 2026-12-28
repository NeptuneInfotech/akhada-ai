"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { LogIn, LogOut, ShieldCheck, UserPlus, X } from "lucide-react";
import {
  AuthUser,
  loginMember,
  logoutMember,
  registerMember,
} from "@/lib/api";
import { getUiStrings } from "@/lib/i18n";

interface Props {
  user: AuthUser | null;
  languageCode?: string;
  onAuthChange: (user: AuthUser | null) => Promise<void>;
}

export default function AuthModal({
  user,
  languageCode = "hi-IN",
  onAuthChange,
}: Props) {
  const ui = getUiStrings(languageCode);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"register" | "login">("register");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"member" | "trainer">("member");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (username.trim().length < 3) {
      setError("Enter a username (min 3 characters).");
      return;
    }
    if (password.length < 4) {
      setError("Password must be at least 4 characters.");
      return;
    }
    setBusy(true);
    try {
      const res =
        mode === "register"
          ? await registerMember({
              username: username.trim(),
              display_name: displayName.trim() || username.trim(),
              password,
              role,
            })
          : await loginMember({ username: username.trim(), password });
      await onAuthChange(res.user);
      setOpen(false);
      setPassword("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    logoutMember();
    await onAuthChange(null);
  }

  if (user) {
    return (
      <div className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-xl bg-[#EDE7FB] text-[#6D28D9] text-xs font-semibold shrink-0">
        <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate max-w-[54px] sm:max-w-[140px]">
          {user.display_name}
        </span>
        <span className="hidden md:inline text-[10px] uppercase px-1.5 py-0.5 rounded bg-white/80 text-[#6D28D9]">
          {user.role === "trainer" ? ui.trainerRole : ui.memberRole}
        </span>
        <button
          type="button"
          onClick={handleLogout}
          title="Sign out"
          aria-label="Sign out"
          className="p-0.5 rounded hover:bg-white/70 text-[#6D28D9] cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  const modalNode =
    open && typeof document !== "undefined"
      ? createPortal(
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 my-auto">
              <div className="bg-gradient-to-r from-[#A855F7] via-[#7C3AED] to-[#6D28D9] p-5 text-white flex items-start justify-between">
                <div>
                  <h3 className="font-display font-extrabold text-lg">
                    {ui.memberAccessTitle}
                  </h3>
                  <p className="text-xs text-purple-100 mt-0.5">
                    {ui.memberAccessSub}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close Member Login"
                  className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer shrink-0"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#F8F7FC] p-1 border border-slate-200 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setError("");
                  }}
                  className={`rounded-lg py-2 px-2 flex items-center justify-center gap-1.5 cursor-pointer transition ${
                    mode === "register"
                      ? "bg-white text-[#7C3AED] shadow-sm"
                      : "text-[#6E6E6E]"
                  }`}
                >
                  <UserPlus className="h-3.5 w-3.5" /> {ui.joinGym}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setError("");
                  }}
                  className={`rounded-lg py-2 px-2 flex items-center justify-center gap-1.5 cursor-pointer transition ${
                    mode === "login"
                      ? "bg-white text-[#7C3AED] shadow-sm"
                      : "text-[#6E6E6E]"
                  }`}
                >
                  <LogIn className="h-3.5 w-3.5" /> {ui.signIn}
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3 text-xs">
                <label className="block">
                  <span className="font-medium text-[#6E6E6E]">{ui.usernameLabel}</span>
                  <input
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. rahul_gym"
                    className="mt-1 w-full rounded-xl bg-[#F8F7FC] border border-slate-200 px-3.5 py-2.5 text-sm text-[#1A1A1A] placeholder:text-slate-400 focus:outline-none focus:border-[#7C3AED]"
                  />
                </label>

                {mode === "register" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <label className="block">
                      <span className="font-medium text-[#6E6E6E]">
                        {ui.displayNameLabel}
                      </span>
                      <input
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="e.g. Rahul"
                        className="mt-1 w-full rounded-xl bg-[#F8F7FC] border border-slate-200 px-3 py-2.5 text-sm text-[#1A1A1A] placeholder:text-slate-400 focus:outline-none focus:border-[#7C3AED]"
                      />
                    </label>
                    <label className="block">
                      <span className="font-medium text-[#6E6E6E]">{ui.roleLabel}</span>
                      <select
                        value={role}
                        onChange={(e) =>
                          setRole(
                            e.target.value === "trainer" ? "trainer" : "member"
                          )
                        }
                        className="mt-1 w-full rounded-xl bg-[#F8F7FC] border border-slate-200 px-3 py-2.5 text-sm text-[#1A1A1A] focus:outline-none focus:border-[#7C3AED]"
                      >
                        <option value="member">{ui.memberRole}</option>
                        <option value="trainer">{ui.trainerRole}</option>
                      </select>
                    </label>
                  </div>
                )}

                <label className="block">
                  <span className="font-medium text-[#6E6E6E]">{ui.passwordLabel}</span>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 4 characters"
                    className="mt-1 w-full rounded-xl bg-[#F8F7FC] border border-slate-200 px-3.5 py-2.5 text-sm text-[#1A1A1A] placeholder:text-slate-400 focus:outline-none focus:border-[#7C3AED]"
                  />
                </label>

                {error && (
                  <p className="rounded-lg bg-[#FFE9E6] text-[#E53935] px-3 py-2 font-medium">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-xl astro-btn-primary py-3 px-4 text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  {busy
                    ? "Signing in..."
                    : mode === "register"
                    ? ui.createAccountBtn
                    : ui.signInBtn}
                </button>
              </form>
            </div>
          </div>
        </div>,
          document.body
        )
      : null;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError("");
          setOpen(true);
        }}
        className="inline-flex items-center gap-1.5 text-xs px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#1A1A1A] hover:bg-[#333333] text-white font-semibold whitespace-nowrap cursor-pointer transition shrink-0"
      >
        <LogIn className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">{ui.memberLogin}</span>
        <span className="sm:hidden">{ui.loginShort}</span>
      </button>
      {modalNode}
    </>
  );
}
