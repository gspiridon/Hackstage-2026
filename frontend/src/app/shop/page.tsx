"use client";

import { useStore } from "@/lib/store";
import { SHOP } from "@/lib/mock";
import { Reveal } from "@/components/motion";
import { ShopArt } from "@/components/ShopArt";
import { burstFrom } from "@/components/burst";
import { sfx } from "@/lib/sfx";

const CATEGORY: Record<string, { ro: string; en: string }> = {
  merch: { ro: "merch", en: "merch" }, concert: { ro: "concert", en: "concert" }, festival: { ro: "festival", en: "festival" },
  food: { ro: "mâncare", en: "food" }, music: { ro: "muzică", en: "music" }, experience: { ro: "experiență", en: "experience" },
};

export default function Shop() {
  const s = useStore();

  const buy = (id: string, price: number, el: Element) => {
    if (s.coins < price) return;
    sfx.coin();
    burstFrom(el, 30);
    s.patch((st) => ({ coins: st.coins - price, purchases: [...st.purchases, id] }));
  };

  return (
    <div>
      <Reveal deps={[s.lang]} className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <h1 data-reveal className="display text-[clamp(3.5rem,11vw,8rem)]">{s.t("shop_title")}</h1>
          <p data-reveal className="mt-3 max-w-md text-dim">{s.t("shop_sub")}</p>
        </div>
        <p data-reveal className="display text-6xl text-magenta">{s.coins.toLocaleString("en-US")} <span className="label text-dim">FC</span></p>
      </Reveal>

      <div className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-3">
        {SHOP.map((item, i) => {
          const owned = s.purchases.filter((p) => p === item.id).length;
          const short = s.coins < item.price;
          return (
            <article key={item.id} className="flex flex-col justify-between gap-6 bg-ink p-5">
              <div>
                <ShopArt art={item.art} className="mb-4 border border-line" />
                <div className="flex justify-between">
                  <span className="label text-magenta">{String(i + 1).padStart(2, "0")}</span>
                  <span className="label text-dim">{s.p(CATEGORY[item.category])}</span>
                </div>
                <h2 className="display mt-3 text-4xl">{s.p(item.title)}</h2>
                <p className="mt-2 text-dim">{s.p(item.description)}</p>
                <div className="mt-4">
                  <div className="h-1.5 w-full bg-line">
                    <div className="h-full bg-magenta transition-[width] duration-500" style={{ width: `${Math.min(100, (s.coins / item.price) * 100)}%` }} />
                  </div>
                  <p className={`label mt-1.5 text-[11px] ${short ? "text-dim" : "text-magenta"}`}>
                    {short
                      ? (s.lang === "ro" ? `Mai ai nevoie de ${(item.price - s.coins).toLocaleString("en-US")} FC` : `${(item.price - s.coins).toLocaleString("en-US")} FC to go`)
                      : (s.lang === "ro" ? "Ai destule FanCoins ✓" : "You have enough FanCoins ✓")}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
                <span className="font-mono text-xl">{item.price} FC</span>
                <span className="flex items-center gap-3">
                  {owned > 0 && <span className="label text-magenta">{s.t("owned")} ×{owned}</span>}
                  <button onClick={(e) => buy(item.id, item.price, e.currentTarget)} disabled={short} title={short ? s.t("not_enough") : undefined}
                    className={`btn ${short ? "" : "btn-hot"}`}>
                    {short ? s.t("not_enough") : s.t("buy")}
                  </button>
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
