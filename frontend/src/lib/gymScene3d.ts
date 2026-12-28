import * as THREE from "three";

export type ZoneId = "reception" | "lifting" | "canteen" | "trainer";

export interface ZoneMeta {
  id: ZoneId;
  title: string;
  shortLabel: string;
  subtitle: string;
  sarvamStack: string;
  pos: [number, number];
  colorHex: number;
}

export const GYM_ZONES: ZoneMeta[] = [
  {
    id: "reception",
    title: "Reception & Wake-Up Desk",
    shortLabel: "Reception",
    subtitle: "Meet Receptionist Diya & trigger Spokiva wake-up calls",
    sarvamStack: "Spokiva Voice AI · Sarvam 105B · Bulbul v4",
    pos: [-5.8, -4.4],
    colorHex: 0x8b5cf6,
  },
  {
    id: "lifting",
    title: "Lifting Floor · Chest, Squats & Cables",
    shortLabel: "Lifting Floor",
    subtitle: "Log sets by voice & compute +2.5kg progressive overload PRs",
    sarvamStack: "Saaras v4 · Sarvam 105B · Bulbul v4 Flash",
    pos: [5.8, -4.4],
    colorHex: 0x7c3aed,
  },
  {
    id: "canteen",
    title: "Akhada Nutrition Bar & Canteen",
    shortLabel: "Nutrition Bar",
    subtitle: "Audit cheat-meal excuses with calibrated Prism probabilities",
    sarvamStack: "Token Factory Vision · Sarvam Prism",
    pos: [-5.8, 4.4],
    colorHex: 0xf59e0b,
  },
  {
    id: "trainer",
    title: "Trainer, Cardio & Recovery Zone",
    shortLabel: "Trainer & Cardio",
    subtitle: "Chat with Coach Vikram, inspect PDF plans & Dictate readiness",
    sarvamStack: "Document AI · Sarvam Dictate · Cowork MCP",
    pos: [5.8, 4.4],
    colorHex: 0x10b981,
  },
];

export interface AthleteRig {
  root: THREE.Group;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
}

export interface GymNpcs {
  benchArmsAndBar: THREE.Group;
  cardioRunner: {
    leftArm: THREE.Mesh;
    rightArm: THREE.Mesh;
    leftLeg: THREE.Mesh;
    rightLeg: THREE.Mesh;
  };
  curlGuyRightArm: THREE.Mesh;
  curlGuyLeftArm: THREE.Mesh;
  yogaGirl: THREE.Group;
  receptionistRightArm: THREE.Mesh;
  receptionistHead: THREE.Mesh;
  trainerRightArm: THREE.Mesh;
  cablePulleyRight: THREE.Mesh;
  cablePulleyLeft: THREE.Mesh;
}

function makeCanvasTexture(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D) => void
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildRubberFloorTexture(): THREE.CanvasTexture {
  const tex = makeCanvasTexture(256, 256, (ctx) => {
    ctx.fillStyle = "#1f2230";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 600; i++) {
      const x = (i * 73) % 256;
      const y = (i * 137) % 256;
      ctx.fillStyle = i % 3 === 0 ? "#35394d" : "#2a2d3d";
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.strokeStyle = "#141620";
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 0, 128, 128);
    ctx.strokeRect(128, 0, 128, 128);
    ctx.strokeRect(0, 128, 128, 128);
    ctx.strokeRect(128, 128, 128, 128);
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(7, 5);
  return tex;
}

function buildSignTexture(
  bg: string,
  title: string,
  subtitle: string,
  accent: string
): THREE.CanvasTexture {
  return makeCanvasTexture(512, 256, (ctx) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, 488, 232);
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 50px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(title, 256, 118);
    ctx.fillStyle = accent;
    ctx.font = "700 26px system-ui, sans-serif";
    ctx.fillText(subtitle, 256, 178);
  });
}

