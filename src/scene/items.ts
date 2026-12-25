// The things on the bench. Each returns its model and `tick(time, on)`: `on` eases 0 to 1 while the item is picked,
// and `since` is seconds since it was picked, so each one can do its thing.
import { CatmullRomCurve3, CircleGeometry, Color, Mesh, MeshStandardMaterial, SphereGeometry, Vector3 } from "three";
import { C, Group, add, box, cyl, ease, font, lamp, mat, sheet } from "./kit";
import type { Item } from "../data/bench";

export type Model = { group: Group; tick: (time: number, on: number, since: number) => void };
const RED = new Color(C.red), GREEN = new Color(C.green);
const setLamp = (m: MeshStandardMaterial, bad: number) => { m.color.copy(GREEN).lerp(RED, bad); m.emissive.copy(m.color); };
/** A cube standing for a piece of data, hopping from a to b. */
const hop = (m: Mesh, a: Vector3, b: Vector3, k: number, height = 0.8) => { m.position.lerpVectors(a, b, k); m.position.y += Math.sin(k * Math.PI) * height; m.rotation.y = k * Math.PI; };

/** A phone whose orders wait while the mast is down, then go. */
function signal(): Model {
  const group = new Group(), phone = new Group(); phone.position.set(-0.42, 0.02, 0.1); phone.rotation.set(-0.2, 0.16, 0); group.add(phone);
  add(phone, box(0.98, 1.85, 0.1, mat(C.ink), 0.05), 0, 0.93, 0);
  let state = "";
  const screen = sheet(0.88, 1.74, 220, (c, W, H) => {
    const [, bars, waiting] = state.split("|"), down = bars === "0";
    c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); c.fillStyle = down ? C.red : C.blue; c.fillRect(0, 0, W, 78);
    c.fillStyle = "#fff"; c.font = font(24); c.textAlign = "left"; c.fillText(down ? "No signal" : "Online", 18, 48);
    for (let i = 0; i < 5; i++) {
      const y = 98 + i * 64; c.fillStyle = "#e9ecf5"; c.fillRect(14, y, W - 28, 52); c.fillStyle = C.ink; c.fillRect(28, y + 14, 78 + (i % 2) * 22, 9);
      c.globalAlpha = 0.4; c.fillRect(28, y + 31, 56, 7); c.globalAlpha = 1; c.fillStyle = i < +waiting ? C.gold : C.green; c.beginPath(); c.arc(W - 38, y + 26, 11, 0, 7); c.fill();
    }
  });
  add(phone, screen.mesh, 0, 0.93, 0.052).castShadow = false;
  const mast = new Group(); mast.position.set(0.72, 0, -0.1); group.add(mast);
  add(mast, cyl(0.26, 0.32, 0.1, mat(C.ink)), 0, 0.05, 0); add(mast, cyl(0.035, 0.07, 1.75, mat(C.white)), 0, 0.95, 0);
  for (const [y, w] of [[1.3, 0.62], [1.58, 0.42]]) add(mast, box(w, 0.05, 0.05, mat(C.blue), 0.01), 0, y, 0);
  const light = lamp(C.green); add(mast, new Mesh(new SphereGeometry(0.1, 20, 14), light), 0, 1.9, 0);
  const orders = [0, 1, 2].map((i) => add(group, box(0.2, 0.2, 0.2, mat(C.gold), 0.03))), top = new Vector3(0.72, 1.85, -0.1);
  return { group, tick: (time, on, since) => {
    const t = on > 0.05 ? since : 99, down = t > 0.2 && t < 2.6, sent = orders.filter((_, i) => t > 3.1 + i * 0.25).length;
    const waiting = down ? orders.filter((_, i) => t > 0.6 + i * 0.5).length : t < 4 ? 3 - sent : 0, next = `|${down ? 0 : 1}|${waiting}`;
    if (next !== state) { state = next; screen.redraw(); }
    setLamp(light, down ? 1 : 0); light.emissiveIntensity = down ? (Math.sin(time * 14) > 0 ? 1.6 : 0.2) : 0.9;
    orders.forEach((m, i) => { // stack up by the phone, then fly to the mast
      const rest = new Vector3(0.3, 0.12 + i * 0.215, 0.62), arrive = ease(t, 0.6 + i * 0.5, 0.9 + i * 0.5), go = ease(t, 2.7 + (2 - i) * 0.25, 3.3 + (2 - i) * 0.25);
      m.visible = arrive > 0 && go < 1; hop(m, rest, top, go, 0.4); m.scale.setScalar(Math.max(0.01, arrive * (1 - go * 0.6)));
    });
  } };
}

