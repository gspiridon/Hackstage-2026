"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { tiktokExchange } from "@/lib/api";
import { saveTikTok, takeReturnTo } from "@/lib/tiktok";

/** TikTok sends the fan back here with ?code=…&state=… after they agree (or ?error=… if they don't). */
export default function TikTokCallback() {
  const s = useStore();
  const ro = s.lang === "ro";
  const router = useRouter();
  const [error, setError] = useState("");
  const done = useRef(false);

  useEffect(() => {
    if (done.current) return;
    done.current = true;
    const q = new URLSearchParams(window.location.search);
    const code = q.get("code");
    const state = q.get("state");
    if (q.get("error") || !code || !state) {
      queueMicrotask(() => setError(ro ? "Nu ai dat acordul pe TikTok, așa că nu am putut conecta contul." : "You didn't agree on TikTok, so we couldn't connect the account."));
      return;
    }
    tiktokExchange(code, state)
      .then((r) => {
        saveTikTok({ session: r.session, displayName: r.displayName, avatar: r.avatar, expires: Date.now() + 23 * 3600 * 1000 });
        router.replace(takeReturnTo());
      })
      .catch(() => setError(ro ? "TikTok nu a acceptat conectarea. Încearcă din nou." : "TikTok didn't accept the connection. Try again."));
  }, [ro, router]);

  return (
    <div className="mx-auto max-w-md space-y-4 py-16 text-center">
      <p className="label text-magenta">TikTok</p>
      {error ? (
        <>
          <p>{error}</p>
          <Link href="/missions" className="btn">{ro ? "Înapoi la misiuni" : "Back to missions"}</Link>
        </>
      ) : (
        <p className="text-dim">{ro ? "Conectăm contul tău TikTok…" : "Connecting your TikTok account…"}</p>
      )}
    </div>
  );
}
