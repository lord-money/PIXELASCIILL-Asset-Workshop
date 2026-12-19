// PIXELASCIILL Asset Workshop — Red Deer (Cervus elaphus) v19 Bite-Tug-Chew Grazing + 3D Muzzle Tracking + Kneeling Drinking
// Exact 1:1 Behavioral FSM (8 States · 13 Transitions) + Volume-Preserving Cervical Arc & 2-Bone FK Solver:
//   Entry    -> Idle
//   Idle     --[Finds grass]-------> Grazing  --[Finishes feeding]--> Idle
//   Idle     --[Finds water]-------> Drinking --[Finishes drinking]-> Idle
//   Drinking --[Detects sound]-----> Alert
//   Idle     --[Detects sound]-----> Alert
//   Alert    --[Investigates]------> Walking  --[Stops]-------------> Idle
//   Walking  --[Threat approaches]-> Running  --[Escapes]-----------> Fleeing
//   Alert    --[Detects danger]----> Fleeing  --[Reaches safety]----> Alert
//   Alert    --[Feels safe]--------> Resting  --[Wakes up]----------> Idle

export type DeerAnimState =
  | 'idle'
  | 'grazing'
  | 'drinking'
  | 'alert'
  | 'walking'
  | 'running'
  | 'fleeing'
  | 'resting';

export type DeerTrigger =
  | 'finds_grass'
  | 'finishes_feeding'
  | 'finds_water'
  | 'finishes_drinking'
  | 'detects_sound'
  | 'investigates'
  | 'stops'
  | 'threat_approaches'
  | 'escapes'
  | 'reaches_safety'
  | 'detects_danger'
  | 'feels_safe'
  | 'wakes_up';

export interface DeerTransitionEdge {
  trigger: DeerTrigger;
  label: string;
  to: DeerAnimState;
  blendSec: number;
  autoWeight: number;
}

export const DEER_STATE_LIST: readonly DeerAnimState[] = [
  'idle',
  'grazing',
  'drinking',
  'alert',
  'walking',
  'running',
  'fleeing',
  'resting',
] as const;

export const DEER_STATE_LABELS: Record<DeerAnimState, string> = {
  idle: 'Idle',
  grazing: 'Grazing',
  drinking: 'Drinking',
  alert: 'Alert',
  walking: 'Walking',
  running: 'Running',
  fleeing: 'Fleeing',
  resting: 'Resting',
};

export const DEER_FSM_GRAPH: Record<DeerAnimState, DeerTransitionEdge[]> = {
  idle: [
    { trigger: 'finds_grass', label: 'Finds grass', to: 'grazing', blendSec: 0.85, autoWeight: 0.36 },
    { trigger: 'finds_water', label: 'Finds water', to: 'drinking', blendSec: 0.92, autoWeight: 0.30 },
    { trigger: 'detects_sound', label: 'Detects sound', to: 'alert', blendSec: 0.24, autoWeight: 0.34 },
  ],
  grazing: [
    { trigger: 'finishes_feeding', label: 'Finishes feeding', to: 'idle', blendSec: 0.78, autoWeight: 1.0 },
  ],
  drinking: [
    { trigger: 'finishes_drinking', label: 'Finishes drinking', to: 'idle', blendSec: 0.88, autoWeight: 0.65 },
    { trigger: 'detects_sound', label: 'Detects sound', to: 'alert', blendSec: 0.32, autoWeight: 0.35 },
  ],
  alert: [
    { trigger: 'investigates', label: 'Investigates', to: 'walking', blendSec: 0.36, autoWeight: 0.40 },
    { trigger: 'detects_danger', label: 'Detects danger', to: 'fleeing', blendSec: 0.22, autoWeight: 0.25 },
    { trigger: 'feels_safe', label: 'Feels safe', to: 'resting', blendSec: 1.15, autoWeight: 0.35 },
  ],
  walking: [
    { trigger: 'stops', label: 'Stops', to: 'idle', blendSec: 0.44, autoWeight: 0.50 },
    { trigger: 'threat_approaches', label: 'Threat approaches', to: 'running', blendSec: 0.28, autoWeight: 0.50 },
  ],
  running: [
    { trigger: 'escapes', label: 'Escapes', to: 'fleeing', blendSec: 0.24, autoWeight: 1.0 },
  ],
  fleeing: [
    { trigger: 'reaches_safety', label: 'Reaches safety', to: 'alert', blendSec: 0.44, autoWeight: 1.0 },
  ],
  resting: [
    { trigger: 'wakes_up', label: 'Wakes up', to: 'idle', blendSec: 1.05, autoWeight: 1.0 },
  ],
};

const AUTO_DWELL_SEC: Record<DeerAnimState, [number, number]> = {
  idle: [3.0, 4.8],
  grazing: [4.6, 7.0],
  drinking: [4.8, 7.2],
  alert: [2.2, 3.5],
  walking: [4.0, 6.0],
  running: [2.5, 3.6],
  fleeing: [3.2, 4.6],
  resting: [5.0, 7.4],
};