/** Rows cross from the live server to the reports server. Halfway it dies: they go back, then all make it. */
function crash(): Model {
  const group = new Group(), lamps: MeshStandardMaterial[] = [];
  for (const [x, c] of [[-0.72, C.blue], [0.72, C.white]] as const) {
    add(group, box(0.66, 1.45, 0.62, mat(c), 0.05), x, 0.73, -0.1);
    for (let i = 0; i < 4; i++) { add(group, box(0.52, 0.22, 0.03, mat(C.ink), 0.01), x, 0.3 + i * 0.29, 0.22); const l = lamp(C.green); lamps.push(l); add(group, box(0.05, 0.05, 0.02, l, 0), x + 0.18, 0.3 + i * 0.29, 0.245).castShadow = false; }
  }
  const rows = [0, 1, 2].map((i) => add(group, box(0.24, 0.24, 0.24, mat(C.red), 0.03)));
  return { group, tick: (time, on, since) => {
    const live = on > 0.05, bad = live && since > 1.25 && since < 2.3;
    rows.forEach((m, i) => {
      const a = new Vector3(-0.72 + (i - 1) * 0.25, 1.58, -0.1), b = new Vector3(0.72 + (i - 1) * 0.25, 1.58, -0.1);
      const k = !live ? 1 : since < 1.25 ? Math.min(ease(since, 0.15 + i * 0.35, 0.85 + i * 0.35), i === 2 ? 0.5 : 1) : since < 2.4 ? (i === 2 ? 0.5 : 1) * (1 - ease(since, 1.55, 2.2)) : ease(since, 2.5 + i * 0.25, 3.2 + i * 0.25);
      hop(m, a, b, k, 0.55); m.scale.setScalar(live ? Math.max(0.01, ease(since, 0, 0.2) * (1 - ease(since, 6.4, 6.9))) : 1);
    });
    lamps.forEach((l, i) => { setLamp(l, bad && i > 3 ? 1 : 0); l.emissiveIntensity = 0.5 + 0.5 * Math.sin(time * 5 + i * 2); });
    group.rotation.z = bad && since < 1.55 ? Math.sin(time * 60) * 0.012 : 0;
  } };
}

/** Builds ride a belt through a gate. The bad one is stopped and pushed off; the next goes through. */
function gate(): Model {
  const group = new Group();
  add(group, box(2.1, 0.22, 0.62, mat(C.ink), 0.08), 0, 0.33, 0); for (const x of [-0.8, 0.8]) add(group, box(0.16, 0.24, 0.5, mat(C.steel, 0.4, 0.4), 0.02), x, 0.12, 0);
  for (const z of [-0.42, 0.42]) add(group, box(0.13, 1.25, 0.13, mat(C.white), 0.03), 0.2, 0.63, z);
  add(group, box(0.17, 0.16, 1, mat(C.white), 0.03), 0.2, 1.3, 0);
  const light = lamp(C.green); add(group, new Mesh(new SphereGeometry(0.1, 20, 14), light), 0.2, 1.46, 0);
  const bar = add(group, box(0.06, 0.5, 0.7, mat(C.red), 0.02), 0.2, 1.05, 0);
  const build = (c: string) => add(group, box(0.36, 0.36, 0.36, mat(c), 0.04)), bad = build(C.red), good = build(C.blue), done = build(C.blue);
  return { group, tick: (_t, on, since) => {
    const t = on > 0.05 ? since : 99, stop = ease(t, 0.7, 0.9) * (1 - ease(t, 2.3, 2.6)), off = ease(t, 1.5, 2.2);
    setLamp(light, stop > 0.5 ? 1 : 0); bar.position.y = 1.05 - stop * 0.34;
    bad.visible = t < 2.25; bad.position.set(-0.85 + ease(t, 0, 0.9) * 0.76, 0.62 - off * off * 0.44, off * 0.72); bad.rotation.x = off * 1.5;
    const k = ease(t, 2.6, 3.8); good.position.set(-0.85 + k * 1.6, 0.62, 0); good.visible = t > 2.4;
    done.visible = t > 90; done.position.set(-0.55, 0.62, 0);
  } };
}

