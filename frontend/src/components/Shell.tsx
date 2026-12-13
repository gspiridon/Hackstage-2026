"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { USE_MOCK } from "@/lib/api";
import type { DictKey } from "@/lib/i18n";
import { Counter } from "./motion";
import { AwardPop } from "./AwardPop";
import { Cursor } from "./Cursor";
import { setSoundEnabled } from "@/lib/sfx";

const FAN_NAV: { href: string; key: DictKey; short: string }[] = [
  { href: "/", key: "nav_discover", short: "01" },
  { href: "/play", key: "nav_play", short: "02" },
  { href: "/missions", key: "nav_missions", short: "03" },
  { href: "/ranking", key: "nav_ranking", short: "04" },
  { href: "/shop", key: "nav_shop", short: "05" },
  { href: "/profile", key: "nav_profile", short: "06" },
];

const ADMIN_NAV: typeof FAN_NAV = [
  { href: "/admin", key: "nav_review", short: "01" },
  { href: "/admin/create", key: "nav_create", short: "02" },
  { href: "/admin/insights", key: "nav_insights", short: "03" },
  { href: "/admin/activity", key: "nav_activity", short: "04" },
];

function Clock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const tick = () =>
      setTime(new Date().toLocaleTimeString("ro-RO", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Bucharest" }));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);
  return <span suppressHydrationWarning>BUC {time}</span>;
}

export function Shell({ children }: { children: React.ReactNode }) {
  const s = useStore();
  const path = usePathname();
  const router = useRouter();
  const season = s.season;
  const isAdmin = path.startsWith("/admin");
  const nav = isAdmin ? ADMIN_NAV : FAN_NAV;
  const active = (href: string) => (href === "/" || href === "/admin" ? path === href : path.startsWith(href));

  const switchRole = () => {
    const next = isAdmin ? "fan" : "admin";
    s.patch({ role: next });
    router.push(next === "admin" ? "/admin" : "/");
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <Cursor />
      <header className="sticky top-0 z-40 border-b border-line bg-ink/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <Link href={isAdmin ? "/admin" : "/"} className="display shrink-0 text-xl leading-none text-paper sm:text-2xl">
            Fan<span className="text-magenta">/</span>Stage
          </Link>
          <div className="label hidden gap-4 text-dim lg:flex">
            <Clock />
            <span>{s.t("season")} {String(season.number).padStart(2, "0")} · {s.t("week")} {season.week}/4</span>
          </div>
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            {!isAdmin && (
              <Link href="/profile" className="relative flex items-center gap-2 sm:gap-5" aria-label={`${s.xp} XP · ${s.coins} FC · ${s.lang === "ro" ? "profilul tău" : "your profile"}`}>
                <span className="flex items-baseline gap-1">
                  <Counter value={s.xp} className="display neon-soft text-xl sm:text-4xl" />
                  <span className="label text-magenta">XP</span>
                </span>
                <span className="flex items-baseline gap-1">
                  <Counter value={s.coins} className="display text-xl text-paper sm:text-4xl" />
                  <span className="label text-dim">FC</span>
                </span>
                <AwardPop />
              </Link>
            )}
            {!isAdmin && (
              <Link href="/account" aria-label={s.account ? `@${s.account.username}` : "Log in"} data-cursor={s.account ? "cont" : "login"}
                className={`label max-w-[9rem] truncate whitespace-nowrap border px-2 py-1 ${s.account ? "border-magenta text-magenta" : "border-line hover:border-paper"}`}>
                <span className="hidden sm:inline">{s.account ? `@${s.account.username}` : s.lang === "ro" ? "Intră" : "Log in"}</span>
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 sm:hidden" aria-hidden="true" fill="currentColor"><circle cx="8" cy="5" r="3" /><path d="M2 15c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5z" /></svg>
              </Link>
            )}
            <button
              onClick={() => s.patch({ lang: s.lang === "ro" ? "en" : "ro" })}
              className="label whitespace-nowrap border border-line px-2 py-1 hover:border-paper"
              aria-label={s.lang === "ro" ? "RO / EN · schimbă limba" : "RO / EN · change language"}
            >
              <span className="text-magenta sm:hidden">{s.lang.toUpperCase()}</span>
              <span className="hidden sm:inline">
                <span className={s.lang === "ro" ? "text-magenta" : "text-dim"}>RO</span>
                <span className="text-dim"> / </span>
                <span className={s.lang === "en" ? "text-magenta" : "text-dim"}>EN</span>
              </span>
            </button>
            <button
              onClick={() => { setSoundEnabled(!s.soundOn); s.patch({ soundOn: !s.soundOn }); }}
              className={`label hidden whitespace-nowrap border px-2 py-1 sm:block ${s.soundOn ? "border-magenta text-magenta" : "border-line text-dim hover:border-paper"}`}
              aria-pressed={s.soundOn}
              data-cursor={s.soundOn ? "mute" : "sound"}
            >
              {s.soundOn ? "♪ ON" : "♪ OFF"}
            </button>
            <button onClick={switchRole} className="label whitespace-nowrap border border-line px-2 py-1 hover:border-paper">
              <span className="hidden sm:inline">{!isAdmin ? s.t("role_admin") : s.t("role_fan")}</span>
              <span className="sm:hidden">{!isAdmin ? "GR" : "FAN"}</span> ↗
            </button>
          </div>
        </div>
        <nav className="mx-auto hidden max-w-6xl gap-1 px-4 md:flex">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`label border-b-2 px-3 py-2 transition-colors ${
                active(n.href) ? "border-magenta text-paper" : "border-transparent text-dim hover:text-paper"
              }`}
            >
              <span className="text-magenta">{n.short}</span> {s.t(n.key)}
            </Link>
          ))}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-10 pt-6 md:pb-16">{children}</main>

      <footer className="label mx-auto flex w-full max-w-6xl flex-wrap justify-between gap-2 border-t border-line px-4 pb-24 pt-4 text-dim md:pb-4">
        <span>Fan/Stage × Global Records · Hackstage 2026 · {s.lang === "ro" ? "Echipa" : "Team"} <b className="text-magenta">POWER</b></span>
        {USE_MOCK && <span className="text-magenta">{s.t("mock_badge")}</span>}
      </footer>

      <nav className="fixed inset-x-0 bottom-0 z-40 grid border-t border-line bg-ink md:hidden"
        style={{ gridTemplateColumns: `repeat(${nav.length}, minmax(0, 1fr))` }}>
        {nav.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            className={`flex flex-col items-center gap-1 py-3 font-mono text-[9px] uppercase ${active(n.href) ? "text-magenta" : "text-dim"}`}
          >
            <span className={`h-0.5 w-6 ${active(n.href) ? "bg-magenta" : "bg-transparent"}`} />
            {s.t(n.key)}
          </Link>
        ))}
      </nav>
    </div>
  );
}