/**
 * GPU-ready biomechanical rig pose (right-handed model space: +Z forward, +Y up).
 */
export interface DeerPose {
  bodyOffset: [number, number, number];
  flightLift: number;
  bodyYaw: number;
  bodyPitch: number;
  bodyRoll: number;
  spineFlex: number;
  breath: number;
  neckPitch: number;      // Total cervical arc bend (rad) — transported smoothly without zigzag/bulge!
  neckYaw: number;
  neckRoll: number;
  neckStretch: number;    // Natural cervical extension when reaching grass/water (0..0.24)
  headPitch: number;      // Poll tilt relative to upper neck
  headYaw: number;
  earAlert: number;
  tailLift: number;
  tailWag: number;
  legUpper: [number, number, number, number]; // [FL, FR, BL, BR] shoulder/hip pitch
  legLower: [number, number, number, number]; // [FL, FR, BL, BR] carpal-knee/hock bend
  frontSplay: number;     // Outward front-leg Z-splay (rad) for bank Drinking & grazing stability
  hindSplay: number;      // Outward hind-leg Z-splay (rad) for Resting hip clearance
  legFold: number;        // 0 = standing/moving, 1 = bedded down (Resting)
  drinkRipple: number;    // 0..1 water surface ripple intensity beneath muzzle while Drinking
  grazeAmt: number;       // 0..1 active grazing meadow turf + grass-pulling blend
  grazePull: number;      // 0..1 rhythmic bite -> tug -> chew pull phase synchronized with grass blades
}

export interface DeerRigLandmarks {
  sc: number;
  bodyCenterY: number;
  neckPivot: [number, number, number];
  headPivot: [number, number, number];
  legPivotY: number;
  legPivotYZ: [number, number];
  legKneeY: [number, number];
  legKneeZ: [number, number];
  kneeRestPos: [
    [number, number, number],
    [number, number, number],
  ];
  hoofRestPos: [
    [number, number, number],
    [number, number, number],
    [number, number, number],
    [number, number, number],
  ];
}

export interface GroundedPoseResult {
  pose: DeerPose;
  hoofWorld: [
    [number, number, number],
    [number, number, number],
    [number, number, number],
    [number, number, number],
  ];
  hoofAlpha: [number, number, number, number];
  muzzleWorld: [number, number, number];
  muzzleWorldXZ: [number, number];
}

export function createNeutralPose(): DeerPose {
  return {
    bodyOffset: [0, 0, 0],
    flightLift: 0,
    bodyYaw: 0,
    bodyPitch: 0,
    bodyRoll: 0,
    spineFlex: 0,
    breath: 0,
    neckPitch: 0,
    neckYaw: 0,
    neckRoll: 0,
    neckStretch: 0,
    headPitch: 0,
    headYaw: 0,
    earAlert: 0,
    tailLift: 0,
    tailWag: 0,
    legUpper: [0, 0, 0, 0],
    legLower: [0, 0, 0, 0],
    frontSplay: 0,
    hindSplay: 0,
    legFold: 0,
    drinkRipple: 0,
    grazeAmt: 0,
    grazePull: 0,
  };
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp(x: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, x));
}

function smoothstep01(t: number): number {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

function smoothstepRange(e0: number, e1: number, x: number): number {
  return smoothstep01((x - e0) / (e1 - e0));
}

function rotX3(p: [number, number, number], a: number): [number, number, number] {
  const c = Math.cos(a), s = Math.sin(a);
  return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c];
}
function rotY3(p: [number, number, number], a: number): [number, number, number] {
  const c = Math.cos(a), s = Math.sin(a);
  return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
}
function rotZ3(p: [number, number, number], a: number): [number, number, number] {
  const c = Math.cos(a), s = Math.sin(a);
  return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]];
}

/**
 * Computes exact world-space muzzle XZ after cervical arc transport (used to anchor Drinking water ripples).
 */