/** A stopwatch times the same load twice: slow before, quick after. The dial is ten seconds. */
function speed(): Model {
  const group = new Group(), watch = new Group(); watch.position.y = 0.12; watch.rotation.x = -0.14; group.add(watch);
  add(group, box(0.95, 0.14, 0.6, mat(C.steel, 0.4, 0.4), 0.05), 0, 0.07, 0);
  const rim = add(watch, cyl(0.8, 0.8, 0.24, mat(C.ink), 64), 0, 0.82, 0); rim.rotation.x = Math.PI / 2;
  add(watch, cyl(0.1, 0.1, 0.16, mat(C.steel, 0.4, 0.4)), 0, 1.68, 0);
  const button = add(watch, cyl(0.17, 0.17, 0.13, mat(C.red)), 0, 1.81, 0);
  let secs = 1.5, after = true;
  const face = sheet(1.4, 1.4, 320, (c, W) => {
    const m = W / 2, up = -Math.PI / 2, tint = after ? C.green : C.red;
    c.fillStyle = "#fff"; c.fillRect(0, 0, W, W);
    c.fillStyle = tint; c.globalAlpha = 0.28; c.beginPath(); c.moveTo(m, m); c.arc(m, m, m * 0.94, up, up + (secs / 10) * Math.PI * 2); c.fill(); c.globalAlpha = 1;
    c.strokeStyle = C.ink; c.lineWidth = 7; for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; c.beginPath(); c.moveTo(m + Math.cos(a) * m * 0.8, m + Math.sin(a) * m * 0.8); c.lineTo(m + Math.cos(a) * m * 0.92, m + Math.sin(a) * m * 0.92); c.stroke(); }
    const a = up + (secs / 10) * Math.PI * 2; c.strokeStyle = tint; c.lineWidth = 11; c.lineCap = "round"; c.beginPath(); c.moveTo(m, m); c.lineTo(m + Math.cos(a) * m * 0.74, m + Math.sin(a) * m * 0.74); c.stroke();
    c.fillStyle = C.ink; c.beginPath(); c.arc(m, m, 13, 0, 7); c.fill();
    c.textAlign = "center"; c.font = font(50, 800); c.fillText(after ? "1–2s" : "6–7s", m * 1.09, m * 1.54); c.font = font(27); c.fillText(after ? "After" : "Before", m * 1.09, m * 1.75);
  });
  face.mesh.geometry = new CircleGeometry(0.7, 64); add(watch, face.mesh, 0, 0.82, 0.125).castShadow = false;
  return { group, tick: (_t, on, since) => {
    const t = on > 0.05 ? since : 99, second = t > 3.8, s = second ? 1.5 * ease(t, 3.9, 4.5) : 6.5 * ease(t, 0.3, 2.9);
    button.position.y = 1.81 - 0.05 * [0.2, 2.9, 3.8, 4.5].filter((p) => Math.abs(t - p) < 0.12).length;
    if (Math.abs(s - secs) > 0.01 || second !== after) { secs = s; after = second; face.redraw(); }
  } };
}

function laptop(): Model {
  const group = new Group();
  add(group, box(1.75, 0.08, 1.15, mat(C.steel, 0.4, 0.4), 0.04), 0, 0.05, 0);
  add(group, box(1.5, 0.012, 0.55, mat(C.ink), 0), 0, 0.095, -0.12);
  add(group, box(0.5, 0.012, 0.26, mat("#a4abc0"), 0), 0, 0.095, 0.36);
  const lid = new Group(); lid.position.set(0, 0.09, -0.55); lid.rotation.x = -0.22; group.add(lid);
  add(lid, box(1.75, 1.15, 0.06, mat(C.steel, 0.4, 0.4), 0.04), 0, 0.58, 0);
  let shown = 8;
  const screen = sheet(1.63, 1.02, 420, (c, W, H) => { // tests ticking off, one by one
    c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); c.fillStyle = C.ink; c.fillRect(0, 0, W, 48);
    c.fillStyle = "#fff"; c.font = font(24); c.textAlign = "left"; c.fillText("Automated tests", 18, 33);
    ["App", "Backend", "End to end"].forEach((name, i) => {
      const y = 62 + i * 46, done = shown > i * 2 + 1; c.fillStyle = "#e9ecf5"; c.fillRect(14, y, W - 28, 38);
      c.fillStyle = C.ink; c.font = font(21); c.fillText(name, 28, y + 27); c.fillStyle = done ? C.green : C.gold; c.beginPath(); c.arc(W - 40, y + 19, 12, 0, 7); c.fill();
      if (done) { c.strokeStyle = "#fff"; c.lineWidth = 4; c.beginPath(); c.moveTo(W - 46, y + 19); c.lineTo(W - 41, y + 25); c.lineTo(W - 33, y + 13); c.stroke(); }
    });
    if (shown > 7) { c.fillStyle = C.green; c.fillRect(0, H - 52, W, 52); c.fillStyle = "#fff"; c.font = font(24); c.fillText("All passed", 18, H - 18); }
  });
  add(lid, screen.mesh, 0, 0.59, 0.034).castShadow = false;
  return { group, tick: (_t, on, since) => {
    const want = on > 0.05 ? Math.min(8, Math.floor(since * 3)) : 8;
    if (want !== shown) { shown = want; screen.redraw(); }
  } };
}

