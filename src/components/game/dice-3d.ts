/**
 * Dados 3D do Eclipse. Este arquivo (e o three.js) só é baixado na primeira rolagem animada.
 * Não há física nem sorteio aqui: os dados giram enquanto o servidor sorteia e depois
 * assentam exatamente na face que o servidor devolveu.
 */
import * as THREE from "three";
import type { DieGroup, ShownDie } from "@/lib/dice-plan";

const PHI = (1 + Math.sqrt(5)) / 2;
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

type FaceInfo = { normal: THREE.Vector3; up: THREE.Vector3 };
type DieModel = { geometry: THREE.BufferGeometry; faces: FaceInfo[]; edges: THREE.EdgesGeometry };

function signs(...values: number[][]) {
  const out: THREE.Vector3[] = [];
  for (const [x, y, z] of values) {
    for (const sx of x ? [1, -1] : [1])
      for (const sy of y ? [1, -1] : [1])
        for (const sz of z ? [1, -1] : [1]) out.push(v(sx * x!, sy * y!, sz * z!));
  }
  return out;
}

/** Faces do sólido convexo formado pelos vértices (cada plano que deixa todos de um lado). */
function hullFaces(vertices: THREE.Vector3[]) {
  const faces = new Map<string, THREE.Vector3[]>();
  const eps = 1e-4;
  for (let i = 0; i < vertices.length; i++)
    for (let j = i + 1; j < vertices.length; j++)
      for (let k = j + 1; k < vertices.length; k++) {
        const a = vertices[i]!;
        const normal = vertices[j]!.clone().sub(a).cross(vertices[k]!.clone().sub(a));
        if (normal.length() < eps) continue;
        normal.normalize();
        let d = normal.dot(a);
        const side = vertices.map((p) => normal.dot(p) - d);
        if (side.every((x) => x <= eps)) {
          // já aponta para fora
        } else if (side.every((x) => x >= -eps)) {
          normal.negate();
          d = -d;
        } else continue;
        const key = normal
          .toArray()
          .map((x) => x.toFixed(3))
          .join(",");
        if (faces.has(key)) continue;
        const onPlane = vertices.filter((p) => Math.abs(normal.dot(p) - d) < eps);
        faces.set(key, orderFace(onPlane, normal));
      }
  return [...faces.values()];
}

/** Ordena os vértices no sentido anti-horário visto de fora. */
function orderFace(points: THREE.Vector3[], normal: THREE.Vector3) {
  const center = points
    .reduce((sum, p) => sum.add(p), v(0, 0, 0))
    .multiplyScalar(1 / points.length);
  const a = points[0]!.clone().sub(center).normalize();
  const b = normal.clone().cross(a);
  const angle = (p: THREE.Vector3) => {
    const d = p.clone().sub(center);
    return Math.atan2(d.dot(b), d.dot(a));
  };
  return [...points].sort((p, q) => angle(p) - angle(q));
}

function solidFaces(sides: number): THREE.Vector3[][] {
  switch (sides) {
    case 4:
      return hullFaces([v(1, 1, 1), v(1, -1, -1), v(-1, 1, -1), v(-1, -1, 1)]);
    case 6:
      return hullFaces(signs([1, 1, 1]));
    case 8:
      return hullFaces([v(1, 0, 0), v(-1, 0, 0), v(0, 1, 0), v(0, -1, 0), v(0, 0, 1), v(0, 0, -1)]);
    case 12:
      return hullFaces([
        ...signs([1, 1, 1]),
        ...signs([0, 1 / PHI, PHI]),
        ...signs([1 / PHI, PHI, 0]),
        ...signs([PHI, 0, 1 / PHI]),
      ]);
    case 20:
      return hullFaces([...signs([0, 1, PHI]), ...signs([1, PHI, 0]), ...signs([PHI, 0, 1])]);
    case 10: {
      // Trapezoedro pentagonal: anel de 10 vértices em zigue-zague e dois ápices.
      const c = Math.cos(Math.PI / 5);
      const delta = 0.1056;
      const apex = (delta * (1 + c)) / (1 - c);
      const ring = Array.from({ length: 10 }, (_, i) =>
        v(Math.cos((i * Math.PI) / 5), Math.sin((i * Math.PI) / 5), i % 2 === 0 ? delta : -delta),
      );
      const top = v(0, 0, apex);
      const bottom = v(0, 0, -apex);
      const faces: THREE.Vector3[][] = [];
      for (let k = 0; k < 5; k++) {
        faces.push([top, ring[2 * k]!, ring[(2 * k + 1) % 10]!, ring[(2 * k + 2) % 10]!]);
        faces.push([
          bottom,
          ring[(2 * k + 1) % 10]!,
          ring[(2 * k + 2) % 10]!,
          ring[(2 * k + 3) % 10]!,
        ]);
      }
      return faces.map((face) => {
        const center = face.reduce((s, p) => s.add(p), v(0, 0, 0)).multiplyScalar(0.25);
        const normal = face[1]!
          .clone()
          .sub(face[0]!)
          .cross(face[3]!.clone().sub(face[0]!))
          .normalize();
        if (normal.dot(center) < 0) normal.negate();
        const ordered = orderFace(face, normal);
        const apexIndex = ordered.indexOf(face[0]!);
        return [...ordered.slice(apexIndex), ...ordered.slice(0, apexIndex)];
      });
    }
    default:
      throw new Error(`Dado d${sides} sem modelo 3D.`);
  }
}