function solveMuzzleWorld(pose: DeerPose, lm: DeerRigLandmarks): [number, number, number] {
  const P0 = lm.neckPivot;
  const P1 = lm.headPivot;
  const sc = lm.sc;
  // Rest muzzle tip relative to headPivot
  let p: [number, number, number] = [P1[0], P1[1] - 0.10 * sc, P1[2] + 0.27 * sc];
  let hp = rotY3(rotX3([p[0] - P1[0], p[1] - P1[1], p[2] - P1[2]], pose.headPitch), pose.headYaw);
  p = [hp[0] + P1[0], hp[1] + P1[1], hp[2] + P1[2]];

  const vx = P1[0] - P0[0], vy = P1[1] - P0[1], vz = P1[2] - P0[2];
  const L = Math.max(Math.hypot(vx, vy, vz), 0.1);
  const Ux = vx / L, Uy = vy / L, Uz = vz / L;
  const Vy = -Uz, Vz = Uy;

  const u0 = -0.16, u1 = 0.48;
  const Lb = (u1 - u0) * L;
  const Pstart: [number, number, number] = [P0[0] + u0 * L * Ux, P0[1] + u0 * L * Uy, P0[2] + u0 * L * Uz];
  const dx = p[0] - P0[0], dy = p[1] - P0[1], dz = p[2] - P0[2];
  const u = (dx * Ux + dy * Uy + dz * Uz) / L;
  const r: [number, number, number] = [dx - u * L * Ux, dy - u * L * Uy, dz - u * L * Uz];

  const theta = pose.neckPitch;
  let endU = Lb * (1.0 + pose.neckStretch * 0.65);
  let endV = 0.0;
  if (Math.abs(theta) > 1e-4) {
    const R = (Lb * (1.0 + pose.neckStretch * 0.65)) / theta;
    endU = R * Math.sin(theta);
    endV = R * (1.0 - Math.cos(theta));
  }
  const Urot = rotX3([Ux, Uy, Uz], theta);
  const neckRem = Math.min(u - u1, 1.0 - u1) * L * (1.0 + pose.neckStretch);
  const headRem = Math.max(0.0, u - 1.0) * L;
  const rem = neckRem + headRem;
  const rr = rotX3(r, theta);
  let out: [number, number, number] = [
    Pstart[0] + endU * Ux + rem * Urot[0] + rr[0],
    Pstart[1] + endU * Uy + endV * Vy + rem * Urot[1] + rr[1],
    Pstart[2] + endU * Uz + endV * Vz + rem * Urot[2] + rr[2],
  ];
  let rel = rotZ3(rotY3([out[0] - Pstart[0], out[1] - Pstart[1], out[2] - Pstart[2]], pose.neckYaw), pose.neckRoll);
  out = [rel[0] + Pstart[0], rel[1] + Pstart[1], rel[2] + Pstart[2]];

  let bp = rotY3(rotZ3(rotX3([out[0], out[1] - lm.bodyCenterY, out[2]], pose.bodyPitch), pose.bodyRoll), pose.bodyYaw);
  return [
    bp[0] + pose.bodyOffset[0],
    Math.max(0.02, bp[1] + lm.bodyCenterY + pose.bodyOffset[1]),
    bp[2] + pose.bodyOffset[2],
  ];
}

/**
 * Exact mirror of RED_DEER_VS 2-bone leg + Z-splay + body-COM transform for the 4 hooves.
 * Zero vertical floor-squashing: keeps all resting legs 100% round and 3D!
 */
