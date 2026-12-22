// Dev helper: project world-space points through the desktop/mobile station
// cameras so the kinetic ribbon can be routed around the compositions.
// Usage: node scripts/project-points.mjs x,y,z x,y,z ...
import * as THREE from 'three';

const W = 1280;
const H = 800;
const MW = 390;
const MH = 844;

const desktop = [
  { name: 'hero', pos: [-0.35, 0.2, 6.4], look: [1.02, 0.07, 0] },
  { name: 'corridor-entry', pos: [0.12, 0.08, 0.5], look: [0, 0, -5.5] },
  { name: 'corridor-mid', pos: [0, -0.05, -7.8], look: [0, 0, -14.2] },
  { name: 'degeneric', pos: [1.78, 0.25, -13.2], look: [-0.45, 0, -17.6] },
  { name: 'tools', pos: [-1.78, 0.2, -19.8], look: [0.45, 0, -24.4] },
  { name: 'atelier', pos: [0.9, 1.35, -26.8], look: [-0.4, -0.35, -31.8] },
  { name: 'finale', pos: [0, 0.35, -31.9], look: [-0.85, 0.05, -38.05] },
];

const mobile = [
  { name: 'hero', pos: [0, 0.2, 7.6], look: [0, 0.07, 0] },
  { name: 'corridor-entry', pos: [0.12, 0.08, 0.5], look: [0, 0, -5.5] },
  { name: 'corridor-mid', pos: [0, -0.05, -7.8], look: [0, 0, -14.2] },
  { name: 'degeneric', pos: [0.25, 0.25, -13.2], look: [-0.45, 0, -17.6] },
  { name: 'tools', pos: [-0.25, 0.2, -19.8], look: [0.45, 0, -24.4] },
  { name: 'atelier', pos: [0, 1.35, -26.8], look: [-0.4, -0.35, -31.8] },
  { name: 'finale', pos: [0, 0.35, -31.9], look: [0, 0.05, -38.05] },
];

function project(stations, w, h, fov, only, points) {
  stations.forEach((s, idx) => {
    if (only != null && idx !== only) return;
    const cam = new THREE.PerspectiveCamera(fov, w / h, 0.05, 200);
    cam.position.set(...s.pos);
    cam.lookAt(new THREE.Vector3(...s.look));
    cam.updateMatrixWorld();
    cam.updateProjectionMatrix();
    console.log(`\n[${s.name}] cam=${s.pos.join(',')} (${w}x${h})`);
    points.forEach((p, i) => {
      const v = new THREE.Vector3(...p);
      const dist = v.distanceTo(cam.position);
      const ndc = v.clone().project(cam);
      const x = Math.round((ndc.x * 0.5 + 0.5) * w);
      const y = Math.round((-ndc.y * 0.5 + 0.5) * h);
      const visible = ndc.z > -1 && ndc.z < 1 && Math.abs(ndc.x) <= 1.05 && Math.abs(ndc.y) <= 1.05;
      console.log(
        `  #${String(i).padStart(2)} (${v.x.toFixed(2)}, ${v.y.toFixed(2)}, ${v.z.toFixed(2)}) -> px(${x}, ${y}) dist=${dist.toFixed(2)} ${visible ? 'VISIBLE' : ''}`
      );
    });
  });
}

const args = process.argv.slice(2);
const onlyArg = args.find((a) => /^--station=/.test(a));
const only = onlyArg ? Number(onlyArg.split('=')[1]) : null;
const points = args
  .filter((a) => !a.startsWith('--'))
  .map((a) => a.split(',').map(Number));
if (points.length === 0) {
  console.error('Pass one or more x,y,z points');
  process.exit(1);
}
project(desktop, W, H, 40, only, points);
project(mobile, MW, MH, 48, only, points);
