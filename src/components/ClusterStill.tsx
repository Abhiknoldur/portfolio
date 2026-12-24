const nodes = Array.from({ length: 9 }, (_, i) => {
  const angle = (i / 9) * Math.PI * 2;
  return { x: 300 + Math.cos(angle) * 215, y: 300 + Math.sin(angle) * 165 + Math.sin(i * 2.4) * 45, turn: i };
});

/** Drawn version of the cluster, for phones and calm mode. */
export function ClusterStill() {
  return (
    <svg viewBox="0 0 600 600" className="size-full" aria-hidden="true">
      <g stroke="var(--c)" strokeOpacity={0.4}>
        {nodes.map((node, i) => {
          const next = nodes[(i + 1) % nodes.length];
          return <path key={i} d={`M300 300L${node.x} ${node.y}L${next.x} ${next.y}`} fill="none" />;
        })}
      </g>
      <circle cx={300} cy={300} r={44} fill="var(--bg)" stroke="var(--a)" strokeWidth={2} />
      <path d="M300 262 333 281V319L300 338 267 319V281ZM300 300V338M300 300 333 281M300 300 267 281" fill="none" stroke="var(--a)" strokeWidth={2} />
      {nodes.map((node, i) => (
        <g key={i}>
          {[0, 1, 2, 3].map((pod) => {
            const angle = (pod / 4) * Math.PI * 2 + node.turn;
            const x = node.x + Math.cos(angle) * 40;
            const y = node.y + Math.sin(angle) * 40;
            return (
              <g key={pod}>
                <path d={`M${node.x} ${node.y}L${x} ${y}`} stroke="var(--c)" strokeOpacity={0.4} />
                <circle cx={x} cy={y} r={5} fill="var(--c)" />
              </g>
            );
          })}
          <path d={`M${node.x} ${node.y - 14}l14 14-14 14-14-14Z`} fill="var(--b)" />
        </g>
      ))}
    </svg>
  );
}