export function solveGroundedPose(
  rawPose: DeerPose,
  lm: DeerRigLandmarks
): GroundedPoseResult {
  const pose: DeerPose = {
    ...rawPose,
    bodyOffset: [rawPose.bodyOffset[0], rawPose.bodyOffset[1], rawPose.bodyOffset[2]],
    legUpper: [...rawPose.legUpper] as [number, number, number, number],
    legLower: [...rawPose.legLower] as [number, number, number, number],
  };
  const sc = lm.sc;
  const preHooves: [number, number, number][] = [];

  for (let i = 0; i < 4; i++) {
    const isFront = i < 2;
    const h = lm.hoofRestPos[i];
    const kneeY = isFront ? lm.legKneeY[0] : lm.legKneeY[1];
    const kneeZ = isFront ? lm.legKneeZ[0] : lm.legKneeZ[1];
    const hipZ = isFront ? lm.legPivotYZ[0] : lm.legPivotYZ[1];

    // Step A: lower leg bend around carpal knee / hind hock
    let kp = rotX3([0, h[1] - kneeY, h[2] - kneeZ], pose.legLower[i]);
    let p: [number, number, number] = [h[0], kp[1] + kneeY, kp[2] + kneeZ];

    // Step B: upper leg swing around shoulder / hip
    let lp = rotX3([0, p[1] - lm.legPivotY, p[2] - hipZ], pose.legUpper[i]);
    p = [p[0], lp[1] + lm.legPivotY, lp[2] + hipZ];

    // Step C: outward Z-splay around shoulder/hip socket (Drinking bank stance & Resting clearance)
    const splay = isFront ? pose.frontSplay : pose.hindSplay;
    if (Math.abs(splay) > 0.0001) {
      const side = p[0] >= 0 ? 1 : -1;
      const sx = side * 0.13 * sc;
      const sp = rotZ3([p[0] - sx, p[1] - lm.legPivotY, 0], side * splay);
      p[0] = sp[0] + sx;
      p[1] = sp[1] + lm.legPivotY;
    }

    // Step D: pure rigid-volume Resting tuck offset (NO vertical compression!)
    if (pose.legFold > 0.001) {
      if (isFront) {
        p[0] *= lerp(1.0, 0.88, pose.legFold);
        p[1] += pose.legFold * 0.14 * sc;
        p[2] -= pose.legFold * 0.16 * sc;
      } else {
        p[0] *= lerp(1.0, 0.86, pose.legFold);
        p[1] += pose.legFold * 0.24 * sc;
      }
    }

    // Step E: whole-body COM rotation
    let bp: [number, number, number] = [p[0], p[1] - lm.bodyCenterY, p[2]];
    bp = rotY3(rotZ3(rotX3(bp, pose.bodyPitch), pose.bodyRoll), pose.bodyYaw);
    preHooves.push([bp[0], bp[1] + lm.bodyCenterY, bp[2]]);
  }

  // Also compute FK world positions of both front carpal knees (touching ground while Drinking!)
  const preKnees: [number, number, number][] = [];
  const kneeRad = 0.032 * sc;
  for (let i = 0; i < 2; i++) {
    const k = lm.kneeRestPos[i];
    const hipZ = lm.legPivotYZ[0];
    let lp = rotX3([0, k[1] - lm.legPivotY, k[2] - hipZ], pose.legUpper[i]);
    let p: [number, number, number] = [k[0], lp[1] + lm.legPivotY, lp[2] + hipZ];
    if (Math.abs(pose.frontSplay) > 0.0001) {
      const side = p[0] >= 0 ? 1 : -1;
      const sx = side * 0.13 * sc;
      const sp = rotZ3([p[0] - sx, p[1] - lm.legPivotY, 0], side * pose.frontSplay);
      p[0] = sp[0] + sx;
      p[1] = sp[1] + lm.legPivotY;
    }
    let bp: [number, number, number] = [p[0], p[1] - lm.bodyCenterY, p[2]];
    bp = rotY3(rotZ3(rotX3(bp, pose.bodyPitch), pose.bodyRoll), pose.bodyYaw);
    preKnees.push([bp[0], bp[1] + lm.bodyCenterY, bp[2]]);
  }

  const minHoofY = Math.min(preHooves[0][1], preHooves[1][1], preHooves[2][1], preHooves[3][1]);
  const minKneeBotY = Math.min(preKnees[0][1] - kneeRad, preKnees[1][1] - kneeRad);
  const minContactY = Math.min(minHoofY, minKneeBotY);
  const groundedY = -minContactY + pose.flightLift;
  pose.bodyOffset[1] = lerp(groundedY, rawPose.bodyOffset[1], pose.legFold);

  const hoofWorld = preHooves.map((p): [number, number, number] => [
    p[0] + pose.bodyOffset[0],
    p[1] + pose.bodyOffset[1],
    p[2] + pose.bodyOffset[2],
  ]) as GroundedPoseResult['hoofWorld'];

  // When kneeling on front knees (Drinking), anchor the 2 front contact shadows directly beneath the kneeling knees!
  const kneeContactBlend = clamp(pose.drinkRipple * 1.4, 0.0, 1.0);
  if (kneeContactBlend > 0.01) {
    for (let i = 0; i < 2; i++) {
      const kx = preKnees[i][0] + pose.bodyOffset[0];
      const ky = Math.max(0.0, preKnees[i][1] - kneeRad + pose.bodyOffset[1]);
      const kz = preKnees[i][2] + pose.bodyOffset[2];
      hoofWorld[i] = [
        lerp(hoofWorld[i][0], kx, kneeContactBlend),
        lerp(hoofWorld[i][1], ky, kneeContactBlend),
        lerp(hoofWorld[i][2], kz, kneeContactBlend),
      ];
    }
  }

  const hoofAlpha = hoofWorld.map((h) => {
    const hNorm = Math.max(0, h[1]) / Math.max(sc, 0.25);
    return Math.exp(-hNorm * 6.2);
  }) as [number, number, number, number];

  const muzzleWorld = solveMuzzleWorld(pose, lm);
  const muzzleWorldXZ: [number, number] = [muzzleWorld[0], muzzleWorld[2]];
  return { pose, hoofWorld, hoofAlpha, muzzleWorld, muzzleWorldXZ };
}

