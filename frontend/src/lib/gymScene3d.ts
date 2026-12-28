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

export interface HumanLimb {
  upper: THREE.Group;
  lower: THREE.Group;
}

export interface AthleteRig {
  root: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  leftArm: HumanLimb;
  rightArm: HumanLimb;
  leftLeg: HumanLimb;
  rightLeg: HumanLimb;
  leftHandMount: THREE.Group;
  rightHandMount: THREE.Group;
  ponytail?: THREE.Group;
}

export interface GymNpcs {
  benchLifter: AthleteRig;
  chestBar: THREE.Group;
  cardioRunner: AthleteRig;
  curlGuy: AthleteRig;
  yogaGirl: AthleteRig;
  receptionist: AthleteRig;
  trainer: AthleteRig;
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
    new THREE.CylinderGeometry(0.032, 0.032, len, 14),
    chrome
  );
  bar.rotation.z = Math.PI / 2;
  g.add(bar);

  [-1, 1].forEach((side) => {
    const outer = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.085, 24),
      plateMat
    );
    outer.rotation.z = Math.PI / 2;
    outer.position.x = side * (len * 0.38);
    outer.castShadow = true;

    const inner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.21, 0.075, 24),
      matDark
    );
    inner.rotation.z = Math.PI / 2;
    inner.position.x = side * (len * 0.44);
    g.add(outer, inner);
  });
  return g;
}

function buildHandDumbbell(accentColor = 0x7c3aed): THREE.Group {
  const g = new THREE.Group();
  const chrome = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.88,
    roughness: 0.2,
  });
  const hexMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.55,
    metalness: 0.25,
  });
  const ringMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    roughness: 0.4,
  });

  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.22, 10),
    chrome
  );
  handle.rotation.x = Math.PI / 2;
  g.add(handle);

  [-0.1, 0.1].forEach((zPos) => {
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.068, 0.055, 8),
      hexMat
    );
    plate.rotation.x = Math.PI / 2;
    plate.position.z = zPos;
    plate.castShadow = true;

    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.056, 0.008, 8, 16),
      ringMat
    );
    band.position.z = zPos + (zPos > 0 ? 0.029 : -0.029);
    g.add(plate, band);
  });
  return g;
}

function createContouredTorsoGeometry(female: boolean): THREE.BufferGeometry {
  // Lathe profile around Y (height ~0.58m from waist/hip join y=0 to collar y=0.58)
  const pts = female
    ? [
        new THREE.Vector2(0.001, 0.0),
        new THREE.Vector2(0.145, 0.02),
        new THREE.Vector2(0.132, 0.1),
        new THREE.Vector2(0.118, 0.2), // sculpted slim waist
        new THREE.Vector2(0.138, 0.34),
        new THREE.Vector2(0.158, 0.44), // bust / ribcage
        new THREE.Vector2(0.156, 0.51), // shoulders slope
        new THREE.Vector2(0.075, 0.57), // collar
        new THREE.Vector2(0.001, 0.58),
      ]
    : [
        new THREE.Vector2(0.001, 0.0),
        new THREE.Vector2(0.145, 0.02),
        new THREE.Vector2(0.142, 0.11), // athletic hip/obliques
        new THREE.Vector2(0.152, 0.22), // V-taper lower chest
        new THREE.Vector2(0.185, 0.37), // broad chest / lats
        new THREE.Vector2(0.198, 0.48), // upper chest / shoulders
        new THREE.Vector2(0.145, 0.54), // traps
        new THREE.Vector2(0.078, 0.58), // collar
        new THREE.Vector2(0.001, 0.59),
      ];
  const geo = new THREE.LatheGeometry(pts, 24);
  geo.scale(1.18, 1.0, 0.74);
  geo.computeVertexNormals();
  return geo;
}

function createPelvisGeometry(female: boolean): THREE.BufferGeometry {
  const pts = female
    ? [
        new THREE.Vector2(0.001, 0.0),
        new THREE.Vector2(0.128, 0.02),
        new THREE.Vector2(0.162, 0.09),
        new THREE.Vector2(0.152, 0.16),
        new THREE.Vector2(0.001, 0.17),
      ]
    : [
        new THREE.Vector2(0.001, 0.0),
        new THREE.Vector2(0.125, 0.02),
        new THREE.Vector2(0.154, 0.09),
        new THREE.Vector2(0.146, 0.16),
        new THREE.Vector2(0.001, 0.17),
      ];
  const geo = new THREE.LatheGeometry(pts, 22);
  geo.scale(1.14, 1.0, 0.8);
  geo.computeVertexNormals();
  return geo;
}

interface HumanBuildOptions {
  gender?: "male" | "female";
  shirtColor: number;
  pantsColor: number;
  shoeColor?: number;
  skinColor?: number;
  hairColor?: number;
  hairStyle?: "short" | "quiff" | "ponytail" | "bun";
  shorts?: boolean;
  tankTop?: boolean;
  beard?: boolean;
  smartwatch?: boolean;
  headbandColor?: number;
}

