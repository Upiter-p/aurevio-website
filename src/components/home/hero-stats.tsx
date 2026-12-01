import type { CSSProperties } from "react";

const totals = [300, 10, 25];

export function HeroStats({ labels }: { labels: string[] }) {
  return (
    <dl className="studio-stats">
      {totals.map((total, index) => {
        const steps = Math.min(total, 30);
        const style = { "--count-steps": steps, "--count-end": `-${steps}em` } as CSSProperties;
        return (
          <div key={total}>
            <dt>{labels[index]}</dt>
            <dd>
              <span className="count-viewport" style={style} aria-hidden="true">
                <span className="count-strip">
                  {Array.from({ length: steps + 1 }, (_, step) => (
                    <span key={step}>{Math.round(step * total / steps)}+</span>
                  ))}
                </span>
              </span>
              <span className="sr-only">{total}+</span>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
