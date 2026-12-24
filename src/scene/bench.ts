// The first screen: a white bench across the page, me behind it, and the things I've made on top.
// The wall is the page's own background (the canvas is see-through) and the bench front is the next section's white.
import { DirectionalLight, HemisphereLight, Mesh, MeshBasicMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Raycaster, Scene, ShadowMaterial, SRGBColorSpace, TextureLoader, Vector2, Vector3, WebGLRenderer } from "three";
import { box, ease, mat, type Group } from "./kit";
import { models, type Model } from "./items";
import type { Item } from "../data/bench";

type Id = Item["id"];
type Spot = { x: number; z: number; turn: number; scale: number };
// Wide: one row, me on the right; the picked one comes forward and its neighbours make room.
// Narrow: two rows; the picked one comes to the front and grows, the rest step aside and stay in view.
const WIDE: Record<Id, Spot> = {
  signal: { x: -6.05, z: 0.6, turn: 0.28, scale: 0.92 }, crash: { x: -3.95, z: 0.7, turn: 0.18, scale: 0.8 }, gate: { x: -1.85, z: 1, turn: 0.22, scale: 0.82 },
  laptop: { x: 0.3, z: 1.2, turn: 0.16, scale: 0.88 }, chip: { x: 2.3, z: 1.5, turn: 0, scale: 0.86 }, database: { x: 4.15, z: 1.2, turn: -0.1, scale: 0.86 }, printer: { x: 6.2, z: 0.9, turn: -0.2, scale: 0.92 },
};
const NARROW: Record<Id, Spot> = {
  signal: { x: -2.2, z: -0.5, turn: 0.26, scale: 0.86 }, laptop: { x: 0, z: 0, turn: 0, scale: 0.84 }, crash: { x: 2.2, z: -0.4, turn: -0.22, scale: 0.8 },
  gate: { x: -1.95, z: 2.2, turn: 0.2, scale: 0.62 }, chip: { x: -0.55, z: 2.35, turn: 0, scale: 0.6 }, printer: { x: 0.8, z: 2.3, turn: -0.1, scale: 0.6 }, database: { x: 2.1, z: 2.2, turn: -0.1, scale: 0.6 },
};
// where the other six stand while one is picked: three each side, front ones further out
const ASIDE = [[-2.1, -0.7], [-2.15, 0.75], [-2.1, 2.2], [2.1, -0.7], [2.15, 0.75], [2.1, 2.2]];
const LOOP = 7; // seconds before a picked thing does its act again
const FOV = 30, TAN = Math.tan((FOV * Math.PI) / 360), TALL = 6.5;

export type Bench = { pick: (id: Id | null) => void; tagAt: (id: Id) => { x: number; y: number }; dispose: () => void };

