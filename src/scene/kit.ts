// Shared pieces for the bench models: colours, materials, small builders, drawn textures.
import { BoxGeometry, BufferAttribute, CanvasTexture, CylinderGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace, type Material, type Object3D } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export const C = { wall: "#f7b526", ink: "#17193b", white: "#ffffff", paper: "#f3f1ec", red: "#e2412a", blue: "#2a5fe8", steel: "#b9bfd0", green: "#1fa463", gold: "#e59a05" };

const cache = new Map<string, MeshStandardMaterial>();
export function mat(color: string, roughness = 0.62, metalness = 0): MeshStandardMaterial {
  const k = color + roughness + metalness;
  if (!cache.has(k)) cache.set(k, new MeshStandardMaterial({ color, roughness, metalness }));
  return cache.get(k)!;
}
/** A lamp whose colour can change on its own. */
export const lamp = (color: string) => new MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.9, roughness: 0.4 });

export function add(parent: Object3D, mesh: Mesh, x = 0, y = 0, z = 0): Mesh {
  mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = true; parent.add(mesh); return mesh;
}
export const box = (w: number, h: number, d: number, m: Material, r = 0.05) =>
  new Mesh(r ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new BoxGeometry(w, h, d), m);
export const cyl = (top: number, bottom: number, h: number, m: Material, seg = 40) => new Mesh(new CylinderGeometry(top, bottom, h, seg), m);

/** A screen or sheet drawn with canvas. `draw` can be called again whenever its content changes. */
export function sheet(w: number, h: number, px: number, draw: (c: CanvasRenderingContext2D, W: number, H: number) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = px; canvas.height = Math.round((px * h) / w);
  const ctx = canvas.getContext("2d")!, map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace; map.anisotropy = 4;
  const redraw = () => { draw(ctx, canvas.width, canvas.height); map.needsUpdate = true; };
  redraw();
  const mesh = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map, toneMapped: false }));
  return { mesh, map, redraw };
}
export const font = (size: number, weight = 700) => `${weight} ${size}px "Archivo Variable", Arial, sans-serif`;

/** Paper that feeds out of a slot: rises, then curls back. `out` is 0..1 of its length. */
export function feed(mesh: Mesh, length: number, out: number) {
  const pos = mesh.geometry.attributes.position as BufferAttribute, uv = mesh.geometry.attributes.uv as BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const s = uv.getY(i) * length * out, bend = Math.max(0, s - 0.55), a = Math.min(bend * 0.9, 2);
    pos.setY(i, Math.min(s, 0.55) + Math.sin(a) / 0.9); pos.setZ(i, -(1 - Math.cos(a)) / 0.9);
  }
  pos.needsUpdate = true; mesh.geometry.computeVertexNormals();
}
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** 0..1 progress of `t` between a and b, eased. */
export const ease = (t: number, a = 0, b = 1) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
export { Group };