function chip(): Model {
  const group = new Group(), tilt = new Group(); tilt.rotation.x = 0.5; tilt.position.set(0, 0.42, 0); group.add(tilt);
  add(group, box(0.9, 0.12, 0.7, mat(C.white)), 0, 0.06, -0.1); add(group, box(0.12, 0.5, 0.12, mat(C.white)), 0, 0.3, -0.3);
  add(tilt, box(1.4, 0.07, 1.4, mat(C.green), 0.05));
  const pulses: { mesh: Mesh; dir: Vector3; off: number }[] = [];
  const glow = lamp(C.wall);
  for (let side = 0; side < 4; side++) for (let i = -1; i <= 1; i++) {
    const g = new Group(); g.rotation.y = (side * Math.PI) / 2; tilt.add(g);
    add(g, box(0.035, 0.012, 0.36, mat("#8ed8b1"), 0), i * 0.18, 0.04, 0.5).castShadow = false;
    const m = add(g, box(0.07, 0.04, 0.07, glow, 0), i * 0.18, 0.055, 0.4); m.castShadow = false;
    pulses.push({ mesh: m, dir: new Vector3(0, 0, 1), off: side * 0.21 + i * 0.13 });
  }
  const die = add(tilt, box(0.56, 0.1, 0.56, mat(C.ink), 0.03), 0, 0.09, 0);
  const core = add(tilt, box(0.36, 0.04, 0.36, mat(C.red), 0.02), 0, 0.15, 0);
  const cap = add(tilt, box(0.5, 0.06, 0.5, mat(C.steel, 0.3, 0.7), 0.03), 0, 0.19, 0);
  return { group, tick: (time, on) => {
    const k = ease(on);
    die.position.y = 0.09 + k * 0.12; core.position.y = 0.15 + k * 0.4; cap.position.y = 0.19 + k * 0.75; // opens up
    core.rotation.y = k * time * 0.6;
    for (const p of pulses) { const t = (time * (0.35 + on * 0.5) + p.off + 10) % 1; p.mesh.position.z = 0.32 + t * 0.36; }
  } };
}

function database(): Model {
  const group = new Group(), nodes: Mesh[][] = [];
  const at = [[-0.5, 0.18], [0.5, 0.18], [0, -0.5]] as const;
  at.forEach(([x, z], n) => {
    nodes.push([0, 1, 2].map((i) => add(group, cyl(0.38, 0.38, 0.24, mat(n === 2 ? C.red : C.blue)), x, 0.13 + i * 0.27, z)));
    if (n === 2) nodes[2].push(add(group, cyl(0.38, 0.38, 0.24, mat(C.red)), x, 0.94, z));
  });
  const leader = new Vector3(0, 1.25, -0.5);
  const paths = at.slice(0, 2).map(([x, z]) => new CatmullRomCurve3([leader, new Vector3(x * 0.7, 1.75, -0.1), new Vector3(x, 0.85, z)]));
  const copies = [0, 1, 2, 3].map((i) => add(group, box(0.15, 0.15, 0.15, mat(C.white), 0.03)));
  return { group, tick: (time, on) => {
    copies.forEach((m, i) => { // a write lands on the leader, then goes to both copies
      const t = (time * 0.55 + (i >> 1) * 0.5) % 1; paths[i % 2].getPoint(ease(t), m.position); m.scale.setScalar(Math.max(0.001, ease(on) * Math.min(1, Math.sin(t * Math.PI) * 3))); m.rotation.y = time;
    });
    nodes.forEach((n, k) => n.forEach((d, i) => { d.position.y = 0.13 + i * (0.27 + on * 0.035 * (1 + Math.sin(time * 3 + k + i))); }));
  } };
}

export const models: Record<Item["id"], () => Model> = { signal, crash, gate, laptop, chip, database, speed };
