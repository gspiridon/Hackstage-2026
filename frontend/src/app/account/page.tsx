"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { Reveal } from "@/components/motion";
import { burstFrom } from "@/components/burst";
import { sfx } from "@/lib/sfx";
import {
  PLATFORMS, cleanHandle, missionAccess, validEmail, validHandle,
  type Platform, type Socials,
} from "@/lib/social";

const ERR = {
  email_taken: { ro: "Există deja un cont cu acest email.", en: "An account with this email already exists." },
  user_taken: { ro: "Numele de utilizator e luat.", en: "That username is taken." },
  bad_login: { ro: "Email sau parolă greșită.", en: "Wrong email or password." },
};

/** The privacy notice the brief asks for, shown on sign-up and on the profile. */
function PrivacyNote() {
  const s = useStore();
  return (
    <div className="border border-magenta/60 bg-magenta/10 p-4 text-sm">
      <p className="label mb-1 text-magenta">{s.lang === "ro" ? "Important" : "Important"}</p>
      {s.lang === "ro" ? (
        <p>
          Dacă un cont e <b>privat</b>, nu putem vedea postările de pe el, deci <b>nu toate misiunile pot fi
          îndeplinite</b> cu acel cont: repostările, sunetele, follow-urile și pozele nu pot fi verificate.
          Comentariile și biletele merg oricum. Poți schimba setările oricând.
        </p>
      ) : (
        <p>
          If an account is <b>private</b>, we can&apos;t see its posts, so <b>not every mission can be completed</b>
          {" "}with it: reposts, sounds, follows and photos can&apos;t be verified. Comments and tickets always work.
          You can change this any time.
        </p>
      )}
    </div>
  );
}

/** One row per platform: handle + public/private switch. */
function SocialFields({ value, onChange }: { value: Socials; onChange: (v: Socials) => void }) {
  const s = useStore();
  const ro = s.lang === "ro";
  const set = (p: Platform, patch: Partial<{ handle: string; isPublic: boolean }>) => {
    const cur = value[p] ?? { handle: "", isPublic: true };
    onChange({ ...value, [p]: { ...cur, ...patch } });
  };
  return (
    <div className="divide-y divide-line border-y border-line">
      {PLATFORMS.map((pl) => {
        const v = value[pl.id] ?? { handle: "", isPublic: true };
        const h = cleanHandle(v.handle);
        const bad = v.handle.trim() !== "" && !validHandle(h);
        return (
          <div key={pl.id} className="grid items-center gap-2 py-3 sm:grid-cols-[7rem_1fr_auto]">
            <span className="label text-paper">{pl.label}</span>
            <label className="flex items-center gap-1 border border-line bg-ink-2 px-2 focus-within:border-magenta">
              <span className="label hidden text-dim sm:inline">{pl.prefix}</span>
              <input
                value={v.handle}
                onChange={(e) => set(pl.id, { handle: e.target.value })}
                placeholder={ro ? "utilizator (opțional)" : "username (optional)"}
                aria-label={`${pl.label} ${ro ? "utilizator" : "username"}`}
                className="w-full bg-transparent py-2 text-sm outline-none"
              />
            </label>
            <div className="flex overflow-hidden border border-line text-[11px]" role="group" aria-label={`${pl.label} ${ro ? "vizibilitate" : "visibility"}`}>
              {[true, false].map((pub) => (
                <button key={String(pub)} type="button" aria-pressed={v.isPublic === pub}
                  onClick={() => set(pl.id, { isPublic: pub })}
                  className={`label px-3 py-2 ${v.isPublic === pub ? (pub ? "bg-magenta text-ink" : "bg-paper text-ink") : "text-dim hover:text-paper"}`}>
                  {pub ? (ro ? "Public" : "Public") : (ro ? "Privat" : "Private")}
                </button>
              ))}
            </div>
            {bad && <p className="label text-alert sm:col-start-2">{ro ? "Doar litere, cifre, punct, _ sau -" : "Letters, numbers, dot, _ or - only"}</p>}
            {!v.isPublic && h && <p className="label text-dim sm:col-start-2">{ro ? "Privat: misiunile de pe acest cont nu pot fi verificate." : "Private: missions on this account can't be verified."}</p>}
          </div>
        );
      })}
    </div>
  );
}

/** Drops empty rows and normalises handles. Returns null if one is invalid. */
function normalise(v: Socials): Socials | null {
  const out: Socials = {};
  for (const pl of PLATFORMS) {
    const row = v[pl.id];
    if (!row || !row.handle.trim()) continue;
    const h = cleanHandle(row.handle);
    if (!validHandle(h)) return null;
    out[pl.id] = { handle: h, isPublic: row.isPublic };
  }
  return out;
}