function buildBarbell(
  len: number,
  plateColor: number,
  matDark: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const chrome = new THREE.MeshStandardMaterial({
    color: 0xd4d4d8,
    metalness: 0.85,
    roughness: 0.2,
  });
  const plateMat = new THREE.MeshStandardMaterial({
    color: plateColor,
    roughness: 0.45,
  });
  const bar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, len, 12),
    chrome
  );
  bar.rotation.z = Math.PI / 2;
  g.add(bar);

  [-1, 1].forEach((side) => {
    const outer = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3, 0.3, 0.09, 24),
      plateMat
    );
    outer.rotation.z = Math.PI / 2;
    outer.position.x = side * (len * 0.38);
    outer.castShadow = true;

    const inner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.08, 24),
      matDark
    );
    inner.rotation.z = Math.PI / 2;
    inner.position.x = side * (len * 0.44);
    g.add(outer, inner);
  });
  return g;
}

function buildStandingNpc(opts: {
  shirtColor: number;
  pantsColor: number;
  skinColor?: number;
  hairColor?: number;
  ponytail?: boolean;
}): AthleteRig {
  const root = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({
    color: opts.skinColor ?? 0xd99b66,
    roughness: 0.6,
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: opts.shirtColor,
    roughness: 0.45,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: opts.pantsColor,
    roughness: 0.7,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: opts.hairColor ?? 0x18181b,
    roughness: 0.7,
  });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.64, 0.28), shirtMat);
  torso.position.y = 1.1;
  torso.castShadow = true;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 16), skinMat);
  head.position.y = 1.66;
  head.castShadow = true;

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 14, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
    hairMat
  );
  hair.position.y = 1.68;

  if (opts.ponytail) {
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.34, 10), hairMat);
    tail.position.set(0, 1.56, -0.22);
    tail.rotation.x = 0.35;
    root.add(tail);
  }

  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.52, 0.15), skinMat);
  leftArm.position.set(-0.36, 1.08, 0);
  leftArm.castShadow = true;
  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.52, 0.15), skinMat);
  rightArm.position.set(0.36, 1.08, 0);
  rightArm.castShadow = true;

  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.62, 0.18), pantsMat);
  leftLeg.position.set(-0.15, 0.4, 0);
  leftLeg.castShadow = true;
  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.62, 0.18), pantsMat);
  rightLeg.position.set(0.15, 0.4, 0);
  rightLeg.castShadow = true;

  root.add(torso, head, hair, leftArm, rightArm, leftLeg, rightLeg);
  return { root, leftArm, rightArm, leftLeg, rightLeg };
}