function buildModel(sides: number): DieModel {
  const raw = solidFaces(sides);
  const radius = Math.max(...raw.flat().map((p) => p.length()));
  const polygons = raw.map((face) => face.map((p) => p.clone().multiplyScalar(1 / radius)));
  const positions: number[] = [];
  const uvs: number[] = [];
  const geometry = new THREE.BufferGeometry();
  const faces: FaceInfo[] = [];
  const frames = polygons.map((poly) => {
    const center = poly.reduce((s, p) => s.add(p), v(0, 0, 0)).multiplyScalar(1 / poly.length);
    const normal = poly[1]!.clone().sub(poly[0]!).cross(poly[2]!.clone().sub(poly[0]!)).normalize();
    if (normal.dot(center) < 0) normal.negate();
    const toward =
      poly.length === 4 && sides === 6
        ? poly[0]!.clone().add(poly[1]!).multiplyScalar(0.5)
        : poly[0]!.clone();
    const up = toward.sub(center);
    up.sub(normal.clone().multiplyScalar(up.dot(normal))).normalize();
    const right = up.clone().cross(normal);
    return { poly, center, normal, up, right };
  });
  const extent = Math.max(
    ...frames.flatMap(({ poly, center, up, right }) =>
      poly.map((p) => {
        const d = p.clone().sub(center);
        return Math.max(Math.abs(d.dot(up)), Math.abs(d.dot(right)));
      }),
    ),
  );
  frames.forEach(({ poly, center, normal, up, right }, index) => {
    // Na face do d10 o número fica no meio da parte larga, não no ápice.
    const textCenter = sides === 10 ? center.clone().add(up.clone().multiplyScalar(-0.12)) : center;
    const start = positions.length / 3;
    for (let i = 1; i < poly.length - 1; i++) {
      for (const p of [poly[0]!, poly[i]!, poly[i + 1]!]) {
        positions.push(p.x, p.y, p.z);
        const d = p.clone().sub(textCenter);
        uvs.push(d.dot(right) / (2 * extent) + 0.5, d.dot(up) / (2 * extent) + 0.5);
      }
    }
    geometry.addGroup(start, positions.length / 3 - start, index);
    faces.push({ normal, up });
  });
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.computeVertexNormals();
  return { geometry, faces, edges: new THREE.EdgesGeometry(geometry, 1) };
}

const fontSize: Record<number, number> = { 4: 62, 6: 104, 8: 70, 10: 70, 12: 90, 20: 58 };