export default function AccountPage() {
  const s = useStore();
  const router = useRouter();
  const ro = s.lang === "ro";
  const [tab, setTab] = useState<"register" | "login">("register");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [socials, setSocials] = useState<Socials>({});
  const [editSocials, setEditSocials] = useState<Socials | null>(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const onRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    const u = username.trim().replace(/^@/, "");
    if (!validHandle(u)) return setError(ro ? "Nume de utilizator: 2–30 caractere, fără spații." : "Username: 2–30 characters, no spaces.");
    if (!validEmail(email)) return setError(ro ? "Email invalid." : "Invalid email.");
    if (pass.length < 6) return setError(ro ? "Parola trebuie să aibă minim 6 caractere." : "Password needs at least 6 characters.");
    const clean = normalise(socials);
    if (!clean) return setError(ro ? "Verifică numele conturilor sociale." : "Check your social usernames.");
    const err = await s.register(u, email, pass, clean);
    if (err) return setError(s.p(ERR[err]));
    sfx.success();
    burstFrom(e.currentTarget, 50);
    setTimeout(() => router.push("/missions"), 700);
  };

  const onLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    const err = await s.login(email, pass);
    if (err) { sfx.fail(); return setError(s.p(ERR[err])); }
    sfx.success();
    router.push("/missions");
  };

  // ---------- logged in: profile + linked accounts ----------
  if (s.account) {
    const acc = s.account;
    const current = editSocials ?? acc.socials;
    const open = s.missions.filter((m) => missionAccess(m.type, acc).ok).length;
    return (
      <div className="mx-auto max-w-2xl">
        <Reveal deps={[s.lang]} className="mb-8 border-b border-line pb-6">
          <p data-reveal className="label text-magenta">● {ro ? "Contul tău" : "Your account"}</p>
          <h1 data-reveal className="display neon mt-3 break-all text-[clamp(3rem,10vw,6rem)]">@{acc.username}</h1>
          <p data-reveal className="label mt-2 text-dim">{acc.email}</p>
        </Reveal>

        <p className="mb-4">
          {ro ? "Poți face" : "You can do"} <b className="text-magenta">{open} / {s.missions.length}</b> {ro ? "misiuni cu conturile legate." : "missions with your linked accounts."}
        </p>

        <h2 className="display mb-3 text-3xl">{ro ? "Conturi legate" : "Linked accounts"}</h2>
        <SocialFields value={current} onChange={(v) => { setEditSocials(v); setSaved(false); }} />
        <div className="mt-4"><PrivacyNote /></div>
        {error && <p className="label mt-3 text-alert">{error}</p>}
        <div className="mt-6 flex flex-wrap gap-3">
          <button className="btn btn-hot" disabled={!editSocials} onClick={() => {
            const clean = normalise(current);
            if (!clean) return setError(ro ? "Verifică numele conturilor." : "Check the usernames.");
            setError(""); s.saveSocials(clean); setEditSocials(null); setSaved(true); sfx.coin();
          }}>{ro ? "Salvează" : "Save"}</button>
          <Link href="/missions" className="btn">{ro ? "La misiuni" : "To missions"} →</Link>
          <button className="btn ml-auto" onClick={() => { s.logout(); setEditSocials(null); }}>{ro ? "Ieși din cont" : "Log out"}</button>
        </div>
        {saved && <p className="label mt-3 text-magenta">{ro ? "Salvat." : "Saved."}</p>}
      </div>
    );
  }

  // ---------- logged out: register / log in ----------
  return (
    <div className="mx-auto max-w-2xl">
      <Reveal deps={[s.lang]} className="mb-8 border-b border-line pb-6">
        <p data-reveal className="label text-magenta">● Fan/Stage</p>
        <h1 data-reveal className="display mt-3 text-[clamp(3rem,10vw,6rem)]">
          {tab === "register" ? (ro ? "Cont nou" : "Sign up") : (ro ? "Intră în cont" : "Log in")}
        </h1>
        <p data-reveal className="mt-2 max-w-md text-dim">
          {ro ? "Leagă-ți conturile de TikTok, Instagram, Facebook și YouTube ca să putem verifica misiunile."
            : "Link your TikTok, Instagram, Facebook and YouTube so we can verify your missions."}
        </p>
      </Reveal>

      <div className="mb-6 flex border-b border-line" role="tablist">
        {(["register", "login"] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => { setTab(t); setError(""); }}
            className={`label border-b-2 px-4 py-2 ${tab === t ? "border-magenta text-paper" : "border-transparent text-dim hover:text-paper"}`}>
            {t === "register" ? (ro ? "Cont nou" : "Sign up") : (ro ? "Am deja cont" : "I have an account")}
          </button>
        ))}
      </div>

      {tab === "register" ? (
        <form onSubmit={onRegister} className="space-y-5" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="label text-dim">{ro ? "Nume de utilizator" : "Username"}</span>
              <input className="field mt-1" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" placeholder="fan.demo" />
            </label>
            <label className="block">
              <span className="label text-dim">Email</span>
              <input className="field mt-1" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="fan@exemplu.ro" />
            </label>
            <label className="block">
              <span className="label text-dim">{ro ? "Parolă (min. 6)" : "Password (min. 6)"}</span>
              <input className="field mt-1" type="password" value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="new-password" />
            </label>
          </div>

          <div>
            <h2 className="display mb-1 text-3xl">{ro ? "Conturile tale" : "Your accounts"}</h2>
            <p className="label mb-3 text-dim">{ro ? "Adaugă cel puțin unul public ca să deblochezi toate misiunile." : "Add at least one public account to unlock every mission."}</p>
            <SocialFields value={socials} onChange={setSocials} />
          </div>

          <PrivacyNote />
          <p className="label text-dim">{ro ? "Demo: contul se păstrează doar în acest browser. Folosește date fictive." : "Demo: the account is kept in this browser only. Use fictional data."}</p>
          {error && <p className="label text-alert" role="alert">{error}</p>}
          <button className="btn btn-hot w-full sm:w-auto">{ro ? "Creează contul" : "Create account"} →</button>
        </form>
      ) : (
        <form onSubmit={onLogin} className="space-y-4" noValidate>
          <label className="block">
            <span className="label text-dim">Email</span>
            <input className="field mt-1" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </label>
          <label className="block">
            <span className="label text-dim">{ro ? "Parolă" : "Password"}</span>
            <input className="field mt-1" type="password" value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="current-password" />
          </label>
          {error && <p className="label text-alert" role="alert">{error}</p>}
          <button className="btn btn-hot w-full sm:w-auto">{ro ? "Intră" : "Log in"} →</button>
        </form>
      )}
    </div>
  );
}