export function buildGymEnvironment(scene: THREE.Scene): {
  beacons: THREE.Mesh[];
  athlete: AthleteRig;
  npcs: GymNpcs;
} {
  const beacons: THREE.Mesh[] = [];

  scene.background = new THREE.Color(0x161824);
  scene.fog = new THREE.Fog(0x161824, 22, 48);

  const hemi = new THREE.HemisphereLight(0xf5f3ff, 0x1e1b2e, 1.08);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.3);
  keyLight.position.set(7, 13, 9);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 1024;
  keyLight.shadow.mapSize.height = 1024;
  scene.add(keyLight);

  const purpleFill = new THREE.PointLight(0x8b5cf6, 1.5, 24);
  purpleFill.position.set(0, 6.2, -3);
  scene.add(purpleFill);

  const warmCanteen = new THREE.PointLight(0xfbbf24, 1.2, 14);
  warmCanteen.position.set(-5.8, 4.5, 4.4);
  scene.add(warmCanteen);

  const darkSteel = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.65,
    roughness: 0.35,
  });
  const charcoalMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.7,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.85,
    roughness: 0.2,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x9a6b43,
    roughness: 0.75,
  });
  const neonPurple = new THREE.MeshStandardMaterial({
    color: 0xa855f7,
    emissive: 0x7c3aed,
    emissiveIntensity: 0.7,
  });

  // 1. Rubber Floor + Purple Sprint Track Lane
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(28, 22),
    new THREE.MeshStandardMaterial({
      map: buildRubberFloorTexture(),
      roughness: 0.85,
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const turfLane = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.03, 18.5),
    new THREE.MeshStandardMaterial({ color: 0x4c1d95, roughness: 0.9 })
  );
  turfLane.position.set(0, 0.015, 0);
  turfLane.receiveShadow = true;
  scene.add(turfLane);

  for (let z = -7; z <= 7; z += 3.5) {
    const tick = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.035, 0.08),
      new THREE.MeshStandardMaterial({ color: 0xede7fb })
    );
    tick.position.set(0, 0.02, z);
    scene.add(tick);
  }

  // 2. Enclosed Walls (inward-facing planes so camera NEVER gets occluded from outside!), Mirrors & Motivation Signs
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x25283a, roughness: 0.85 });
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(28, 6.8), wallMat);
  backWall.position.set(0, 3.4, -10.8);
  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(22, 6.8), wallMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-13.8, 3.4, 0);
  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(22, 6.8), wallMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(13.8, 3.4, 0);
  scene.add(backWall, leftWall, rightWall);

  const mirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(10.4, 3.6, 0.14), chromeMat);
  mirrorFrame.position.set(5.5, 2.3, -10.52);
  const mirrorGlass = new THREE.Mesh(
    new THREE.BoxGeometry(10.0, 3.3, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.08 })
  );
  mirrorGlass.position.set(5.5, 2.3, -10.5);
  scene.add(mirrorFrame, mirrorGlass);

  const heroSign = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 2.2, 0.16),
    new THREE.MeshStandardMaterial({
      map: buildSignTexture("#1a1033", "AKHADA AI GYM", "11 SARVAM PRODUCTS · HIT THE GYM", "#a855f7"),
      emissive: 0x2e1065,
      emissiveIntensity: 0.45,
    })
  );
  heroSign.position.set(-4.6, 3.8, -10.5);
  scene.add(heroSign);

  const posterLeft = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 2.2, 4.2),
    new THREE.MeshStandardMaterial({
      map: buildSignTexture("#111827", "NO EXCUSES", "SARVAM PRISM + SPOKIVA", "#f59e0b"),
    })
  );
  posterLeft.position.set(-13.5, 3.1, -1.5);
  const posterRight = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 2.2, 4.2),
    new THREE.MeshStandardMaterial({
      map: buildSignTexture("#111827", "+2.5 KG PR", "PROGRESSIVE OVERLOAD", "#10b981"),
    })
  );
  posterRight.position.set(13.5, 3.1, -1.5);
  scene.add(posterLeft, posterRight);

  [-10.5, 10.5].forEach((x) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 21), darkSteel);
    beam.position.set(x, 7.8, 0);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 16), neonPurple);
    led.position.set(x, 7.65, -1);
    scene.add(beam, led);
  });

  // 3. Zone Rings & Beacons
  GYM_ZONES.forEach((zone, idx) => {
    const [zx, zz] = zone.pos;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.35, 0.06, 12, 48),
      new THREE.MeshStandardMaterial({
        color: zone.colorHex,
        emissive: zone.colorHex,
        emissiveIntensity: 0.4,
      })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(zx, 0.05, zz);
    scene.add(ring);

    const beacon = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.26),
      new THREE.MeshStandardMaterial({
        color: zone.colorHex,
        emissive: zone.colorHex,
        emissiveIntensity: 0.7,
      })
    );
    beacon.position.set(zx, 3.35 + idx * 0.02, zz - 0.8);
    beacons.push(beacon);
    scene.add(beacon);
  });

  // 4. ZONE 1: LIFTING FLOOR — Squat Rack, Chest Bench w/ Guy Pressing, Cable Crossover, Lat Pulldown, Dumbbell Rack w/ Curl Guy, Punching Bag
  const lx = 5.8;
  const lz = -4.8;
  const platform = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.08, 3.4), woodMat);
  platform.position.set(lx, 0.04, lz);
  platform.receiveShadow = true;
  scene.add(platform);

  // Squat Rack
  [
    [lx - 1.1, lz - 0.9],
    [lx + 1.1, lz - 0.9],
    [lx - 1.1, lz + 0.3],
    [lx + 1.1, lz + 0.3],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.7, 0.14), darkSteel);
    post.position.set(px, 1.38, pz);
    post.castShadow = true;
    scene.add(post);
  });
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.1, 0.1), neonPurple);
  topBar.position.set(lx, 2.68, lz - 0.9);
  scene.add(topBar);

  // Flat Chest Bench + Guy actively doing Chest Bench Press!
  const benchPad = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.14, 1.75), charcoalMat);
  benchPad.position.set(lx, 0.52, lz + 0.5);
  const benchLeg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.44, 1.25), darkSteel);
  benchLeg.position.set(lx, 0.24, lz + 0.5);
  scene.add(benchPad, benchLeg);

  const skinBench = new THREE.MeshStandardMaterial({ color: 0xcf8e5a, roughness: 0.6 });
  const lifterTorso = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.26, 0.72),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 })
  );
  lifterTorso.position.set(lx, 0.68, lz + 0.42);
  const lifterHead = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 14), skinBench);
  lifterHead.position.set(lx, 0.7, lz - 0.08);
  const lifterLegs = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.65), charcoalMat);
  lifterLegs.position.set(lx, 0.6, lz + 1.05);
  scene.add(lifterTorso, lifterHead, lifterLegs);

  const benchArmsAndBar = new THREE.Group();
  const bArmL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.55, 0.14), skinBench);
  bArmL.position.set(-0.42, 0.28, 0);
  const bArmR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.55, 0.14), skinBench);
  bArmR.position.set(0.42, 0.28, 0);
  const chestBar = buildBarbell(2.6, 0x7c3aed, charcoalMat);
  chestBar.position.set(0, 0.56, 0);
  benchArmsAndBar.add(bArmL, bArmR, chestBar);
  benchArmsAndBar.position.set(lx, 0.76, lz + 0.3);
  scene.add(benchArmsAndBar);

  // Cable Crossover Dual-Tower Machine
  const cableX = 10.6;
  const cableZ = -5.6;
  const towerL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.75, 0.55), darkSteel);
  towerL.position.set(cableX - 1.4, 1.38, cableZ);
  const towerR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.75, 0.55), darkSteel);
  towerR.position.set(cableX + 1.4, 1.38, cableZ);
  const cableTop = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 0.22), neonPurple);
  cableTop.position.set(cableX, 2.72, cableZ);
  const cablePulleyLeft = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.65, 0.34),
    new THREE.MeshStandardMaterial({ color: 0x334155 })
  );
  cablePulleyLeft.position.set(cableX - 1.4, 0.9, cableZ + 0.05);
  const cablePulleyRight = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.65, 0.34),
    new THREE.MeshStandardMaterial({ color: 0x334155 })
  );
  cablePulleyRight.position.set(cableX + 1.4, 0.9, cableZ + 0.05);
  scene.add(towerL, towerR, cableTop, cablePulleyLeft, cablePulleyRight);

  // Lat Pulldown Machine (Back-Center Right)
  const latX = 11.4;
  const latZ = -2.2;
  const latStack = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.3, 0.65), darkSteel);
  latStack.position.set(latX, 1.15, latZ);
  const latArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 1.25), chromeMat);
  latArm.position.set(latX, 2.25, latZ + 0.45);
  const latSeat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.48, 0.55), charcoalMat);
  latSeat.position.set(latX, 0.24, latZ + 0.8);
  const latBar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.15, 10), neonPurple);
  latBar.rotation.z = Math.PI / 2;
  latBar.position.set(latX, 1.75, latZ + 0.95);
  scene.add(latStack, latArm, latSeat, latBar);

  // Dumbbell Rack + Guy doing Bicep Curls!
  const dbRack = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.85, 0.65), darkSteel);
  dbRack.position.set(lx + 3.0, 0.45, lz - 2.6);
  scene.add(dbRack);
  for (let i = 0; i < 4; i++) {
    const db = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.38, 10), chromeMat);
    db.rotation.x = Math.PI / 2;
    db.position.set(lx + 2.25 + i * 0.48, 0.95, lz - 2.6);
    scene.add(db);
  }
  const curlGuy = buildStandingNpc({ shirtColor: 0x059669, pantsColor: 0x1e293b });
  curlGuy.root.position.set(lx + 2.8, 0, lz - 1.35);
  curlGuy.root.rotation.y = Math.PI;
  scene.add(curlGuy.root);

  // Heavy Punching Bag
  const bag = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 1.6, 16),
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.5 })
  );
  bag.position.set(lx + 5.8, 2.0, lz + 0.4);
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.5, 8), chromeMat);
  chain.position.set(lx + 5.8, 3.4, lz + 0.4);
  scene.add(bag, chain);

  // 5. ZONE 2: RECEPTION & SPOKIVA DESK + Female Receptionist ("Diya") waving Hello!
  const rx = -5.8;
  const rz = -4.8;
  const deskBase = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.05, 1.05), woodMat);
  deskBase.position.set(rx, 0.52, rz);
  deskBase.castShadow = true;
  const deskTrim = new THREE.Mesh(new THREE.BoxGeometry(3.24, 0.14, 1.08), neonPurple);
  deskTrim.position.set(rx, 0.98, rz);
  const monitor = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.72, 0.08),
    new THREE.MeshStandardMaterial({
      map: buildSignTexture("#1e1b4b", "SPOKIVA CALLS", "RECEPTION DESK LIVE", "#a855f7"),
    })
  );
  monitor.position.set(rx - 0.65, 1.48, rz);
  const bell = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.8, roughness: 0.2 })
  );
  bell.position.set(rx + 1.05, 1.15, rz + 0.2);

  // Female Receptionist behind desk
  const receptionist = buildStandingNpc({
    shirtColor: 0xec4899,
    pantsColor: 0x1e293b,
    skinColor: 0xe2a878,
    ponytail: true,
  });
  receptionist.root.position.set(rx + 0.35, 0, rz - 0.95);
  scene.add(deskBase, deskTrim, monitor, bell, receptionist.root);

  // Leg Press Machine on Left Side
  const lpX = -10.8;
  const lpZ = -1.2;
  const lpBase = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.45, 2.3), darkSteel);
  lpBase.position.set(lpX, 0.24, lpZ);
  const lpRail = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 1.9), neonPurple);
  lpRail.position.set(lpX, 1.1, lpZ - 0.2);
  lpRail.rotation.x = 0.55;
  const lpSled = buildBarbell(1.5, 0xf59e0b, charcoalMat);
  lpSled.position.set(lpX, 1.45, lpZ - 0.45);
  scene.add(lpBase, lpRail, lpSled);

  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.24, 0.65, 14),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc })
  );
  pot.position.set(rx - 2.3, 0.33, rz);
  const leaf = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.45),
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.7 })
  );
  leaf.position.set(rx - 2.3, 0.95, rz);
  scene.add(pot, leaf);

  // 6. ZONE 3: AKHADA NUTRITION BAR & CANTEEN
  const cx = -5.8;
  const cz = 4.6;
  const counter = new THREE.Mesh(new THREE.BoxGeometry(3.3, 1.05, 1.1), darkSteel);
  counter.position.set(cx, 0.52, cz);
  const counterTop = new THREE.Mesh(
    new THREE.BoxGeometry(3.5, 0.1, 1.25),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
  );
  counterTop.position.set(cx, 1.08, cz);
  const menuSign = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 1.05, 0.1),
    new THREE.MeshStandardMaterial({
      map: buildSignTexture("#291d0e", "AKHADA CANTEEN", "THALI · WHEY · PRISM", "#f59e0b"),
    })
  );
  menuSign.position.set(cx, 2.25, cz + 0.65);

  const shaker = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.34, 12), neonPurple);
  shaker.position.set(cx - 0.8, 1.3, cz);
  const thaliPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.06, 18), chromeMat);
  thaliPlate.position.set(cx + 0.4, 1.16, cz);

  [-0.9, 0.9].forEach((ox) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.68, 8), chromeMat);
    pole.position.set(cx + ox, 0.34, cz - 1.05);
    const seat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.25, 0.09, 16),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b })
    );
    seat.position.set(cx + ox, 0.7, cz - 1.05);
    scene.add(pole, seat);
  });
  scene.add(counter, counterTop, menuSign, shaker, thaliPlate);

  // 7. ZONE 4: CARDIO (Treadmill + Girl Runner + Spin Bike), YOGA MAT (Girl Stretching) & TRAINER VIKRAM
  const tx = 5.8;
  const tz = 4.6;
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.18, 2.3), darkSteel);
  deck.position.set(tx - 1.1, 0.12, tz);
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.19, 1.95), charcoalMat);
  belt.position.set(tx - 1.1, 0.13, tz);
  const postL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.35, 0.09), darkSteel);
  postL.position.set(tx - 1.55, 0.78, tz + 0.9);
  const postR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.35, 0.09), darkSteel);
  postR.position.set(tx - 0.65, 0.78, tz + 0.9);
  const consoleScreen = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 0.48, 0.2),
    new THREE.MeshStandardMaterial({
      map: buildSignTexture("#064e3b", "CARDIO · HIIT", "28 MIN · 310 KCAL", "#34d399"),
    })
  );
  consoleScreen.position.set(tx - 1.1, 1.48, tz + 0.95);
  consoleScreen.rotation.x = -0.35;
  scene.add(deck, belt, postL, postR, consoleScreen);

  // Girl running cardio on the Treadmill!
  const cardioGirl = buildStandingNpc({
    shirtColor: 0xf43f5e,
    pantsColor: 0x0f172a,
    skinColor: 0xe2a878,
    ponytail: true,
  });
  cardioGirl.root.position.set(tx - 1.1, 0.18, tz - 0.05);
  scene.add(cardioGirl.root);

  // Stationary Spin Bike beside Treadmill
  const bikeX = tx + 0.35;
  const bikeZ = tz + 0.2;
  const bikeBase = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, 1.2), darkSteel);
  bikeBase.position.set(bikeX, 0.08, bikeZ);
  const flywheel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.1, 18), neonPurple);
  flywheel.rotation.z = Math.PI / 2;
  flywheel.position.set(bikeX, 0.45, bikeZ + 0.38);
  const bikeSeat = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.32), charcoalMat);
  bikeSeat.position.set(bikeX, 0.92, bikeZ - 0.32);
  const seatPost = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.8, 0.08), chromeMat);
  seatPost.position.set(bikeX, 0.48, bikeZ - 0.32);
  const handlePost = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.95, 0.08), chromeMat);
  handlePost.position.set(bikeX, 0.58, bikeZ + 0.35);
  scene.add(bikeBase, flywheel, bikeSeat, seatPost, handlePost);

  // Yoga / Core Stretching Mat + Girl working out on Mat
  const mat = new THREE.Mesh(
    new THREE.BoxGeometry(1.25, 0.05, 2.2),
    new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.85 })
  );
  mat.position.set(tx + 2.0, 0.03, tz + 0.1);
  scene.add(mat);

  const yogaGirl = new THREE.Group();
  const yTorso = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.2, 0.65),
    new THREE.MeshStandardMaterial({ color: 0x8b5cf6 })
  );
  yTorso.position.set(0, 0.32, 0);
  const yHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xe2a878 })
  );
  yHead.position.set(0, 0.42, 0.45);
  const yLegs = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.72), charcoalMat);
  yLegs.position.set(0, 0.22, -0.62);
  yogaGirl.add(yTorso, yHead, yLegs);
  yogaGirl.position.set(tx + 2.0, 0.05, tz + 0.1);
  scene.add(yogaGirl);

  // Trainer Whiteboard + Coach Vikram NPC standing ready
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 1.25, 0.08),
    new THREE.MeshStandardMaterial({
      map: buildSignTexture("#0f172a", "TRAINER PLAN", "DOCUMENT AI + DICTATE", "#10b981"),
    })
  );
  board.position.set(tx + 3.6, 1.35, tz + 0.7);
  const boardLeg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.3, 0.1), darkSteel);
  boardLeg.position.set(tx + 3.6, 0.65, tz + 0.7);
  scene.add(board, boardLeg);

  const trainerNpc = buildStandingNpc({ shirtColor: 0x111827, pantsColor: 0x334155 });
  trainerNpc.root.position.set(tx + 3.4, 0, tz - 0.65);
  trainerNpc.root.rotation.y = -0.6;
  scene.add(trainerNpc.root);

  // 8. User's Walkable Articulated Avatar
  const player = buildStandingNpc({ shirtColor: 0x7c3aed, pantsColor: 0x1e293b });
  const headband = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.07, 16), neonPurple);
  headband.position.y = 1.72;
  const halo = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.56, 32),
    new THREE.MeshBasicMaterial({ color: 0xa855f7, side: THREE.DoubleSide })
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.04;
  player.root.add(headband, halo);
  player.root.position.set(0, 0, 1.4);
  scene.add(player.root);

  return {
    beacons,
    athlete: player,
    npcs: {
      benchArmsAndBar,
      cardioRunner: cardioGirl,
      curlGuyRightArm: curlGuy.rightArm,
      curlGuyLeftArm: curlGuy.leftArm,
      yogaGirl,
      receptionistRightArm: receptionist.rightArm,
      receptionistHead: receptionist.root.children[1] as THREE.Mesh,
      trainerRightArm: trainerNpc.rightArm,
      cablePulleyLeft,
      cablePulleyRight,
    },
  };
}

