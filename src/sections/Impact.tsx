import { Card } from '../components/Card';
import { Chart } from '../components/Chart';
import { Section } from '../components/Section';
import { kpis, type Kpi } from '../data/portfolio';
import { useCountUp } from '../hooks/useCountUp';
import { useSeen } from '../hooks/useSeen';
import { useSettings } from '../hooks/useSettings';

function Panel({ kpi }: { kpi: Kpi }) {
  const [ref, seen] = useSeen<HTMLDivElement>();
  const value = useCountUp(kpi.value, seen, useSettings().mode === 'calm');
  return (
    <div ref={ref} className={seen ? 'seen' : ''}>
      <Card className="flex flex-col p-5">
        <h3 className="text-base font-medium text-dim">{kpi.label}</h3>
        <p className="mt-2 mb-5 text-6xl font-semibold tracking-tight tabular-nums">
          <span aria-hidden="true">
            {value}
            {kpi.suffix}
          </span>
          <span className="sr-only">
            {kpi.value}
            {kpi.suffix}
          </span>
        </p>
        <Chart kind={kpi.chart} points={kpi.points} />
        <p className="mt-4 text-base text-dim">{kpi.detail}</p>
      </Card>
    </div>
  );
}

export function Impact() {
  return (
    <Section id="impact" title="Impact dashboard" intro="Numbers from my projects so far. Each chart uses the real values behind it.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map((kpi) => (
          <Panel key={kpi.label} kpi={kpi} />
        ))}
      </div>
    </Section>
  );
}
