/** Positions for the hero: a planet, the cluster around it and a rocket's orbit. Shared by the 3D scene and the still drawing. */
export type Vec = [number, number, number];

export const planet = { size: 1.12, ring: [1.5, 2.12] as const, tilt: [0.5, 0, -0.38] as Vec };
/** The whole group sits a little right of the middle and leans towards the viewer. */
export const group = { x: 0.65, lean: 0.3 };
export const camera = { distance: 9.4, angle: 45 };

const nodeCount = 8;
const podsPerNode = 4;

export const nodes: Vec[] = Array.from({ length: nodeCount }, (_, i) => {
  const angle = (i / nodeCount) * Math.PI * 2 + 0.3;
  return [Math.cos(angle) * 2.75, Math.sin(i * 2.4) * 1.25, Math.sin(angle) * 2.75];
});

export const pods: { node: number; at: Vec }[] = nodes.flatMap(([x, y, z], node) =>
  Array.from({ length: podsPerNode }, (_, i) => {
    const angle = (i / podsPerNode) * Math.PI * 2 + node;
    return { node, at: [x + Math.cos(angle) * 0.5, y + Math.sin(angle) * 0.5, z + Math.sin(angle * 2) * 0.3] as Vec };
  }),
);

/** Lines between neighbours, and from each node to its pods. */
export const links: [Vec, Vec][] = [...nodes.map((node, i): [Vec, Vec] => [node, nodes[(i + 1) % nodeCount]]), ...pods.map((pod): [Vec, Vec] => [nodes[pod.node], pod.at])];

/** The rocket's place on its orbit. One lap is 1. */
export function orbit(lap: number): Vec {
  const angle = lap * Math.PI * 2;
  return [Math.cos(angle) * 3.05, Math.sin(angle + 0.5) * 1.15, Math.sin(angle) * 2.3];
}
/** Where the rocket starts: right of the planet, on the near side. */
export const launch = 0.09;

export function turn([x, y, z]: Vec, [rx, , rz]: Vec): Vec {
  const x1 = x * Math.cos(rz) - y * Math.sin(rz);
  const y1 = x * Math.sin(rz) + y * Math.cos(rz);
  return [x1, y1 * Math.cos(rx) - z * Math.sin(rx), y1 * Math.sin(rx) + z * Math.cos(rx)];
}

/** Where the camera sees a point at the start, in a 600 by 600 drawing. The third number is its depth: above 0 is in front. */
export function project(point: Vec): Vec {
  const [x, y, z] = turn(point, [group.lean, 0, 0]);
  const zoom = 300 / Math.tan((camera.angle * Math.PI) / 360) / (camera.distance - z);
  return [300 + (x + group.x) * zoom, 300 - y * zoom, z];
}