function buildRealisticHuman(opts: HumanBuildOptions): AthleteRig {
  const female = opts.gender === "female";
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({
    color: opts.skinColor ?? (female ? 0xe4aa7a : 0xd89864),
    roughness: 0.56,
    metalness: 0.03,
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: opts.shirtColor,
    roughness: 0.52,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: opts.pantsColor,
    roughness: 0.68,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: opts.hairColor ?? 0x16161a,
    roughness: 0.62,
  });
  const sockMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.8,
  });
  const shoeUpperMat = new THREE.MeshStandardMaterial({
    color: opts.shoeColor ?? 0x1e293b,
    roughness: 0.45,
  });
  const shoeAccentMat = new THREE.MeshStandardMaterial({
    color: opts.shirtColor,
    roughness: 0.4,
  });

  // 1. Pelvis / Hip Hub at y = 0.78..0.95
  const torso = new THREE.Group();
  torso.position.y = 0.82;

  const pelvis = new THREE.Mesh(createPelvisGeometry(female), pantsMat);
  pelvis.position.y = -0.05;
  pelvis.castShadow = true;
  torso.add(pelvis);

  // Subtle athletic waistband
  const waistband = new THREE.Mesh(
    new THREE.TorusGeometry(female ? 0.145 : 0.146, 0.016, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 })
  );
  waistband.rotation.x = Math.PI / 2;
  waistband.scale.set(1.14, 0.78, 1);
  waistband.position.y = 0.095;
  torso.add(waistband);

  // 2. Sculpted Contoured Torso
  const upperTorso = new THREE.Mesh(
    createContouredTorsoGeometry(female),
    shirtMat
  );
  upperTorso.position.y = 0.07;
  upperTorso.castShadow = true;
  torso.add(upperTorso);

  // Collar trim
  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.082, 0.013, 10, 22),
    shirtMat
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.635;
  torso.add(collar);

  // Neck
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(
      female ? 0.048 : 0.058,
      female ? 0.056 : 0.068,
      0.13,
      16
    ),
    skinMat
  );
  neck.position.y = 0.69;
  neck.castShadow = true;
  torso.add(neck);

  // 3. Detailed Sculpted Head & Expressive Face (at torso local y = 0.84 -> world y = 1.66)
  const head = new THREE.Group();
  head.position.y = 0.84;

  const cranium = new THREE.Mesh(
    new THREE.SphereGeometry(0.148, 24, 24),
    skinMat
  );
  cranium.scale.set(0.86, 1.05, 0.94);
  cranium.castShadow = true;
  head.add(cranium);

  // Tapered chin / jaw line so face isn't a round sphere
  const jaw = new THREE.Mesh(
    new THREE.SphereGeometry(0.105, 20, 16),
    skinMat
  );
  jaw.scale.set(0.82, 0.88, 0.9);
  jaw.position.set(0, -0.058, 0.028);
  jaw.castShadow = true;
  head.add(jaw);

  // Ears
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(
      new THREE.SphereGeometry(0.028, 12, 12),
      skinMat
    );
    ear.scale.set(0.42, 1.05, 0.72);
    ear.position.set(side * 0.128, -0.005, -0.005);
    head.add(ear);
  });

  // Sculpted Nose Bridge
  const nose = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.013, 0.028, 6, 10),
    skinMat
  );
  nose.position.set(0, -0.008, 0.142);
  nose.rotation.x = -0.22;
  head.add(nose);

  // Eyes (Sclera + Iris + Eye-highlight + Eyebrows)
  const scleraMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.25,
  });
  const irisMat = new THREE.MeshStandardMaterial({
    color: 0x1e1b18,
    roughness: 0.15,
  });
  const browMat = hairMat;

  [-1, 1].forEach((side) => {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.044, 0.018, 0.122);

    const sclera = new THREE.Mesh(
      new THREE.SphereGeometry(0.018, 12, 12),
      scleraMat
    );
    sclera.scale.set(1.0, 0.82, 0.55);
    const iris = new THREE.Mesh(
      new THREE.SphereGeometry(0.011, 10, 10),
      irisMat
    );
    iris.position.z = 0.007;

    const brow = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.0055, 0.028, 4, 8),
      browMat
    );
    brow.rotation.z = Math.PI / 2 - side * 0.08;
    brow.position.set(0, 0.028, 0.004);

    eyeGroup.add(sclera, iris, brow);
    head.add(eyeGroup);
  });

  // Warm Smile / Lips
  const lips = new THREE.Mesh(
    new THREE.TorusGeometry(0.024, 0.006, 8, 16, Math.PI * 0.72),
    new THREE.MeshStandardMaterial({
      color: female ? 0xc2545d : 0xa55852,
      roughness: 0.45,
    })
  );
  lips.position.set(0, -0.055, 0.126);
  lips.rotation.z = Math.PI + Math.PI * 0.14;
  lips.rotation.x = 0.25;
  head.add(lips);

  // Neat Athletic Beard / Stubble if enabled
  if (opts.beard) {
    const beardMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.112, 18, 14, 0, Math.PI * 2, Math.PI * 0.52, Math.PI * 0.48),
      hairMat
    );
    beardMesh.scale.set(0.84, 0.94, 0.92);
    beardMesh.position.set(0, -0.048, 0.025);
    head.add(beardMesh);
  }

  // Hair Styles
  let ponytailGroup: THREE.Group | undefined;
  const hairStyle = opts.hairStyle ?? (female ? "ponytail" : "short");

  const hairCrown = new THREE.Mesh(
    new THREE.SphereGeometry(
      0.155,
      22,
      18,
      0,
      Math.PI * 2,
      0,
      Math.PI * (hairStyle === "ponytail" || hairStyle === "bun" ? 0.64 : 0.54)
    ),
    hairMat
  );
  hairCrown.scale.set(0.88, 1.05, 0.97);
  hairCrown.position.set(0, 0.015, -0.008);
  hairCrown.rotation.x = -0.18;
  head.add(hairCrown);

  if (hairStyle === "short" || hairStyle === "quiff") {
    const quiff = new THREE.Mesh(
      new THREE.SphereGeometry(0.088, 14, 12),
      hairMat
    );
    quiff.scale.set(1.1, 0.58, 1.08);
    quiff.position.set(0, 0.132, 0.032);
    head.add(quiff);
  } else if (hairStyle === "ponytail") {
    ponytailGroup = new THREE.Group();
    ponytailGroup.position.set(0, 0.04, -0.135);
    const scrunch = new THREE.Mesh(
      new THREE.TorusGeometry(0.034, 0.011, 8, 14),
      shirtMat
    );
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, -0.06, -0.07),
      new THREE.Vector3(0, -0.18, -0.095),
      new THREE.Vector3(0, -0.3, -0.075),
    ]);
    const tailTube = new THREE.Mesh(
      new THREE.TubeGeometry(tailCurve, 14, 0.034, 10, false),
      hairMat
    );
    tailTube.castShadow = true;
    ponytailGroup.add(scrunch, tailTube);
    head.add(ponytailGroup);
  } else if (hairStyle === "bun") {
    const bun = new THREE.Mesh(
      new THREE.SphereGeometry(0.064, 14, 14),
      hairMat
    );
    bun.position.set(0, 0.135, -0.09);
    head.add(bun);
  }

  if (opts.headbandColor) {
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.137, 0.016, 10, 24),
      new THREE.MeshStandardMaterial({
        color: opts.headbandColor,
        emissive: opts.headbandColor,
        emissiveIntensity: 0.35,
      })
    );
    band.rotation.x = Math.PI / 2 + 0.12;
    band.scale.set(0.9, 1.0, 1);
    band.position.set(0, 0.07, 0);
    head.add(band);
  }

  torso.add(head);

  // 4. Multi-Joint Articulated Arms (Shoulder -> Bicep -> Elbow -> Forearm -> Hand)
  function createArm(side: -1 | 1): {
    limb: HumanLimb;
    handMount: THREE.Group;
  } {
    const shoulderX = side * (female ? 0.195 : 0.235);
    const upper = new THREE.Group();
    upper.position.set(shoulderX, 0.56, 0);

    const shoulderMat = opts.tankTop ? skinMat : shirtMat;
    const deltoid = new THREE.Mesh(
      new THREE.SphereGeometry(female ? 0.056 : 0.068, 16, 14),
      shoulderMat
    );
    deltoid.castShadow = true;
    upper.add(deltoid);

    if (!opts.tankTop) {
      const sleeve = new THREE.Mesh(
        new THREE.CylinderGeometry(
          female ? 0.054 : 0.066,
          female ? 0.052 : 0.062,
          0.11,
          16
        ),
        shirtMat
      );
      sleeve.position.y = -0.05;
      sleeve.castShadow = true;
      upper.add(sleeve);
    }

    const upperArmMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(
        female ? 0.046 : 0.058,
        female ? 0.039 : 0.049,
        0.24,
        16
      ),
      skinMat
    );
    upperArmMesh.position.y = -0.13;
    upperArmMesh.castShadow = true;
    upper.add(upperArmMesh);

    const lower = new THREE.Group();
    lower.position.y = -0.255;

    const elbowCap = new THREE.Mesh(
      new THREE.SphereGeometry(female ? 0.039 : 0.047, 14, 12),
      skinMat
    );
    lower.add(elbowCap);

    const forearm = new THREE.Mesh(
      new THREE.CylinderGeometry(
        female ? 0.041 : 0.05,
        female ? 0.029 : 0.035,
        0.23,
        16
      ),
      skinMat
    );
    forearm.position.y = -0.12;
    forearm.castShadow = true;
    lower.add(forearm);

    if (opts.smartwatch && side === -1) {
      const watch = new THREE.Mesh(
        new THREE.TorusGeometry(0.036, 0.008, 8, 16),
        new THREE.MeshStandardMaterial({ color: 0x0f172a })
      );
      watch.rotation.x = Math.PI / 2;
      watch.position.y = -0.215;
      lower.add(watch);
    }

    const handMount = new THREE.Group();
    handMount.position.y = -0.255;

    const palm = new THREE.Mesh(
      new THREE.SphereGeometry(female ? 0.034 : 0.039, 12, 12),
      skinMat
    );
    palm.scale.set(0.65, 1.15, 0.92);
    palm.castShadow = true;

    const thumb = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.01, 0.024, 4, 8),
      skinMat
    );
    thumb.position.set(-side * 0.018, -0.006, 0.026);
    thumb.rotation.x = 0.55;
    handMount.add(palm, thumb);

    lower.add(handMount);
    upper.add(lower);
    torso.add(upper);

    return { limb: { upper, lower }, handMount };
  }

  const leftArmBuilt = createArm(-1);
  const rightArmBuilt = createArm(1);

  // 5. Multi-Joint Articulated Legs (Hip -> Thigh -> Knee -> Calf -> Sock -> Sneaker)
  function createLeg(side: -1 | 1): HumanLimb {
    const hipX = side * (female ? 0.095 : 0.105);
    const upper = new THREE.Group();
    upper.position.set(hipX, 0.82, 0);

    const hipCap = new THREE.Mesh(
      new THREE.SphereGeometry(female ? 0.08 : 0.086, 16, 14),
      pantsMat
    );
    upper.add(hipCap);

    const thigh = new THREE.Mesh(
      new THREE.CylinderGeometry(
        female ? 0.078 : 0.088,
        female ? 0.058 : 0.068,
        0.38,
        16
      ),
      pantsMat
    );
    thigh.position.y = -0.19;
    thigh.castShadow = true;
    upper.add(thigh);

    const lower = new THREE.Group();
    lower.position.y = -0.385;

    const calfMat = opts.shorts ? skinMat : pantsMat;
    const kneeCap = new THREE.Mesh(
      new THREE.SphereGeometry(female ? 0.056 : 0.064, 14, 12),
      calfMat
    );
    lower.add(kneeCap);

    const calf = new THREE.Mesh(
      new THREE.CylinderGeometry(
        female ? 0.056 : 0.065,
        female ? 0.038 : 0.044,
        0.34,
        16
      ),
      calfMat
    );
    calf.position.y = -0.175;
    calf.castShadow = true;
    lower.add(calf);

    // Crew athletic sock collar
    const sock = new THREE.Mesh(
      new THREE.CylinderGeometry(0.043, 0.04, 0.07, 14),
      sockMat
    );
    sock.position.y = -0.34;
    lower.add(sock);

    // Detailed 3D Sneaker
    const shoe = new THREE.Group();
    shoe.position.set(0, -0.395, 0.042);

    const sole = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.054, 0.135, 6, 12),
      sockMat
    );
    sole.rotation.x = Math.PI / 2;
    sole.scale.set(0.95, 1.0, 0.45);
    sole.position.y = -0.014;
    sole.castShadow = true;

    const shoeUpper = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.05, 0.115, 6, 12),
      shoeUpperMat
    );
    shoeUpper.rotation.x = Math.PI / 2;
    shoeUpper.scale.set(0.92, 1.0, 0.65);
    shoeUpper.position.set(0, 0.01, -0.008);
    shoeUpper.castShadow = true;

    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.098, 0.016, 0.065),
      shoeAccentMat
    );
    stripe.position.set(0, 0.01, -0.015);

    shoe.add(sole, shoeUpper, stripe);
    lower.add(shoe);
    upper.add(lower);
    root.add(upper);

    return { upper, lower };
  }

  const leftLeg = createLeg(-1);
  const rightLeg = createLeg(1);

  root.add(torso);

  return {
    root,
    torso,
    head,
    leftArm: leftArmBuilt.limb,
    rightArm: rightArmBuilt.limb,
    leftLeg,
    rightLeg,
    leftHandMount: leftArmBuilt.handMount,
    rightHandMount: rightArmBuilt.handMount,
    ponytail: ponytailGroup,
  };
}

