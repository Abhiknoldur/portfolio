import { Canvas, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { BufferGeometry, Vector3, type Group, type Mesh } from 'three';

const nodeCount = 9;
const podsPerNode = 5;

function buildCluster() {
  const nodes = Array.from({ length: nodeCount }, (_, i) => {
    const angle = (i / nodeCount) * Math.PI * 2;
    return new Vector3(Math.cos(angle) * 2.5, Math.sin(i * 2.4) * 1.3, Math.sin(angle) * 2.5);
  });
  const pods = nodes.flatMap((node, n) =>
    Array.from({ length: podsPerNode }, (_, i) => {
      const angle = (i / podsPerNode) * Math.PI * 2 + n;
      return { node, at: node.clone().add(new Vector3(Math.cos(angle) * 0.62, Math.sin(angle) * 0.62, Math.sin(angle * 2) * 0.3)) };
    }),
  );
  const centre = new Vector3();
  const lines = [
    ...nodes.flatMap((node, i) => [centre, node, node, nodes[(i + 1) % nodeCount]]),
    ...pods.flatMap((pod) => [pod.node, pod.at]),
  ];
  return { nodes, pods, lines: new BufferGeometry().setFromPoints(lines) };
}

function Cluster({ colors }: { colors: [string, string, string] }) {
  const { nodes, pods, lines } = useMemo(buildCluster, []);
  const group = useRef<Group>(null);
  const packets = useRef<(Mesh | null)[]>([]);

  useFrame(({ clock, pointer }) => {
    const time = clock.elapsedTime;
    if (group.current) {
      group.current.rotation.y = time * 0.07 + pointer.x * 0.12;
      group.current.rotation.x = 0.32 - pointer.y * 0.06;
    }
    packets.current.forEach((packet, i) => packet?.position.copy(nodes[i]).multiplyScalar((time * 0.22 + i * 0.37) % 1));
  });

  return (
    <group ref={group} position={[0.7, 0, 0]}>
      <mesh>
        <icosahedronGeometry args={[0.62, 1]} />
        <meshBasicMaterial color={colors[0]} wireframe transparent opacity={0.75} />
      </mesh>
      <lineSegments geometry={lines}>
        <lineBasicMaterial color={colors[2]} transparent opacity={0.28} />
      </lineSegments>
      {nodes.map((node, i) => (
        <mesh key={i} position={node}>
          <octahedronGeometry args={[0.2]} />
          <meshBasicMaterial color={colors[1]} transparent opacity={0.9} />
        </mesh>
      ))}
      {pods.map((pod, i) => (
        <mesh key={i} position={pod.at}>
          <sphereGeometry args={[0.055, 8, 8]} />
          <meshBasicMaterial color={colors[2]} />
        </mesh>
      ))}
      {nodes.map((_, i) => (
        <mesh key={i} ref={(mesh) => void (packets.current[i] = mesh)}>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}
    </group>
  );
}

export default function ClusterScene({ colors, active }: { colors: [string, string, string]; active: boolean }) {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 9.4], fov: 45 }} frameloop={active ? 'always' : 'never'} gl={{ antialias: true, powerPreference: 'low-power' }} aria-hidden="true">
      <Cluster colors={colors} />
    </Canvas>
  );
}