function faceTexture(label: string, sides: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(128, 128, 10, 128, 128, 180);
  gradient.addColorStop(0, "#2a251d");
  gradient.addColorStop(1, "#15130f");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = "#f2c879";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `600 ${fontSize[sides] ?? 64}px "IBM Plex Mono", ui-monospace, monospace`;
  ctx.shadowColor = "rgba(242,200,121,0.55)";
  ctx.shadowBlur = 10;
  ctx.fillText(label, 128, 132);
  if ((label === "6" || label === "9") && sides >= 6) {
    ctx.fillRect(
      128 - fontSize[sides]! * 0.22,
      132 + fontSize[sides]! * 0.42,
      fontSize[sides]! * 0.44,
      5,
    );
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

const models = new Map<number, DieModel>();
const textures = new Map<string, THREE.Texture>();
function model(sides: number) {
  let found = models.get(sides);
  if (!found) {
    found = buildModel(sides);
    models.set(sides, found);
  }
  return found;
}
function texture(sides: number, face: number) {
  const key = `${sides}:${face}`;
  let found = textures.get(key);
  if (!found) {
    found = faceTexture(String(face + 1), sides);
    textures.set(key, found);
  }
  return found;
}

type Die = {
  sides: number;
  mesh: THREE.Mesh;
  materials: THREE.MeshStandardMaterial[];
  edges: THREE.LineSegments;
  spin: THREE.Vector3;
  start: THREE.Vector3;
  rest: THREE.Vector3;
  hop: number;
  target?: THREE.Quaternion;
  settleFrom?: THREE.Quaternion;
  dropped?: boolean;
  /** 20 natural (dourado) ou 1 natural (vermelho) no d20 que vale. */
  tone?: "gold" | "red" | undefined;
};

const ease = (t: number) => 1 - Math.pow(1 - t, 3);

export class DiceStage {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  private dice: Die[] = [];
  private frame = 0;
  private clock = new THREE.Clock();
  private elapsed = 0;
  private settleStart = -1;
  private settleDone: (() => void) | undefined;
  private disposed = false;

  constructor(private canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.camera.position.set(0, -7, 21);
    this.camera.lookAt(0, -0.4, 0);
    this.scene.add(new THREE.AmbientLight(0xfff1dc, 1.1));
    const key = new THREE.DirectionalLight(0xffe2b0, 2.4);
    key.position.set(4, -6, 12);
    this.scene.add(key);
    const rim = new THREE.DirectionalLight(0xe0a23b, 1.2);
    rim.position.set(-8, 6, 4);
    this.scene.add(rim);
    this.resize();
    window.addEventListener("resize", this.resize);
  }

  private resize = () => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  };

  /** Começa a jogar os dados enquanto o resultado não chega. */
  start(groups: DieGroup[]) {
    const list = groups.flatMap((group) => Array.from({ length: group.count }, () => group.sides));
    const visibleWidth = 2 * Math.tan((15 * Math.PI) / 180) * 22 * this.camera.aspect;
    const usable = Math.min(visibleWidth * 0.62, 16);
    const perRow = Math.min(6, list.length);
    const size = Math.min(1.25, usable / (perRow * 2.6));
    list.forEach((sides, index) => {
      const { geometry, faces, edges } = model(sides);
      const materials = faces.map(
        (_, face) =>
          new THREE.MeshStandardMaterial({
            map: texture(sides, face),
            roughness: 0.42,
            metalness: 0.15,
            transparent: true,
            emissive: new THREE.Color(0xe0a23b),
            emissiveIntensity: 0,
          }),
      );
      const mesh = new THREE.Mesh(geometry, materials);
      mesh.scale.setScalar(size);
      const line = new THREE.LineSegments(
        edges,
        new THREE.LineBasicMaterial({ color: 0xe0a23b, transparent: true, opacity: 0.55 }),
      );
      mesh.add(line);
      const row = Math.floor(index / perRow);
      const inRow = Math.min(perRow, list.length - row * perRow);
      const column = index % perRow;
      const rows = Math.ceil(list.length / perRow);
      const rest = v(
        (column - (inRow - 1) / 2) * size * 2.6,
        1 + ((rows - 1) / 2 - row) * size * 2.6,
        0,
      );
      const start = v(rest.x * 0.4 + (Math.random() - 0.5) * 6, -12 - Math.random() * 2, 5);
      mesh.position.copy(start);
      mesh.quaternion.setFromEuler(
        new THREE.Euler(Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28),
      );
      const spin = v(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5)
        .normalize()
        .multiplyScalar(9 + Math.random() * 5);
      this.scene.add(mesh);
      this.dice.push({
        sides,
        mesh,
        materials,
        edges: line,
        spin,
        start,
        rest,
        hop: Math.random() * 6,
      });
    });
    this.clock.start();
    this.loop();
  }

  /** Faz cada dado parar mostrando o valor sorteado pelo servidor. */
  settle(values: ShownDie[]) {
    return new Promise<void>((resolve) => {
      this.dice.forEach((die, index) => {
        const shown = values[index];
        const value = shown && shown.sides === die.sides ? shown.value : 1;
        die.dropped = shown?.dropped ?? false;
        die.tone =
          die.sides === 20 && !die.dropped && value === 20
            ? "gold"
            : die.sides === 20 && !die.dropped && value === 1
              ? "red"
              : undefined;
        const face = model(die.sides).faces[Math.max(0, Math.min(die.sides - 1, value - 1))]!;
        const toward = this.camera.position.clone().sub(die.rest).normalize();
        const cameraUp = v(0, 1, 0).applyQuaternion(this.camera.quaternion);
        const up = cameraUp.sub(toward.clone().multiplyScalar(cameraUp.dot(toward))).normalize();
        const source = new THREE.Matrix4().makeBasis(
          face.up.clone().cross(face.normal),
          face.up,
          face.normal,
        );
        const target = new THREE.Matrix4().makeBasis(up.clone().cross(toward), up, toward);
        const twist = new THREE.Quaternion().setFromAxisAngle(toward, (Math.random() - 0.5) * 0.35);
        die.target = twist.multiply(
          new THREE.Quaternion().setFromRotationMatrix(target.multiply(source.transpose())),
        );
      });
      this.settleStart = this.elapsed;
      this.settleDone = resolve;
    });
  }

  private loop = () => {
    if (this.disposed) return;
    const dt = Math.min(0.05, this.clock.getDelta());
    this.elapsed += dt;
    const settling = this.settleStart >= 0;
    const s = settling ? Math.min(1, (this.elapsed - this.settleStart) / 0.95) : 0;
    for (const die of this.dice) {
      const arrive = ease(Math.min(1, this.elapsed / 0.55));
      const base = die.start.clone().lerp(die.rest, arrive);
      const bounce =
        Math.abs(Math.sin(this.elapsed * 7 + die.hop)) * (settling ? 1.1 * (1 - s) : 1.1);
      die.mesh.position.set(base.x, base.y, base.z + bounce + (1 - arrive) * 3);
      const speed = settling ? 1 - ease(s) : 1;
      const delta = new THREE.Quaternion().setFromAxisAngle(
        die.spin.clone().normalize(),
        die.spin.length() * speed * dt,
      );
      die.mesh.quaternion.premultiply(delta);
      if (settling && die.target) die.mesh.quaternion.slerp(die.target, ease(s) * 0.5 + s * 0.5);
      if (s >= 1 && die.target) {
        die.mesh.quaternion.copy(die.target);
        die.mesh.position.copy(die.rest);
        const pulse = Math.sin(this.elapsed * (die.tone ? 7 : 4));
        const glow = die.dropped ? 0 : die.tone ? 0.45 + pulse * 0.2 : 0.08 + pulse * 0.03;
        const edges = die.edges.material as THREE.LineBasicMaterial;
        for (const material of die.materials) {
          material.opacity = die.dropped ? 0.38 : 1;
          material.emissiveIntensity = glow;
          if (die.tone === "gold") material.emissive.setHex(0xffc94d);
          if (die.tone === "red") material.emissive.setHex(0xd8322a);
        }
        edges.opacity = die.dropped ? 0.15 : 0.9;
        if (die.tone === "gold") edges.color.setHex(0xffe08a);
        if (die.tone === "red") edges.color.setHex(0xff5a4a);
        // Pequeno pulo de comemoração (ou tremida no 1) depois de assentar.
        const after = this.elapsed - this.settleStart - 0.95;
        if (die.tone === "gold" && after < 0.6)
          die.mesh.position.z = Math.sin((after / 0.6) * Math.PI) * 1.4;
        if (die.tone === "red" && after < 0.5)
          die.mesh.position.x = die.rest.x + Math.sin(after * 60) * 0.12 * (1 - after / 0.5);
      }
    }
    if (s >= 1 && this.settleDone) {
      const done = this.settleDone;
      this.settleDone = undefined;
      done();
    }
    this.renderer.render(this.scene, this.camera);
    this.frame = requestAnimationFrame(this.loop);
  };

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    window.removeEventListener("resize", this.resize);
    for (const die of this.dice) {
      die.materials.forEach((material) => material.dispose());
      (die.edges.material as THREE.Material).dispose();
    }
    this.renderer.dispose();
  }
}

export function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Usado nos testes: quantas faces cada modelo gera. */
export function faceCounts() {
  return Object.fromEntries(
    [4, 6, 8, 10, 12, 20].map((sides) => [sides, solidFaces(sides).length]),
  );
}