export function buildGymEnvironment(scene: THREE.Scene): {
  beacons: THREE.Mesh[];
  athlete: AthleteRig;
  npcs: GymNpcs;
} {
  const beacons: THREE.Mesh[] = [];

  scene.background = new THREE.Color(0x161824);
  scene.fog = new THREE.Fog(0x161824, 22, 48);

  const hemi = new THREE.HemisphereLight(0xf8f5ff, 0x1e1b2e, 1.15);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.35);
  keyLight.position.set(7, 13, 9);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 1536;
  keyLight.shadow.mapSize.height = 1536;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const purpleFill = new THREE.PointLight(0x8b5cf6, 1.45, 24);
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
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x25283a,
    roughness: 0.85,
  });
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(28, 6.8), wallMat);
  backWall.position.set(0, 3.4, -10.8);
  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(22, 6.8), wallMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-13.8, 3.4, 0);
  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(22, 6.8), wallMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(13.8, 3.4, 0);
  scene.add(backWall, leftWall, rightWall);

  const mirrorFrame = new THREE.Mesh(
    new THREE.BoxGeometry(10.4, 3.6, 0.14),
    chromeMat
  );
  mirrorFrame.position.set(5.5, 2.3, -10.52);
  const mirrorGlass = new THREE.Mesh(
    new THREE.BoxGeometry(10.0, 3.3, 0.16),
    new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.9,
      roughness: 0.08,
    })
  );
  mirrorGlass.position.set(5.5, 2.3, -10.5);
  scene.add(mirrorFrame, mirrorGlass);

  const heroSign = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 2.2, 0.16),
    new THREE.MeshStandardMaterial({
      map: buildSignTexture(
        "#1a1033",
        "AKHADA AI GYM",
        "11 SARVAM PRODUCTS · HIT THE GYM",
        "#a855f7"
      ),
      emissive: 0x2e1065,
      emissiveIntensity: 0.45,
    })
  );
  heroSign.position.set(-4.6, 3.8, -10.5);
  scene.add(heroSign);

  const posterLeft = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 2.2, 4.2),
    new THREE.MeshStandardMaterial({
      map: buildSignTexture(
        "#111827",
        "NO EXCUSES",
        "SARVAM PRISM + SPOKIVA",
        "#f59e0b"
      ),
    })
  );
  posterLeft.position.set(-13.5, 3.1, -1.5);
  const posterRight = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 2.2, 4.2),
    new THREE.MeshStandardMaterial({
      map: buildSignTexture(
        "#111827",
        "+2.5 KG PR",
        "PROGRESSIVE OVERLOAD",
        "#10b981"
      ),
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

  // 4. ZONE 1: LIFTING FLOOR — Squat Rack, Chest Bench w/ Articulated Lifter, Cables, Lat Pulldown, Curl Athlete, Punching Bag
  const lx = 5.8;
  const lz = -4.8;
  const platform = new THREE.Mesh(
    new THREE.BoxGeometry(4.0, 0.08, 3.4),
    woodMat
  );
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
  const topBar = new THREE.Mesh(
    new THREE.BoxGeometry(2.35, 0.1, 0.1),
    neonPurple
  );
  topBar.position.set(lx, 2.68, lz - 0.9);
  scene.add(topBar);

  // Flat Chest Bench + Real Anatomical Lifter Doing Bench Press!
  const benchPad = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.12, 1.4),
    charcoalMat
  );
  benchPad.position.set(lx, 0.44, lz + 0.42);
  benchPad.castShadow = true;
  const benchLeg = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.38, 1.05),
    darkSteel
  );
  benchLeg.position.set(lx, 0.21, lz + 0.42);
  scene.add(benchPad, benchLeg);

  const benchLifter = buildRealisticHuman({
    gender: "male",
    shirtColor: 0x0284c7,
    pantsColor: 0x1e293b,
    shoeColor: 0xf8fafc,
    skinColor: 0xcf8e5a,
    hairStyle: "short",
    shorts: true,
    beard: true,
  });
  benchLifter.root.position.set(lx, 0.62, lz + 0.88);
  benchLifter.torso.position.y = 0;
  benchLifter.torso.rotation.x = -Math.PI / 2;
  benchLifter.leftArm.upper.rotation.order = "YXZ";
  benchLifter.rightArm.upper.rotation.order = "YXZ";
  benchLifter.leftArm.lower.rotation.order = "YXZ";
  benchLifter.rightArm.lower.rotation.order = "YXZ";
  // Legs straddle bench edge & sneakers touch gym floor
  benchLifter.leftLeg.upper.position.set(-0.15, 0, 0);
  benchLifter.rightLeg.upper.position.set(0.15, 0, 0);
  benchLifter.leftLeg.upper.rotation.set(-Math.PI / 2 + 0.32, 0, -0.2);
  benchLifter.rightLeg.upper.rotation.set(-Math.PI / 2 + 0.32, 0, 0.2);
  benchLifter.leftLeg.lower.rotation.x = Math.PI / 2 - 0.32;
  benchLifter.rightLeg.lower.rotation.x = Math.PI / 2 - 0.32;
  scene.add(benchLifter.root);

  const chestBar = buildBarbell(2.45, 0x7c3aed, charcoalMat);
  chestBar.position.set(lx, 1.06, lz + 0.32);
  scene.add(chestBar);

  // Cable Crossover Dual-Tower Machine
  const cableX = 10.6;
  const cableZ = -5.6;
  const towerL = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 2.75, 0.55),
    darkSteel
  );
  towerL.position.set(cableX - 1.4, 1.38, cableZ);
  const towerR = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 2.75, 0.55),
    darkSteel
  );
  towerR.position.set(cableX + 1.4, 1.38, cableZ);
  const cableTop = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.14, 0.22),
    neonPurple
  );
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

  // Lat Pulldown Machine
  const latX = 11.4;
  const latZ = -2.2;
  const latStack = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 2.3, 0.65),
    darkSteel
  );
  latStack.position.set(latX, 1.15, latZ);
  const latArm = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.14, 1.25),
    chromeMat
  );
  latArm.position.set(latX, 2.25, latZ + 0.45);
  const latSeat = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.48, 0.55),
    charcoalMat
  );
  latSeat.position.set(latX, 0.24, latZ + 0.8);
  const latBar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 1.15, 10),
    neonPurple
  );
  latBar.rotation.z = Math.PI / 2;
  latBar.position.set(latX, 1.75, latZ + 0.95);
  scene.add(latStack, latArm, latSeat, latBar);

  // Dumbbell Rack + Muscular Guy Doing Alternating Bicep Curls with Real Dumbbells!
  const dbRack = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.85, 0.65),
    darkSteel
  );
  dbRack.position.set(lx + 3.0, 0.45, lz - 2.6);
  scene.add(dbRack);
  for (let i = 0; i < 4; i++) {
    const db = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.38, 10),
      chromeMat
    );
    db.rotation.x = Math.PI / 2;
    db.position.set(lx + 2.25 + i * 0.48, 0.95, lz - 2.6);
    scene.add(db);
  }

  const curlGuy = buildRealisticHuman({
    gender: "male",
    shirtColor: 0x059669,
    pantsColor: 0x1e293b,
    shoeColor: 0x10b981,
    hairStyle: "quiff",
    shorts: true,
    tankTop: true,
    beard: true,
  });
  curlGuy.leftHandMount.add(buildHandDumbbell(0x10b981));
  curlGuy.rightHandMount.add(buildHandDumbbell(0x10b981));
  curlGuy.root.position.set(lx + 2.8, 0, lz - 1.35);
  curlGuy.root.rotation.y = Math.PI;
  scene.add(curlGuy.root);

  // Heavy Punching Bag
  const bag = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 1.6, 16),
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.5 })
  );
  bag.position.set(lx + 5.8, 2.0, lz + 0.4);
  const chain = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 1.5, 8),
    chromeMat
  );
  chain.position.set(lx + 5.8, 3.4, lz + 0.4);
  scene.add(bag, chain);

  // 5. ZONE 2: RECEPTION & SPOKIVA DESK + Female Receptionist ("Diya") waving Hello!
  const rx = -5.8;
  const rz = -4.8;
  const deskBase = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 1.05, 1.05),
    woodMat
  );
  deskBase.position.set(rx, 0.52, rz);
  deskBase.castShadow = true;
  const deskTrim = new THREE.Mesh(
    new THREE.BoxGeometry(3.24, 0.14, 1.08),
    neonPurple
  );
  deskTrim.position.set(rx, 0.98, rz);
  const monitor = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.72, 0.08),
    new THREE.MeshStandardMaterial({
      map: buildSignTexture(
        "#1e1b4b",
        "SPOKIVA CALLS",
        "RECEPTION DESK LIVE",
        "#a855f7"
      ),
    })
  );
  monitor.position.set(rx - 0.65, 1.48, rz);
  const bell = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 12, 12),
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      metalness: 0.8,
      roughness: 0.2,
    })
  );
  bell.position.set(rx + 1.05, 1.15, rz + 0.2);

  const receptionist = buildRealisticHuman({
    gender: "female",
    shirtColor: 0xec4899,
    pantsColor: 0x1e293b,
    shoeColor: 0xf472b6,
    skinColor: 0xe6af82,
    hairStyle: "ponytail",
    smartwatch: true,
  });
  receptionist.root.position.set(rx + 0.35, 0, rz - 0.95);
  scene.add(deskBase, deskTrim, monitor, bell, receptionist.root);

  // Leg Press Machine on Left Side
  const lpX = -10.8;
  const lpZ = -1.2;
  const lpBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.45, 2.3),
    darkSteel
  );
  lpBase.position.set(lpX, 0.24, lpZ);
  const lpRail = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.14, 1.9),
    neonPurple
  );
  lpRail.position.set(lpX, 1.1, lpZ - 0.2);
  lpRail.rotation.x = 0.55;
  const lpSled = buildBarbell(1.5, 0xf59e0b, charcoalMat);
  lpSled.position.set(lpX, 1.45, lpZ - 0.45);
  scene.add(lpBase, lpRail, lpSled);

  // Ornamental Gym Plant
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.24, 0.65, 16),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc })
  );
  pot.position.set(rx - 2.3, 0.33, rz);
  scene.add(pot);
  for (let i = 0; i < 6; i++) {
    const frond = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.065, 0.42, 4, 8),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.65 })
    );
    const angle = (i / 6) * Math.PI * 2;
    frond.position.set(
      rx - 2.3 + Math.cos(angle) * 0.18,
      0.88,
      rz + Math.sin(angle) * 0.18
    );
    frond.rotation.z = Math.cos(angle) * 0.65;
    frond.rotation.x = -Math.sin(angle) * 0.65;
    scene.add(frond);
  }

  // 6. ZONE 3: AKHADA NUTRITION BAR & CANTEEN
  const cx = -5.8;
  const cz = 4.6;
  const counter = new THREE.Mesh(
    new THREE.BoxGeometry(3.3, 1.05, 1.1),
    darkSteel
  );
  counter.position.set(cx, 0.52, cz);
  const counterTop = new THREE.Mesh(
    new THREE.BoxGeometry(3.5, 0.1, 1.25),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
  );
  counterTop.position.set(cx, 1.08, cz);
  const menuSign = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 1.05, 0.1),
    new THREE.MeshStandardMaterial({
      map: buildSignTexture(
        "#291d0e",
        "AKHADA CANTEEN",
        "THALI · WHEY · PRISM",
        "#f59e0b"
      ),
    })
  );
  menuSign.position.set(cx, 2.25, cz + 0.65);

  const shaker = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.09, 0.34, 12),
    neonPurple
  );
  shaker.position.set(cx - 0.8, 1.3, cz);
  const thaliPlate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.24, 0.06, 18),
    chromeMat
  );
  thaliPlate.position.set(cx + 0.4, 1.16, cz);

  [-0.9, 0.9].forEach((ox) => {
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 0.68, 8),
      chromeMat
    );
    pole.position.set(cx + ox, 0.34, cz - 1.05);
    const seat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.25, 0.09, 16),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b })
    );
    seat.position.set(cx + ox, 0.7, cz - 1.05);
    scene.add(pole, seat);
  });
  scene.add(counter, counterTop, menuSign, shaker, thaliPlate);

  // 7. ZONE 4: CARDIO (Treadmill + Girl Runner + Spin Bike), YOGA MAT (Girl Plank/Pushups) & TRAINER VIKRAM
  const tx = 5.8;
  const tz = 4.6;
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.18, 2.3),
    darkSteel
  );
  deck.position.set(tx - 1.1, 0.12, tz);
  const belt = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.19, 1.95),
    charcoalMat
  );
  belt.position.set(tx - 1.1, 0.13, tz);
  const postL = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 1.35, 0.09),
    darkSteel
  );
  postL.position.set(tx - 1.55, 0.78, tz + 0.9);
  const postR = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 1.35, 0.09),
    darkSteel
  );
  postR.position.set(tx - 0.65, 0.78, tz + 0.9);
  const consoleScreen = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 0.48, 0.2),
    new THREE.MeshStandardMaterial({
      map: buildSignTexture(
        "#064e3b",
        "CARDIO · HIIT",
        "28 MIN · 310 KCAL",
        "#34d399"
      ),
    })
  );
  consoleScreen.position.set(tx - 1.1, 1.48, tz + 0.95);
  consoleScreen.rotation.x = -0.35;
  scene.add(deck, belt, postL, postR, consoleScreen);

  const cardioRunner = buildRealisticHuman({
    gender: "female",
    shirtColor: 0xf43f5e,
    pantsColor: 0x0f172a,
    shoeColor: 0xf43f5e,
    skinColor: 0xe2a878,
    hairStyle: "ponytail",
    tankTop: true,
  });
  cardioRunner.root.position.set(tx - 1.1, 0.2, tz - 0.05);
  cardioRunner.torso.rotation.x = 0.14;
  scene.add(cardioRunner.root);

  // Stationary Spin Bike
  const bikeX = tx + 0.35;
  const bikeZ = tz + 0.2;
  const bikeBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.12, 1.2),
    darkSteel
  );
  bikeBase.position.set(bikeX, 0.08, bikeZ);
  const flywheel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.1, 18),
    neonPurple
  );
  flywheel.rotation.z = Math.PI / 2;
  flywheel.position.set(bikeX, 0.45, bikeZ + 0.38);
  const bikeSeat = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.08, 0.32),
    charcoalMat
  );
  bikeSeat.position.set(bikeX, 0.92, bikeZ - 0.32);
  const seatPost = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.8, 0.08),
    chromeMat
  );
  seatPost.position.set(bikeX, 0.48, bikeZ - 0.32);
  const handlePost = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.95, 0.08),
    chromeMat
  );
  handlePost.position.set(bikeX, 0.58, bikeZ + 0.35);
  scene.add(bikeBase, flywheel, bikeSeat, seatPost, handlePost);

  // Yoga / Core Mat + Real Girl Doing Plank / Push-ups on Mat!
  const mat = new THREE.Mesh(
    new THREE.BoxGeometry(1.25, 0.05, 2.2),
    new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.85 })
  );
  mat.position.set(tx + 2.0, 0.03, tz + 0.1);
  scene.add(mat);

  const yogaGirl = buildRealisticHuman({
    gender: "female",
    shirtColor: 0x8b5cf6,
    pantsColor: 0x1e293b,
    shoeColor: 0x10b981,
    skinColor: 0xe2a878,
    hairStyle: "bun",
    tankTop: true,
  });
  yogaGirl.root.position.set(tx + 2.0, 0.32, tz - 0.15);
  yogaGirl.root.rotation.x = Math.PI / 2 - 0.15;
  yogaGirl.head.rotation.x = -0.65;
  yogaGirl.leftArm.upper.rotation.x = -1.35;
  yogaGirl.rightArm.upper.rotation.x = -1.35;
  scene.add(yogaGirl.root);

  // Trainer Whiteboard + Coach Vikram
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 1.25, 0.08),
    new THREE.MeshStandardMaterial({
      map: buildSignTexture(
        "#0f172a",
        "TRAINER PLAN",
        "DOCUMENT AI + DICTATE",
        "#10b981"
      ),
    })
  );
  board.position.set(tx + 3.6, 1.35, tz + 0.7);
  const boardLeg = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 1.3, 0.1),
    darkSteel
  );
  boardLeg.position.set(tx + 3.6, 0.65, tz + 0.7);
  scene.add(board, boardLeg);

  const trainer = buildRealisticHuman({
    gender: "male",
    shirtColor: 0x111827,
    pantsColor: 0x334155,
    shoeColor: 0x10b981,
    skinColor: 0xc98b5b,
    hairStyle: "quiff",
    beard: true,
    smartwatch: true,
  });
  trainer.root.position.set(tx + 3.4, 0, tz - 0.65);
  trainer.root.rotation.y = -0.6;
  scene.add(trainer.root);

  // 8. User's Walkable Realistic Athlete Avatar
  const player = buildRealisticHuman({
    gender: "male",
    shirtColor: 0x7c3aed,
    pantsColor: 0x1e293b,
    shoeColor: 0xa855f7,
    skinColor: 0xd89864,
    hairStyle: "quiff",
    headbandColor: 0xa855f7,
    smartwatch: true,
  });
  const halo = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.54, 32),
    new THREE.MeshBasicMaterial({ color: 0xa855f7, side: THREE.DoubleSide })
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.03;
  player.root.add(halo);
  player.root.position.set(0, 0, 1.4);
  scene.add(player.root);

  return {
    beacons,
    athlete: player,
    npcs: {
      benchLifter,
      chestBar,
      cardioRunner,
      curlGuy,
      yogaGirl,
      receptionist,
      trainer,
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
  // 1. Bench press barbell + accurate upward shoulder/elbow drive
  const press = (Math.sin(t * 2.6) + 1) * 0.5; // 0..1
  npcs.chestBar.position.y = 0.88 + press * 0.3;
  const flare = (1 - press) * 0.72;
  const elbowBend = (1 - press) * 1.18;
  npcs.benchLifter.leftArm.upper.rotation.set(-Math.PI / 2, -flare, 0);
  npcs.benchLifter.leftArm.lower.rotation.set(0, elbowBend, 0);
  npcs.benchLifter.rightArm.upper.rotation.set(-Math.PI / 2, flare, 0);
  npcs.benchLifter.rightArm.lower.rotation.set(0, -elbowBend, 0);

  // 2. Treadmill cardio runner — dynamic knee bend, bent pumping elbows & bouncing ponytail!
  const phase = t * 10.5;
  const stride = Math.sin(phase) * 0.62;
  npcs.cardioRunner.leftLeg.upper.rotation.x = stride;
  npcs.cardioRunner.rightLeg.upper.rotation.x = -stride;
  npcs.cardioRunner.leftLeg.lower.rotation.x =
    Math.max(0, -Math.sin(phase)) * 0.95 + 0.15;
  npcs.cardioRunner.rightLeg.lower.rotation.x =
    Math.max(0, Math.sin(phase)) * 0.95 + 0.15;

  npcs.cardioRunner.leftArm.upper.rotation.x = -stride * 0.75;
  npcs.cardioRunner.rightArm.upper.rotation.x = stride * 0.75;
  npcs.cardioRunner.leftArm.lower.rotation.x = -1.25;
  npcs.cardioRunner.rightArm.lower.rotation.x = -1.25;
  npcs.cardioRunner.root.position.y = 0.2 + Math.abs(Math.sin(phase)) * 0.045;
  if (npcs.cardioRunner.ponytail) {
    npcs.cardioRunner.ponytail.rotation.x = 0.12 + Math.sin(phase * 2) * 0.14;
  }

  // 3. Dumbbell Bicep Curl — elbows curl cleanly while shoulders stay locked
  const curlR = (Math.sin(t * 2.5) + 1) * 0.5;
  const curlL = (Math.sin(t * 2.5 + Math.PI) + 1) * 0.5;
  npcs.curlGuy.rightArm.upper.rotation.x = -0.14;
  npcs.curlGuy.leftArm.upper.rotation.x = -0.14;
  npcs.curlGuy.rightArm.lower.rotation.x = -0.25 - curlR * 1.65;
  npcs.curlGuy.leftArm.lower.rotation.x = -0.25 - curlL * 1.65;

  // 4. Yoga Mat Core Plank / Smooth Push-up Flow
  const push = (Math.sin(t * 1.9) + 1) * 0.5;
  npcs.yogaGirl.root.position.y = 0.24 + push * 0.14;
  npcs.yogaGirl.root.rotation.x = Math.PI / 2 - (0.08 + push * 0.11);
  npcs.yogaGirl.leftArm.upper.rotation.x = -Math.PI / 2 - (1 - push) * 0.35;
  npcs.yogaGirl.rightArm.upper.rotation.x = -Math.PI / 2 - (1 - push) * 0.35;
  npcs.yogaGirl.leftArm.lower.rotation.x = (1 - push) * 0.9;
  npcs.yogaGirl.rightArm.lower.rotation.x = (1 - push) * 0.9;

  // 5. Cable stacks gentle motion
  const stackY = 0.85 + (Math.sin(t * 2.2) + 1) * 0.25;
  npcs.cablePulleyLeft.position.y = stackY;
  npcs.cablePulleyRight.position.y = stackY;

  // 6. Receptionist Diya waves naturally with elbow + friendly head nod when visitor approaches
  if (nearReception) {
    npcs.receptionist.rightArm.upper.rotation.z = 2.05;
    npcs.receptionist.rightArm.lower.rotation.z = 0.2 + Math.sin(t * 7.5) * 0.45;
    npcs.receptionist.head.rotation.y = Math.sin(t * 2.2) * 0.2;
  } else {
    npcs.receptionist.rightArm.upper.rotation.z *= 0.9;
    npcs.receptionist.rightArm.lower.rotation.z *= 0.9;
    npcs.receptionist.head.rotation.y *= 0.9;
  }

  // 7. Coach Vikram greets when near Trainer Corner
  if (nearTrainer) {
    npcs.trainer.rightArm.upper.rotation.z = 1.95;
    npcs.trainer.rightArm.lower.rotation.z = 0.15 + Math.sin(t * 6.2) * 0.35;
    npcs.trainer.head.rotation.y = Math.sin(t * 2.0) * 0.14;
  } else {
    npcs.trainer.rightArm.upper.rotation.z *= 0.9;
    npcs.trainer.rightArm.lower.rotation.z *= 0.9;
    npcs.trainer.head.rotation.y *= 0.9;
  }
}
