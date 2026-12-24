import { Canvas, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { BufferGeometry, Color, Curve, DoubleSide, Quaternion, Shape, TubeGeometry, Vector2, Vector3, type Group, type Mesh, type ShaderMaterial } from 'three';
import { camera, group as place, launch, links, nodes, orbit, planet, pods } from '../lib/orbit';

/** Theme colours by their CSS variable name. */
export type SceneColors = Record<'a' | 'b' | 'c' | 'planet-1' | 'planet-2' | 'planet-3' | 'trail' | 'flame' | 'hull' | 'hull-dark' | 'star-3', string>;

const lapSeconds = 26;
const vertex = `
  varying vec3 at; varying vec3 facing; varying vec3 view;
  void main() {
    at = position;
    facing = normalize(normalMatrix * normal);
    vec4 seen = modelViewMatrix * vec4(position, 1.0);
    view = normalize(-seen.xyz);
    gl_Position = projectionMatrix * seen;
  }`;

/** Soft cloud bands, light from the upper left and a bright rim. */
const planetSurface = `
  uniform vec3 light, middle, deep; uniform float size;
  varying vec3 at; varying vec3 facing; varying vec3 view;
  void main() {
    float height = at.y / size;
    float wave = sin(at.x * 2.4 + height * 6.0) * 0.05 + sin(at.z * 3.3 - height * 9.0) * 0.035;
    float band = mix(sin((height + wave) * 11.0), sin((height + wave * 1.8) * 24.0), 0.35) * 0.5 + 0.5;
    vec3 surface = mix(middle, light, smoothstep(0.2, 1.0, band) * 0.75);
    float sun = dot(facing, normalize(vec3(-0.55, 0.52, 0.65))) * 0.6 + 0.42;
    vec3 color = mix(deep, surface, smoothstep(0.02, 0.72, sun));
    color = mix(color, light, pow(1.0 - max(dot(facing, view), 0.0), 3.0) * 0.6);
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }`;

const ringSurface = `
  uniform vec3 light, middle; uniform float inner, outer;
  varying vec3 at;
  void main() {
    float r = (length(at.xy) - inner) / (outer - inner);
    float grooves = 0.62 + 0.24 * sin(r * 38.0) + 0.14 * sin(r * 91.0 + 1.0);
    float edges = smoothstep(0.0, 0.06, r) * smoothstep(1.0, 0.9, r) * (0.25 + 0.75 * smoothstep(0.015, 0.05, abs(r - 0.6)));
    gl_FragColor = vec4(mix(light, middle, r), grooves * edges * 0.9);
    #include <colorspace_fragment>
  }`;

/** A tube along the whole orbit. Only the part behind the rocket is visible. */
const tailVertex = `
  uniform float head; varying float fade;
  void main() {
    float behind = fract(head - uv.x);
    fade = behind < 0.17 ? 1.0 - behind / 0.17 : 0.0;
    vec3 thin = position - normal * 0.045 * (1.0 - fade * 0.8);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(thin, 1.0);
  }`;
const tailSurface = `
  uniform vec3 color; varying float fade;
  void main() {
    if (fade <= 0.0) discard;
    gl_FragColor = vec4(color, fade * fade * 0.85);
    #include <colorspace_fragment>
  }`;

function Planet({ colors }: { colors: SceneColors }) {
  const ball = useRef<Mesh>(null);
  const uniforms = useMemo(
    () => ({
      light: { value: new Color(colors['planet-1']) },
      middle: { value: new Color(colors['planet-2']) },
      deep: { value: new Color(colors['planet-3']) },
      size: { value: planet.size },
      inner: { value: planet.ring[0] },
      outer: { value: planet.ring[1] },
    }),
    [colors],
  );
  useFrame(({ clock }) => {
    if (ball.current) ball.current.rotation.y = clock.elapsedTime * 0.12;
  });
  return (
    <group rotation={planet.tilt}>
      <mesh ref={ball}>
        <sphereGeometry args={[planet.size, 64, 48]} />
        <shaderMaterial vertexShader={vertex} fragmentShader={planetSurface} uniforms={uniforms} />
      </mesh>
      <mesh rotation-x={Math.PI / 2}>
        <ringGeometry args={[planet.ring[0], planet.ring[1], 128]} />
        <shaderMaterial vertexShader={vertex} fragmentShader={ringSurface} uniforms={uniforms} side={DoubleSide} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}

/** The outlines of lib/rocket.ts, turned around the middle. */
function buildRocket() {
  const profile = (points: [number, number][]) => points.map(([x, y]) => new Vector2(x, y));
  const fin = new Shape(profile([[7.3, -10], [17, -33], [17, -43], [7.3, -34]]));
  return {
    hull: profile([[7.5, -34], [7.5, 22], [7.1, 27], [6.3, 32], [4.6, 40], [2.4, 46.5], [0, 50]]),
    nose: profile([[6.6, 31.5], [4.8, 40], [2.6, 46.6], [0, 50.6]]),
    fin,
  };
}

/** The orbit as a curve that counts in laps, so the tail and the rocket agree. */
class Orbit extends Curve<Vector3> {
  getPoint(lap: number) {
    return new Vector3(...orbit(lap));
  }
  getPointAt(lap: number) {
    return this.getPoint(lap);
  }
  getTangentAt(lap: number) {
    return this.getTangent(lap);
  }
}

function Rocket({ colors }: { colors: SceneColors }) {
  const body = useRef<Group>(null);
  const fire = useRef<Mesh>(null);
  const tail = useRef<ShaderMaterial>(null);
  const shapes = useMemo(buildRocket, []);
  const { tube, line } = useMemo(() => {
    const curve = new Orbit();
    return { tube: new TubeGeometry(curve, 260, 0.045, 8, true), line: new BufferGeometry().setFromPoints(curve.getPoints(160)) };
  }, []);
  const uniforms = useMemo(() => ({ head: { value: launch }, color: { value: new Color(colors.trail) } }), [colors]);

  useFrame(({ clock }) => {
    if (!body.current || !fire.current || !tail.current) return;
    const lap = launch + clock.elapsedTime / lapSeconds;
    const ahead = new Vector3(...orbit(lap + 0.004)).sub(body.current.position.set(...orbit(lap)));
    body.current.quaternion.copy(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), ahead.normalize()));
    fire.current.scale.y = 0.9 + 0.2 * Math.sin(clock.elapsedTime * 31) * Math.sin(clock.elapsedTime * 17);
    // The tail starts just behind the engine.
    tail.current.uniforms.head.value = lap - 0.02;
  });

  return (
    <>
      <lineLoop geometry={line}>
        <lineBasicMaterial color={colors.c} transparent opacity={0.22} />
      </lineLoop>
      <mesh geometry={tube}>
        <shaderMaterial ref={tail} vertexShader={tailVertex} fragmentShader={tailSurface} uniforms={uniforms} transparent depthWrite={false} />
      </mesh>
      <group ref={body}>
        <group scale={0.0088}>
          <mesh>
            <latheGeometry args={[shapes.hull, 28]} />
            <meshStandardMaterial color={colors.hull} roughness={0.55} />
          </mesh>
          <mesh>
            <latheGeometry args={[shapes.nose, 28]} />
            <meshStandardMaterial color={colors.b} roughness={0.5} />
          </mesh>
          {[-0.5, -6].map((y) => (
            <mesh key={y} position-y={y}>
              <cylinderGeometry args={[7.6, 7.6, y < -1 ? 1.5 : 3, 28, 1, true]} />
              <meshStandardMaterial color={colors['hull-dark']} />
            </mesh>
          ))}
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} rotation-y={(i * Math.PI) / 2 + 0.5}>
              <shapeGeometry args={[shapes.fin]} />
              <meshStandardMaterial color={colors.b} side={DoubleSide} />
            </mesh>
          ))}
          <mesh position-y={-37.5}>
            <cylinderGeometry args={[4.2, 5.8, 7, 20]} />
            <meshStandardMaterial color={colors['hull-dark']} />
          </mesh>
          <group ref={fire} position-y={-41}>
            <mesh position-y={-15} rotation-x={Math.PI}>
              <coneGeometry args={[4.6, 30, 18]} />
              <meshBasicMaterial color={colors.flame} transparent opacity={0.85} />
            </mesh>
            <mesh position-y={-8} rotation-x={Math.PI}>
              <coneGeometry args={[2.8, 16, 18]} />
              <meshBasicMaterial color="#fff3c4" />
            </mesh>
          </group>
        </group>
      </group>
    </>
  );
}

