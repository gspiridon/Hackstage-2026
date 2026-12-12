export function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items, ...items, ...items];
  return (
    <div className="overflow-hidden border-y border-line bg-magenta text-ink" aria-hidden="true">
      <div className="marquee-track flex w-max whitespace-nowrap py-2">
        {[0, 1].map((k) => (
          <div key={k} className="flex">
            {row.map((it, i) => (
              <span key={`${k}-${i}`} className="display px-4 text-2xl">
                {it} <span className="pl-4">●</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