export function blendDeerPose(
  a: DeerPose,
  b: DeerPose,
  t: number,
  enteringRest = false,
  leavingRest = false
): DeerPose {
  const tLeg = enteringRest ? smoothstepRange(0.0, 0.84, t) : (leavingRest ? smoothstepRange(0.10, 1.0, t) : t);
  const tBody = enteringRest ? smoothstepRange(0.14, 1.0, t) : (leavingRest ? smoothstepRange(0.0, 0.88, t) : t);

  return {
    bodyOffset: [
      lerp(a.bodyOffset[0], b.bodyOffset[0], tBody),
      lerp(a.bodyOffset[1], b.bodyOffset[1], tBody),
      lerp(a.bodyOffset[2], b.bodyOffset[2], tBody),
    ],
    flightLift: lerp(a.flightLift, b.flightLift, t),
    bodyYaw: lerp(a.bodyYaw, b.bodyYaw, t),
    bodyPitch: lerp(a.bodyPitch, b.bodyPitch, tBody),
    bodyRoll: lerp(a.bodyRoll, b.bodyRoll, tBody),
    spineFlex: lerp(a.spineFlex, b.spineFlex, t),
    breath: lerp(a.breath, b.breath, t),
    neckPitch: lerp(a.neckPitch, b.neckPitch, t),
    neckYaw: lerp(a.neckYaw, b.neckYaw, t),
    neckRoll: lerp(a.neckRoll, b.neckRoll, t),
    neckStretch: lerp(a.neckStretch, b.neckStretch, t),
    headPitch: lerp(a.headPitch, b.headPitch, t),
    headYaw: lerp(a.headYaw, b.headYaw, t),
    earAlert: lerp(a.earAlert, b.earAlert, t),
    tailLift: lerp(a.tailLift, b.tailLift, t),
    tailWag: lerp(a.tailWag, b.tailWag, t),
    legUpper: [
      lerp(a.legUpper[0], b.legUpper[0], tLeg),
      lerp(a.legUpper[1], b.legUpper[1], tLeg),
      lerp(a.legUpper[2], b.legUpper[2], tLeg),
      lerp(a.legUpper[3], b.legUpper[3], tLeg),
    ],
    legLower: [
      lerp(a.legLower[0], b.legLower[0], tLeg),
      lerp(a.legLower[1], b.legLower[1], tLeg),
      lerp(a.legLower[2], b.legLower[2], tLeg),
      lerp(a.legLower[3], b.legLower[3], tLeg),
    ],
    frontSplay: lerp(a.frontSplay, b.frontSplay, tLeg),
    hindSplay: lerp(a.hindSplay, b.hindSplay, tLeg),
    legFold: lerp(a.legFold, b.legFold, tBody),
    drinkRipple: lerp(a.drinkRipple, b.drinkRipple, smoothstepRange(0.35, 0.95, t)),
    grazeAmt: lerp(a.grazeAmt, b.grazeAmt, smoothstepRange(0.25, 0.90, t)),
    grazePull: lerp(a.grazePull, b.grazePull, t),
  };
}

/**
 * Evaluates a single behavioral state's biomechanically calibrated pose at local time `t` (sec).
 */