export async function mountBench(canvas: HTMLCanvasElement, title: HTMLElement, photo: string, on: { pick: (id: Id | null) => void; layout: (wide: boolean) => void }): Promise<Bench> {
  await Promise.all([document.fonts.load('700 24px "Archivo Variable"'), document.fonts.ready]);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene(), camera = new PerspectiveCamera(FOV, 1, 1, 60);

  scene.add(new HemisphereLight("#ffffff", "#f3e2bd", 2.1));
  const sun = new DirectionalLight("#fff3dc", 2.6); sun.position.set(6, 10, 9); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 1024); sun.shadow.radius = 5; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 7, bottom: -4, near: 2, far: 30 }); scene.add(sun);

  // the bench: flat page white, with only shadows on it, so it runs into the page below
  const white = new MeshBasicMaterial({ color: "#ffffff", toneMapped: false });
  const top = box(80, 6, 4.6, white, 0); top.position.set(0, -3, 0.9); scene.add(top);
  const shade = new Mesh(new PlaneGeometry(80, 4.6), new ShadowMaterial({ color: "#17193b", opacity: 0.24 }));
  shade.rotation.x = -Math.PI / 2; shade.position.set(0, 0.004, 0.9); shade.receiveShadow = true; scene.add(shade);
  const lip = box(80, 0.09, 0.02, new MeshBasicMaterial({ color: "#dfe1ea", toneMapped: false }), 0); lip.position.set(0, -0.045, 3.205); scene.add(lip);

  // me, standing behind it, with a flat print-like shadow on the wall
  const map = await new TextureLoader().loadAsync(photo); map.colorSpace = SRGBColorSpace; map.anisotropy = 4;
  const ratio = map.image.width / map.image.height, plane = new PlaneGeometry(TALL * ratio, TALL);
  const meMesh = new Mesh(plane, new MeshBasicMaterial({ map, transparent: true, alphaTest: 0.03, toneMapped: false }));
  const back = new Mesh(plane, new MeshBasicMaterial({ map, transparent: true, color: "#000000", opacity: 0.1, depthWrite: false }));
  scene.add(back, meMesh);

  const ids = Object.keys(models) as Id[];
  const items = new Map<Id, Model & { spot: Spot; on: number; at: number; drop: number }>();
  ids.forEach((id) => { const m = models[id](); m.group.userData.id = id; scene.add(m.group); items.set(id, { ...m, spot: WIDE[id], on: 0, at: -99, drop: 0 }); });

  let wide = true, squeeze = 1, w = 1, h = 1, picked: Id | null = null, hover: Id | null = null, dirty = 3;
  const eye = new Vector3(), look = new Vector3(), pointer = new Vector2(), drift = new Vector2(), v = new Vector3();
  let settle = true; // jump straight to place after a resize
  const heightOnScreen = (y: number, z: number) => { v.set(0, y, z).project(camera); return ((1 - v.y) / 2) * h; };
  const solve = (lo: number, hi: number, tooLow: (x: number) => boolean) => { for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (tooLow(m)) lo = m; else hi = m; } return (lo + hi) / 2; };

  const resize = () => {
    w = canvas.clientWidth; h = canvas.clientHeight; if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false);
    camera.aspect = w / h; wide = camera.aspect > 1.5; camera.updateProjectionMatrix();
    if (wide) { eye.set(0, 4.3, 16); squeeze = Math.min(1.25, (2 * TAN * 15 * camera.aspect) / 15.2); }
    else eye.set(0, 5.2, 2.2 + Math.max(2.8 / (TAN * camera.aspect), 11.5)); // the front row fills the width
    ids.forEach((id) => (items.get(id)!.spot = (wide ? WIDE : NARROW)[id])); settle = true;
    // tilt until the bench's front edge sits just above the bottom of the picture
    const aim = (y: number) => { look.set(0, y, 0); camera.position.copy(eye); camera.lookAt(look); camera.updateMatrixWorld(); };
    aim(solve(-2, 7, (y) => { aim(y); return heightOnScreen(-0.09, 3.2) < h - 16; }));
    // then size me so my head clears the title (narrow) or the top (wide)
    const headAt = wide ? h * 0.07 : title.getBoundingClientRect().bottom - canvas.getBoundingClientRect().top + 14;
    const head = solve(0, 12, (y) => heightOnScreen(y, -1.75) > headAt), k = Math.min(1.25, (head + 0.75) / TALL), x = wide ? 3.35 * squeeze : 0;
    meMesh.scale.setScalar(k); back.scale.setScalar(k);
    meMesh.position.set(x, (TALL * k) / 2 - 0.75, -1.75); back.position.set(x + 0.2, (TALL * k) / 2 - 0.83, -2.1);
    on.layout(wide); dirty = 3; start();
  };

  const ray = new Raycaster(), hit = (e: PointerEvent): Id | null => {
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera);
    let o = ray.intersectObjects(ids.map((id) => items.get(id)!.group).filter((g) => g.visible), true)[0]?.object as Group | undefined;
    while (o && !o.userData.id) o = o.parent as Group; return (o?.userData.id as Id) ?? null;
  };
  const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; const r = canvas.getBoundingClientRect(); pointer.set((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5); const n = hit(e); if (n !== hover) { hover = n; canvas.style.cursor = n ? "pointer" : ""; } };
  const click = (e: MouseEvent) => { const id = hit(e as PointerEvent); on.pick(id === picked ? null : id); };
  canvas.addEventListener("pointermove", move); canvas.addEventListener("click", click);
  let seen = true, frame = 0, last = performance.now(), t = 0;
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) start(); }); io.observe(canvas);
  const loop = (now: number) => {
    frame = 0; if (!seen || document.hidden) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
    if (!still) drift.lerp(pointer, 1 - Math.exp(-dt * 3));
    camera.position.set(eye.x + drift.x * 0.7, eye.y - drift.y * 0.4, eye.z); camera.lookAt(look);
    for (const id of ids) { const it = items.get(id)!; it.on += ((picked === id ? 1 : 0) - it.on) * (still ? 1 : 1 - Math.exp(-dt * 7)); if (it.on < 0.002) it.on = 0; }
    ids.forEach((id, i) => {
      const it = items.get(id)!;
      // on load each thing is set down on the bench, left to right
      it.drop = still ? 1 : ease(t, 0.15 + i * 0.09, 0.6 + i * 0.09);
      const s = it.spot, lift = (1 - it.drop) * 1.6, g = it.group;
      if (wide) {
        let push = 0, others = 0;
        for (const o of ids) if (o !== id) { const other = items.get(o)!; push += other.on * Math.sign(s.x - other.spot.x) * 0.6; others = Math.max(others, other.on); }
        g.position.set((s.x * (1 - 0.08 * it.on) + push) * squeeze, lift + (hover === id && picked !== id ? 0.08 : 0), s.z + it.on * 0.5);
        g.rotation.y = s.turn * (1 - 0.4 * it.on); g.scale.setScalar(s.scale * Math.min(1.1, squeeze * 1.1 + 0.06) * (1 + 0.55 * it.on) * (1 - 0.14 * others)); g.visible = it.drop > 0.001;
      } else {
        const rest = picked && picked !== id ? ASIDE[ids.filter((o) => o !== picked).indexOf(id)] : null, mine = picked === id;
        const x = mine ? 0 : rest ? rest[0] : s.x, z = mine ? 1.9 : rest ? rest[1] : s.z, size = mine ? (id === "crash" ? 1.05 : 1.15) : rest ? 0.5 : s.scale, k = settle || still ? 1 : 1 - Math.exp(-dt * 7);
        g.position.set(g.position.x + (x - g.position.x) * k, lift, g.position.z + (z - g.position.z) * k);
        g.rotation.y = s.turn * (mine ? 0.5 : 1); g.scale.setScalar(g.scale.x + (size - g.scale.x) * k); g.visible = it.drop > 0.001;
      }
      it.tick(still ? 1 : t, it.on, still ? 99 : (t - it.at) % LOOP);
    });
    settle = false; renderer.render(scene, camera);
    if (!still || dirty-- > 0) start();
  };
  const start = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(loop); } };
  document.addEventListener("visibilitychange", start);
  const ro = new ResizeObserver(resize); ro.observe(canvas); ro.observe(title); resize();

  return {
    pick: (id) => { picked = id; if (id) items.get(id)!.at = t; dirty = 4; start(); },
    tagAt: (id) => { const s = items.get(id)!.spot; camera.position.copy(eye); camera.lookAt(look); camera.updateMatrixWorld(); v.set(s.x * squeeze, 0, s.z).project(camera); return { x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * h }; },
    dispose: () => { cancelAnimationFrame(frame); ro.disconnect(); io.disconnect(); renderer.dispose(); },
  };
}
