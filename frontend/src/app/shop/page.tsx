"use client";

import { useStore } from "@/lib/store";
import { SHOP } from "@/lib/mock";
import { Reveal } from "@/components/motion";
import { burstFrom } from "@/components/burst";
import { sfx } from "@/lib/sfx";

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
                <div className="flex justify-between">
                  <span className="label text-magenta">{String(i + 1).padStart(2, "0")}</span>
                  <span className="label text-dim">{item.category}</span>
                </div>
                <h2 className="display mt-6 text-4xl">{s.p(item.title)}</h2>
                <p className="mt-2 text-dim">{s.p(item.description)}</p>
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