function Cluster({ colors }: { colors: SceneColors }) {
  const lines = useMemo(() => new BufferGeometry().setFromPoints(links.flat().map((p) => new Vector3(...p))), []);
  const packets = useRef<(Mesh | null)[]>([]);
  useFrame(({ clock }) => {
    packets.current.forEach((packet, i) => {
      const from = nodes[i];
      const to = nodes[(i + 1) % nodes.length];
      packet?.position.set(...from).lerp(new Vector3(...to), (clock.elapsedTime * 0.2 + i * 0.37) % 1);
    });
  });
  return (
    <>
      <lineSegments geometry={lines}>
        <lineBasicMaterial color={colors.c} transparent opacity={0.4} />
      </lineSegments>
      {nodes.map((node, i) => (
        <mesh key={i} position={node}>
          <octahedronGeometry args={[0.2]} />
          <meshStandardMaterial color={colors.b} flatShading roughness={0.6} />
        </mesh>
      ))}
      {pods.map((pod, i) => (
        <mesh key={i} position={pod.at}>
          <sphereGeometry args={[0.06, 12, 12]} />
          <meshStandardMaterial color={colors.c} />
        </mesh>
      ))}
      {nodes.map((_, i) => (
        <mesh key={i} ref={(mesh) => void (packets.current[i] = mesh)}>
          <sphereGeometry args={[0.05, 10, 10]} />
          <meshBasicMaterial color={colors['star-3']} />
        </mesh>
      ))}
    </>
  );
}

function World({ colors }: { colors: SceneColors }) {
  const group = useRef<Group>(null);
  useFrame(({ clock, pointer }) => {
    if (!group.current) return;
    group.current.rotation.y = clock.elapsedTime * 0.05 + pointer.x * 0.1;
    group.current.rotation.x = place.lean - pointer.y * 0.05;
  });
  return (
    <group ref={group} position-x={place.x} rotation-x={place.lean}>
      <Planet colors={colors} />
      <Cluster colors={colors} />
      <Rocket colors={colors} />
    </group>
  );
}

export default function PlanetScene({ colors, active, onReady }: { colors: SceneColors; active: boolean; onReady: () => void }) {
  return (
    <Canvas flat dpr={[1, 1.5]} camera={{ position: [0, 0, camera.distance], fov: camera.angle }} frameloop={active ? 'always' : 'never'} gl={{ antialias: true, powerPreference: 'low-power' }} onCreated={onReady} aria-hidden="true">
      <ambientLight intensity={1.7} />
      <directionalLight position={[-4, 4.5, 6]} intensity={2} />
      <World colors={colors} />
    </Canvas>
  );
}