export function evaluateDeerStatePose(
  state: DeerAnimState,
  t: number,
  sc = 1.0,
  isStag = true
): DeerPose {
  const p = createNeutralPose();
  const invSqrtSc = 1.0 / Math.sqrt(Math.max(0.55, sc));
  const tau = Math.PI * 2;

  switch (state) {
    case 'idle': {
      p.breath = 0.011 * Math.sin(t * 1.85);
      p.bodyRoll = 0.010 * Math.sin(t * 0.45);
      p.neckPitch = 0.02 + 0.024 * Math.sin(t * 0.62);
      p.neckYaw = 0.075 * Math.sin(t * 0.36);
      p.headYaw = (isStag ? 0.14 : 0.04) + 0.14 * Math.sin(t * 0.52 + 0.4) + 0.04 * Math.sin(t * 1.18);
      p.headPitch = 0.012 + 0.028 * Math.sin(t * 0.78);
      p.earAlert = 0.18 * Math.sin(t * 1.35);
      const flick = Math.pow(Math.max(0, Math.sin(t * 0.72)), 20);
      p.tailLift = 0.02 + 0.09 * flick;
      p.tailWag = 0.22 * flick * Math.sin(t * 20.0);
      break;
    }

    case 'grazing': {
      // Straight-diagonal natural grazing neck (ZERO V-notch!) with rhythmic Bite -> Pull/Tug -> Chew cycle
      // synchronized 1:1 with the animated 3D emerald meadow grass-pulling shader around the mouth!
      const cyc = ((t * 0.56) % 1.0 + 1.0) % 1.0;
      // 0.00..0.34: dip into grass tuft to clamp blades; 0.34..0.60: upward pull/tug; 0.60..1.00: chew
      const dipEnv  = smoothstepRange(0.02, 0.18, cyc) * (1.0 - smoothstepRange(0.28, 0.42, cyc));
      const pullEnv = smoothstepRange(0.32, 0.46, cyc) * (1.0 - smoothstepRange(0.56, 0.72, cyc));
      const chewEnv = smoothstepRange(0.54, 0.66, cyc) * (1.0 - smoothstepRange(0.92, 1.00, cyc));
      const chewBob = Math.sin(t * 8.4) * 0.016 * chewEnv;
      const biteMotion = dipEnv * 0.052 - pullEnv * 0.068 + chewBob;

      const sweep = Math.sin(t * 0.44);
      const shift = Math.sin(t * 0.32);
      p.breath = 0.010 * Math.sin(t * 1.9);
      p.bodyPitch = 0.038;
      p.bodyRoll = 0.010 * sweep;
      p.neckPitch = (isStag ? 1.98 : 1.92) + biteMotion;
      p.neckStretch = 0.30 + dipEnv * 0.03 - pullEnv * 0.02;
      p.neckYaw = 0.12 * sweep;
      p.neckRoll = 0.022 * sweep + pullEnv * 0.028 * Math.sin(t * 3.1);
      p.headPitch = (isStag ? -0.14 : -0.08) - pullEnv * 0.055 + chewBob * 0.65;
      p.headYaw = 0.06 * Math.sin(t * 1.25) + Math.sin(t * 7.6) * 0.022 * chewEnv;
      p.earAlert = -0.15 + 0.08 * Math.sin(t * 1.1);
      p.tailLift = 0.03;
      p.tailWag = 0.08 * Math.sin(t * 2.4);
      // Stable staggered grazing stance with all 4 hooves planted firmly on y = 0.000 m
      p.legUpper = [-0.24 - 0.02 * shift, 0.14 + 0.02 * shift, 0.02, -0.06];
      p.legLower = [0.05, 0.05, -0.03, -0.03];
      p.frontSplay = 0.18;
      p.hindSplay = 0.03;
      p.grazeAmt = 1.0;
      p.grazePull = clamp(pullEnv * 1.0 + chewEnv * 0.28, 0.0, 1.0);
      break;
    }

    case 'drinking': {
      // Authentic Kneeling Bank Drinking: BOTH front carpal knees rest directly ON THE GROUND (y = 0.000 m)
      // with front cannons folded backward along the bank, BOTH hind legs stand firmly planted on the bank,
      // and the smooth straight neck extends down to kiss & sip the water surface (ZERO V-notch!)
      const isFawn = !isStag && sc < 0.72;
      const sipCycle = Math.sin(t * 1.15);
      const sipDip = Math.max(0, sipCycle) * 0.042;
      const lapPulse = Math.sin(t * 6.2) * 0.012 * Math.max(0, sipCycle);
      const vigilantEar = Math.sin(t * 2.1);
      p.breath = 0.012 * Math.sin(t * 2.2) + 0.005 * Math.sin(t * 4.5);
      p.bodyPitch = isStag ? 0.48 : (isFawn ? 0.56 : 0.52);
      p.bodyRoll = 0.008 * Math.sin(t * 0.55);
      p.neckPitch = (isStag ? 1.06 : 1.02) + sipDip + lapPulse;
      p.neckStretch = 0.16;
      p.neckYaw = 0.035 * Math.sin(t * 0.45);
      p.headPitch = (isStag ? -0.08 : -0.04) - sipDip * 0.25;
      p.headYaw = 0.035 * Math.sin(t * 0.72);
      p.earAlert = 0.35 + 0.30 * vigilantEar;
      p.tailLift = 0.04;
      p.tailWag = 0.04 * Math.sin(t * 1.8);
      // Front legs kneel straight down onto BOTH front knees on ground; hind legs stand vertical on bank!
      p.legUpper = isStag
        ? [-0.52, -0.49, -0.44, -0.42]
        : (isFawn ? [-0.62, -0.59, -0.52, -0.50] : [-0.58, -0.55, -0.48, -0.46]);
      p.legLower = isStag
        ? [1.74, 1.72, -0.04, -0.04]
        : [1.80, 1.78, -0.04, -0.04];
      p.frontSplay = 0.09;
      p.hindSplay = 0.04;
      p.drinkRipple = 0.72 + 0.28 * Math.max(0, sipCycle);
      break;
    }

    case 'alert': {
      const lookSnap = Math.tanh(Math.sin(t * 0.68) * 2.8);
      p.breath = 0.016 * Math.sin(t * 4.0);
      p.bodyPitch = -0.028;
      p.neckPitch = -0.14 + 0.012 * Math.sin(t * 2.1);
      p.neckYaw = 0.09 * lookSnap;
      p.headYaw = (isStag ? 0.20 : 0.10) + 0.22 * lookSnap;
      p.headPitch = 0.05 + 0.015 * Math.sin(t * 1.7);
      p.earAlert = 0.92;
      p.tailLift = 0.18 + 0.03 * Math.sin(t * 3.8);
      p.tailWag = 0.04 * Math.sin(t * 5.5);
      p.legUpper = [-0.03, 0.03, 0.03, -0.03];
      p.legLower = [0.02, 0.02, -0.02, -0.02];
      break;
    }

    case 'walking': {
      const freq = 0.92 * invSqrtSc;
      const phases = [0.25, 0.75, 0.0, 0.5]; // [FL, FR, BL, BR]
      const stride = t * freq * tau;

      for (let i = 0; i < 4; i++) {
        const c = (t * freq + phases[i]) * tau;
        const isFront = i < 2;
        const s = Math.sin(c);
        const swingForward = Math.max(0, Math.cos(c));
        const liftEnv = swingForward * swingForward * (3 - 2 * swingForward);

        if (isFront) {
          p.legUpper[i] = -s * 0.26;
          p.legLower[i] = 0.34 * liftEnv;
        } else {
          p.legUpper[i] = -s * 0.25;
          const pushExt = Math.max(0, -s);
          p.legLower[i] = -0.24 * liftEnv + 0.08 * pushExt;
        }
      }

      p.breath = 0.012 * Math.sin(t * 2.5);
      p.bodyPitch = 0.016 * Math.sin(stride * 2.0);
      p.bodyRoll = 0.022 * Math.sin(stride);
      p.neckPitch = 0.07 + 0.048 * Math.sin(stride * 2.0 - 0.5);
      p.neckYaw = 0.055 * Math.sin(stride);
      p.headPitch = -0.04 * Math.sin(stride * 2.0 - 0.5);
      p.headYaw = 0.05 * Math.sin(t * 0.72);
      p.earAlert = 0.30 + 0.10 * Math.sin(stride);
      p.tailLift = 0.07 + 0.03 * Math.sin(stride * 2.0);
      p.tailWag = 0.09 * Math.sin(stride);
      break;
    }

    case 'running': {
      const freq = 1.78 * invSqrtSc;
      const phases = [0.42, 0.56, 0.0, 0.14];
      const g = t * freq * tau;

      for (let i = 0; i < 4; i++) {
        const c = (t * freq + phases[i]) * tau;
        const isFront = i < 2;
        const s = Math.sin(c);
        const fwdVel = Math.max(0, Math.cos(c));

        if (isFront) {
          p.legUpper[i] = -s * 0.44;
          const tuck = Math.max(0, Math.cos(c + 0.35));
          p.legLower[i] = 0.06 + 0.62 * tuck * tuck;
        } else {
          p.legUpper[i] = -s * 0.45;
          const forwardGather = Math.max(0, s * 0.55 + fwdVel * 0.75);
          const rearDrive = Math.max(0, -s);
          p.legLower[i] = -0.34 * Math.min(1.0, forwardGather * forwardGather) + 0.12 * rearDrive;
        }
      }

      const susp = Math.pow(Math.max(0, Math.sin(g - 0.55)), 2.2);
      p.flightLift = 0.068 * sc * susp;
      p.bodyOffset = [0, 0, 0.025 * sc * Math.cos(g)];
      p.breath = 0.018 * Math.sin(g);
      p.bodyPitch = -0.075 * Math.cos(g);
      p.bodyRoll = 0.018 * Math.sin(g);
      p.spineFlex = 0.48 * Math.sin(g);
      p.neckPitch = 0.15 + 0.07 * Math.sin(g - 0.55);
      p.headPitch = -0.14 - 0.04 * Math.sin(g - 0.55);
      p.earAlert = -0.32;
      p.tailLift = 0.20 + 0.04 * Math.sin(g);
      p.tailWag = 0.05 * Math.sin(g * 1.5);
      break;
    }

    case 'fleeing': {
      const freq = 2.28 * invSqrtSc;
      const phases = [0.46, 0.54, 0.0, 0.08];
      const g = t * freq * tau;

      for (let i = 0; i < 4; i++) {
        const c = (t * freq + phases[i]) * tau;
        const isFront = i < 2;
        const s = Math.sin(c);
        const fwdVel = Math.max(0, Math.cos(c));

        if (isFront) {
          p.legUpper[i] = -s * 0.56;
          const tuck = Math.max(0, Math.cos(c + 0.42));
          p.legLower[i] = 0.08 + 0.78 * tuck * tuck;
        } else {
          p.legUpper[i] = -s * 0.58;
          const forwardGather = Math.max(0, s * 0.62 + fwdVel * 0.68);
          const rearDrive = Math.max(0, -s);
          p.legLower[i] = -0.40 * Math.min(1.0, forwardGather * forwardGather) + 0.15 * rearDrive;
        }
      }

      const flight = Math.pow(Math.max(0, Math.sin(g - 0.50)), 2.0);
      const boundPulse = 0.045 * Math.pow(Math.max(0, Math.sin(t * 1.25)), 4);
      p.flightLift = (0.125 * flight + boundPulse) * sc;
      p.bodyOffset = [0, 0, 0.042 * sc * Math.cos(g)];
      p.breath = 0.022 * Math.sin(g);
      p.bodyPitch = -0.115 * Math.cos(g) - 0.02;
      p.bodyRoll = 0.024 * Math.sin(g);
      p.spineFlex = 0.78 * Math.sin(g);
      p.neckPitch = 0.22 + 0.07 * Math.sin(g - 0.55);
      p.headPitch = -0.24 - 0.05 * Math.sin(g - 0.55);
      p.earAlert = -0.85;
      p.tailLift = 0.28 + 0.05 * Math.sin(g);
      p.tailWag = 0.06 * Math.sin(g * 2.0);
      break;
    }

    case 'resting': {
      // 100% ROUND, UNCOMPRESSED 3D RESTING LEGS (Zero floor-squashing clamp!):
      // Sternum settles cleanly onto folded 3D legs (y >= 0.005 m across Stag, Hind & Fawn!)
      const dropMul = isStag ? -0.615 : -0.592;
      p.breath = 0.014 * Math.sin(t * 1.25);
      p.bodyOffset = [0, dropMul * sc + 0.004 * sc * Math.sin(t * 1.25), 0];
      p.bodyPitch = -0.015;
      p.bodyRoll = 0.032 + 0.007 * Math.sin(t * 0.52);
      p.neckPitch = 0.05 + 0.022 * Math.sin(t * 0.58);
      p.neckYaw = 0.13 * Math.sin(t * 0.26);
      p.headYaw = (isStag ? 0.15 : 0.08) + 0.13 * Math.sin(t * 0.34 + 0.8);
      p.headPitch = -0.02 + 0.020 * Math.sin(t * 0.65);
      p.earAlert = 0.12 * Math.sin(t * 1.05);
      p.tailLift = -0.02;
      p.tailWag = 0.02 * Math.sin(t * 0.85);
      // Forelegs: upper folded comfortably down-forward (-1.06/-0.98), knee folded cleanly back (+2.66/+2.58)
      // Hindlegs: thigh tucked forward beside flank (-1.30/-1.22), cannon folded neatly back (+2.80/+2.72 -> horizontal!)
      p.legUpper = [-1.06, -0.98, -1.30, -1.22];
      p.legLower = [2.66, 2.58, 2.80, 2.72];
      p.frontSplay = 0.05;
      p.hindSplay = 0.09;
      p.legFold = 1.0;
      break;
    }
  }

  return p;
}