export function animateGymNpcs(
  npcs: GymNpcs,
  t: number,
  nearReception: boolean,
  nearTrainer: boolean
) {
  // Bench press barbell up/down smoothly
  const press = (Math.sin(t * 2.8) + 1) * 0.5; // 0..1
  npcs.benchArmsAndBar.position.y = 0.72 + press * 0.34;

  // Treadmill cardio runner stride
  const stride = Math.sin(t * 11) * 0.65;
  npcs.cardioRunner.leftLeg.rotation.x = stride;
  npcs.cardioRunner.rightLeg.rotation.x = -stride;
  npcs.cardioRunner.leftArm.rotation.x = -stride * 0.7;
  npcs.cardioRunner.rightArm.rotation.x = stride * 0.7;

  // Dumbbell bicep curl alternation
  npcs.curlGuyRightArm.rotation.x = -Math.abs(Math.sin(t * 2.6)) * 1.4;
  npcs.curlGuyLeftArm.rotation.x = -Math.abs(Math.cos(t * 2.6)) * 1.4;

  // Stretching / core breathing
  npcs.yogaGirl.position.y = 0.05 + Math.abs(Math.sin(t * 1.8)) * 0.08;

  // Cable stacks gentle motion
  const stackY = 0.85 + (Math.sin(t * 2.2) + 1) * 0.25;
  npcs.cablePulleyLeft.position.y = stackY;
  npcs.cablePulleyRight.position.y = stackY;

  // Receptionist Diya waves enthusiastically when visitor approaches!
  if (nearReception) {
    npcs.receptionistRightArm.rotation.z = 2.3 + Math.sin(t * 8) * 0.35;
    npcs.receptionistHead.rotation.y = Math.sin(t * 2) * 0.18;
  } else {
    npcs.receptionistRightArm.rotation.z *= 0.9;
    npcs.receptionistHead.rotation.y *= 0.9;
  }

  // Coach Vikram waves when near Trainer Corner
  if (nearTrainer) {
    npcs.trainerRightArm.rotation.z = 2.1 + Math.sin(t * 6) * 0.28;
  } else {
    npcs.trainerRightArm.rotation.z *= 0.9;
  }
}