export class RedDeerFSM {
  public current: DeerAnimState = 'idle';
  public previous: DeerAnimState = 'idle';
  public autoMode = true;
  public stillFreeze = false;
  public lastTransitionLabel = 'Spawn → Idle';

  private stateTime = 0;
  private prevStateTime = 0;
  private blendElapsed = 1;
  private blendDuration = 0.001;
  private autoTimer = 3.6;
  private rngState = 20261219;

  private nextRand(): number {
    this.rngState = (this.rngState * 1664525 + 1013904223) >>> 0;
    return this.rngState / 4294967296;
  }

  public getAvailableTransitions(): DeerTransitionEdge[] {
    return DEER_FSM_GRAPH[this.current];
  }

  public trigger(triggerName: DeerTrigger): boolean {
    const edge = DEER_FSM_GRAPH[this.current].find((e) => e.trigger === triggerName);
    if (!edge) return false;
    this.stillFreeze = false;
    this.transitionTo(edge.to, edge.blendSec, `${edge.label} → ${DEER_STATE_LABELS[edge.to]}`);
    return true;
  }

  public setStateDirect(target: DeerAnimState, blendSec?: number): void {
    this.stillFreeze = false;
    if (target === this.current) return;
    const edge = DEER_FSM_GRAPH[this.current].find((e) => e.to === target);
    const dur = blendSec ?? (edge ? edge.blendSec : (target === 'resting' || this.current === 'resting' ? 1.05 : 0.55));
    const label = edge ? `${edge.label} → ${DEER_STATE_LABELS[target]}` : `Manual → ${DEER_STATE_LABELS[target]}`;
    this.transitionTo(target, dur, label);
  }

  public resetToIdle(): void {
    this.current = 'idle';
    this.previous = 'idle';
    this.stateTime = 0;
    this.prevStateTime = 0;
    this.blendElapsed = 1;
    this.blendDuration = 0.001;
    this.autoTimer = 3.6;
    this.lastTransitionLabel = 'Spawn → Idle';
  }

  private transitionTo(next: DeerAnimState, blendSec: number, label: string): void {
    this.previous = this.current;
    this.prevStateTime = this.stateTime;
    this.current = next;
    this.stateTime = 0;
    this.blendDuration = Math.max(0.06, blendSec);
    this.blendElapsed = 0;
    this.lastTransitionLabel = label;

    const [minD, maxD] = AUTO_DWELL_SEC[next];
    this.autoTimer = minD + this.nextRand() * (maxD - minD);
  }

  public update(dt: number, sc = 1.0, isStag = true): { pose: DeerPose; transitioned: boolean } {
    if (this.stillFreeze) {
      return { pose: createNeutralPose(), transitioned: false };
    }

    const clampedDt = Math.max(0, Math.min(dt, 0.05));
    this.stateTime += clampedDt;
    this.prevStateTime += clampedDt;
    this.blendElapsed = Math.min(this.blendDuration, this.blendElapsed + clampedDt);

    let transitioned = false;
    if (this.autoMode && this.stateTime >= this.autoTimer) {
      const edges = DEER_FSM_GRAPH[this.current];
      const totalW = edges.reduce((s, e) => s + e.autoWeight, 0);
      let pick = this.nextRand() * totalW;
      let chosen = edges[0];
      for (const e of edges) {
        pick -= e.autoWeight;
        if (pick <= 0) {
          chosen = e;
          break;
        }
      }
      this.transitionTo(chosen.to, chosen.blendSec, `${chosen.label} → ${DEER_STATE_LABELS[chosen.to]}`);
      transitioned = true;
    }

    const currPose = evaluateDeerStatePose(this.current, this.stateTime, sc, isStag);
    if (this.blendElapsed >= this.blendDuration) {
      return { pose: currPose, transitioned };
    }

    const prevPose = evaluateDeerStatePose(this.previous, this.prevStateTime, sc, isStag);
    const alpha = smoothstep01(this.blendElapsed / this.blendDuration);
    const enteringRest = this.current === 'resting' && this.previous !== 'resting';
    const leavingRest = this.previous === 'resting' && this.current !== 'resting';
    return { pose: blendDeerPose(prevPose, currPose, alpha, enteringRest, leavingRest), transitioned };
  }
}
