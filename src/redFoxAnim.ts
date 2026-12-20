// PIXELASCIILL Asset Workshop — Red Fox (Vulpes vulpes) v2 Ultra-Hyper-Realistic Animation Engine
// Calibrated directly to reference photos 11218.jpg (Trotting), 11219.jpg (Listening),
// 11220.jpg (High-Arc Mousing Pounce), and 11221.jpg (Curled Tail-Wrapped Resting Ball).

export type FoxAnimState =
  | 'idle'
  | 'trotting'
  | 'listening'
  | 'stalking'
  | 'pouncing'
  | 'running'
  | 'resting';

export type FoxTrigger =
  | 'starts_trotting'
  | 'hears_rustle'
  | 'spots_vole'
  | 'leaps_pounce'
  | 'misses_sprints'
  | 'settles_watch'
  | 'curls_to_rest'
  | 'wakes_up'
  | 'continues_patrol';

export interface FoxTransitionEdge {
  trigger: FoxTrigger;
  label: string;
  to: FoxAnimState;
  blendSec: number;
  autoWeight: number;
}

export const FOX_STATE_LIST: readonly FoxAnimState[] = [
  'idle',
  'trotting',
  'listening',
  'stalking',
  'pouncing',
  'running',
  'resting',
] as const;

export const FOX_STATE_LABELS: Record<FoxAnimState, string> = {
  idle: 'Idle',
  trotting: 'Trotting',
  listening: 'Listening',
  stalking: 'Stalking',
  pouncing: 'Mousing Pounce',
  running: 'Running',
  resting: 'Resting Ball',
};

export const FOX_FSM_GRAPH: Record<FoxAnimState, FoxTransitionEdge[]> = {
  idle: [
    { trigger: 'starts_trotting', label: 'Patrols edge', to: 'trotting', blendSec: 0.44, autoWeight: 0.36 },
    { trigger: 'hears_rustle', label: 'Hears rustle', to: 'listening', blendSec: 0.28, autoWeight: 0.38 },
    { trigger: 'curls_to_rest', label: 'Curls in moss', to: 'resting', blendSec: 1.25, autoWeight: 0.26 },
  ],
  trotting: [
    { trigger: 'hears_rustle', label: 'Stops & listens', to: 'listening', blendSec: 0.30, autoWeight: 0.48 },
    { trigger: 'settles_watch', label: 'Pauses watch', to: 'idle', blendSec: 0.46, autoWeight: 0.30 },
    { trigger: 'misses_sprints', label: 'Breaks into run', to: 'running', blendSec: 0.28, autoWeight: 0.22 },
  ],
  listening: [
    { trigger: 'spots_vole', label: 'Stalks tall grass', to: 'stalking', blendSec: 0.48, autoWeight: 0.38 },
    { trigger: 'leaps_pounce', label: 'Mousing pounce', to: 'pouncing', blendSec: 0.24, autoWeight: 0.42 },
    { trigger: 'settles_watch', label: 'Relaxes', to: 'idle', blendSec: 0.50, autoWeight: 0.20 },
  ],
  stalking: [
    { trigger: 'leaps_pounce', label: 'High-arc pounce', to: 'pouncing', blendSec: 0.20, autoWeight: 0.78 },
    { trigger: 'hears_rustle', label: 'Re-listens', to: 'listening', blendSec: 0.32, autoWeight: 0.22 },
  ],
  pouncing: [
    { trigger: 'settles_watch', label: 'Recovers', to: 'idle', blendSec: 0.54, autoWeight: 0.45 },
    { trigger: 'hears_rustle', label: 'Listens again', to: 'listening', blendSec: 0.38, autoWeight: 0.35 },
    { trigger: 'starts_trotting', label: 'Trots away', to: 'trotting', blendSec: 0.42, autoWeight: 0.20 },
  ],
  running: [
    { trigger: 'continues_patrol', label: 'Slows to trot', to: 'trotting', blendSec: 0.42, autoWeight: 0.65 },
    { trigger: 'settles_watch', label: 'Halts watch', to: 'idle', blendSec: 0.48, autoWeight: 0.35 },
  ],
  resting: [
    { trigger: 'wakes_up', label: 'Uncurls & wakes', to: 'idle', blendSec: 1.20, autoWeight: 1.0 },
  ],
};

const AUTO_DWELL_SEC: Record<FoxAnimState, [number, number]> = {
  idle: [3.2, 4.8],
  trotting: [4.4, 6.2],
  listening: [3.8, 5.4],
  stalking: [3.0, 4.4],
  pouncing: [4.6, 6.4],
  running: [2.8, 4.0],
  resting: [5.5, 8.2],
};

export interface FoxPose {
  bodyOffset: [number, number, number];
  flightLift: number;
  bodyYaw: number;
  bodyPitch: number;
  bodyRoll: number;
  spineFlex: number;      // + = strong convex rainbow arch (Photo 6 mousing pounce!)
  breath: number;
  curlAmt: number;        // 0 = straight spine, 1 = tight 180-deg sleeping ball (Photo 7!)
  eyeClose: number;       // 0 = open amber slit eyes, 1 = peacefully closed smiling sleep lids
  neckPitch: number;
  neckYaw: number;
  neckRoll: number;
  neckStretch: number;
  headPitch: number;
  headYaw: number;
  headRoll: number;       // Signature curious vulpine head-tilt (Photo 5!)
  earAlert: number;
  earSwivel: number;
  tailPitch: number;      // + = lifted up, - = draped down
  tailYaw: number;
  tailWag: number;
  tailCurl: number;       // 0 = free brush, 1 = snugly wrapped right under chin & nose (Photo 7!)
  legUpper: [number, number, number, number]; // [FL, FR, BL, BR]
  legLower: [number, number, number, number]; // [FL, FR, BL, BR]
  frontSplay: number;
  hindSplay: number;
  legFold: number;
  pounceGrassAmt: number;
  pounceBurst: number;
  pounceTargetZ: number;
  bedMossAmt: number;
}

export interface FoxRigLandmarks {
  sc: number;
  bodyCenterY: number;
  neckPivot: [number, number, number];
  headPivot: [number, number, number];
  legPivotY: number;
  legPivotYZ: [number, number];
  legKneeY: [number, number];
  legKneeZ: [number, number];
  tailPivot: [number, number, number];
  pawRestPos: [
    [number, number, number],
    [number, number, number],
    [number, number, number],
    [number, number, number],
  ];
}

export interface GroundedFoxPoseResult {
  pose: FoxPose;
  pawWorld: [
    [number, number, number],
    [number, number, number],
    [number, number, number],
    [number, number, number],
  ];
  pawAlpha: [number, number, number, number];
}

export function createNeutralFoxPose(): FoxPose {
  return {
    bodyOffset: [0, 0, 0],
    flightLift: 0,
    bodyYaw: 0,
    bodyPitch: 0,
    bodyRoll: 0,
    spineFlex: 0,
    breath: 0,
    curlAmt: 0,
    eyeClose: 0,
    neckPitch: 0,
    neckYaw: 0,
    neckRoll: 0,
    neckStretch: 0,
    headPitch: 0,
    headYaw: 0,
    headRoll: 0,
    earAlert: 0,
    earSwivel: 0,
    tailPitch: 0,
    tailYaw: 0,
    tailWag: 0,
    tailCurl: 0,
    legUpper: [0, 0, 0, 0],
    legLower: [0, 0, 0, 0],
    frontSplay: 0,
    hindSplay: 0,
    legFold: 0,
    pounceGrassAmt: 0,
    pounceBurst: 0,
    pounceTargetZ: 0.44,
    bedMossAmt: 0,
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

export function solveFoxGroundedPose(
  rawPose: FoxPose,
  lm: FoxRigLandmarks
): GroundedFoxPoseResult {
  const pose: FoxPose = {
    ...rawPose,
    bodyOffset: [rawPose.bodyOffset[0], rawPose.bodyOffset[1], rawPose.bodyOffset[2]],
    legUpper: [...rawPose.legUpper] as [number, number, number, number],
    legLower: [...rawPose.legLower] as [number, number, number, number],
  };
  const sc = lm.sc;
  const prePaws: [number, number, number][] = [];

  for (let i = 0; i < 4; i++) {
    const isFront = i < 2;
    const h = lm.pawRestPos[i];
    const kneeY = isFront ? lm.legKneeY[0] : lm.legKneeY[1];
    const kneeZ = isFront ? lm.legKneeZ[0] : lm.legKneeZ[1];
    const hipZ = isFront ? lm.legPivotYZ[0] : lm.legPivotYZ[1];

    const kp = rotX3([0, h[1] - kneeY, h[2] - kneeZ], pose.legLower[i]);
    let p: [number, number, number] = [h[0], kp[1] + kneeY, kp[2] + kneeZ];

    const lp = rotX3([0, p[1] - lm.legPivotY, p[2] - hipZ], pose.legUpper[i]);
    p = [p[0], lp[1] + lm.legPivotY, lp[2] + hipZ];

    const splay = isFront ? pose.frontSplay : pose.hindSplay;
    if (Math.abs(splay) > 0.0001) {
      const side = p[0] >= 0 ? 1 : -1;
      const sx = side * 0.046 * sc;
      const sp = rotZ3([p[0] - sx, p[1] - lm.legPivotY, 0], side * splay);
      p[0] = sp[0] + sx;
      p[1] = sp[1] + lm.legPivotY;
    }

    const bp = rotY3(rotZ3(rotX3([p[0], p[1] - lm.bodyCenterY, p[2]], pose.bodyPitch), pose.bodyRoll), pose.bodyYaw);
    prePaws.push([bp[0], bp[1] + lm.bodyCenterY, bp[2]]);
  }

  const minPawY = Math.min(prePaws[0][1], prePaws[1][1], prePaws[2][1], prePaws[3][1]);
  const groundedY = -minPawY + pose.flightLift;
  const restLock = Math.max(pose.legFold, pose.curlAmt);
  pose.bodyOffset[1] = lerp(groundedY, rawPose.bodyOffset[1], restLock);

  const pawWorld = prePaws.map((p): [number, number, number] => [
    p[0] + pose.bodyOffset[0],
    p[1] + pose.bodyOffset[1],
    p[2] + pose.bodyOffset[2],
  ]) as GroundedFoxPoseResult['pawWorld'];

  const pawAlpha = pawWorld.map((h) => {
    const hNorm = Math.max(0, h[1]) / Math.max(sc * 0.45, 0.15);
    return Math.exp(-hNorm * 4.5) * (1.0 - restLock * 0.88);
  }) as [number, number, number, number];

  return { pose, pawWorld, pawAlpha };
}

export function blendFoxPose(
  a: FoxPose,
  b: FoxPose,
  t: number,
  enteringRest = false,
  leavingRest = false
): FoxPose {
  const tLeg = enteringRest ? smoothstepRange(0.0, 0.80, t) : (leavingRest ? smoothstepRange(0.14, 1.0, t) : t);
  const tCurl = enteringRest ? smoothstepRange(0.12, 1.0, t) : (leavingRest ? smoothstepRange(0.0, 0.88, t) : t);

  return {
    bodyOffset: [
      lerp(a.bodyOffset[0], b.bodyOffset[0], tCurl),
      lerp(a.bodyOffset[1], b.bodyOffset[1], tCurl),
      lerp(a.bodyOffset[2], b.bodyOffset[2], tCurl),
    ],
    flightLift: lerp(a.flightLift, b.flightLift, t),
    bodyYaw: lerp(a.bodyYaw, b.bodyYaw, t),
    bodyPitch: lerp(a.bodyPitch, b.bodyPitch, tCurl),
    bodyRoll: lerp(a.bodyRoll, b.bodyRoll, tCurl),
    spineFlex: lerp(a.spineFlex, b.spineFlex, t),
    breath: lerp(a.breath, b.breath, t),
    curlAmt: lerp(a.curlAmt, b.curlAmt, tCurl),
    eyeClose: lerp(a.eyeClose, b.eyeClose, smoothstepRange(0.25, 0.95, t)),
    neckPitch: lerp(a.neckPitch, b.neckPitch, t),
    neckYaw: lerp(a.neckYaw, b.neckYaw, t),
    neckRoll: lerp(a.neckRoll, b.neckRoll, t),
    neckStretch: lerp(a.neckStretch, b.neckStretch, t),
    headPitch: lerp(a.headPitch, b.headPitch, t),
    headYaw: lerp(a.headYaw, b.headYaw, t),
    headRoll: lerp(a.headRoll, b.headRoll, t),
    earAlert: lerp(a.earAlert, b.earAlert, t),
    earSwivel: lerp(a.earSwivel, b.earSwivel, t),
    tailPitch: lerp(a.tailPitch, b.tailPitch, t),
    tailYaw: lerp(a.tailYaw, b.tailYaw, t),
    tailWag: lerp(a.tailWag, b.tailWag, t),
    tailCurl: lerp(a.tailCurl, b.tailCurl, tCurl),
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
    legFold: lerp(a.legFold, b.legFold, tCurl),
    pounceGrassAmt: lerp(a.pounceGrassAmt, b.pounceGrassAmt, smoothstepRange(0.15, 0.85, t)),
    pounceBurst: lerp(a.pounceBurst, b.pounceBurst, t),
    pounceTargetZ: lerp(a.pounceTargetZ, b.pounceTargetZ, t),
    bedMossAmt: lerp(a.bedMossAmt, b.bedMossAmt, smoothstepRange(0.20, 0.90, t)),
  };
}

export function evaluateFoxStatePose(
  state: FoxAnimState,
  t: number,
  sc = 1.0
): FoxPose {
  const p = createNeutralFoxPose();
  const invSqrtSc = 1.0 / Math.sqrt(Math.max(0.58, sc));
  const tau = Math.PI * 2;

  const blinkCyc = ((t * 0.24 + 0.15) % 1.0 + 1.0) % 1.0;
  const blinkEnv = smoothstepRange(0.92, 0.955, blinkCyc) * (1.0 - smoothstepRange(0.965, 1.0, blinkCyc));

  switch (state) {
    case 'idle': {
      p.breath = 0.013 * Math.sin(t * 2.1);
      p.bodyRoll = 0.008 * Math.sin(t * 0.52);
      p.neckPitch = 0.01 + 0.022 * Math.sin(t * 0.68);
      p.neckYaw = 0.08 * Math.sin(t * 0.42);
      p.headYaw = 0.15 * Math.sin(t * 0.56 + 0.4) + 0.04 * Math.sin(t * 1.40);
      p.headPitch = 0.015 + 0.024 * Math.sin(t * 0.82);
      p.headRoll = 0.04 * Math.sin(t * 0.45);
      p.earAlert = 0.22 + 0.14 * Math.sin(t * 1.55);
      p.earSwivel = 0.28 * Math.sin(t * 1.12);
      p.tailPitch = -0.06 + 0.04 * Math.sin(t * 0.90);
      p.tailYaw = 0.14 * Math.sin(t * 0.74);
      p.tailWag = 0.10 * Math.sin(t * 1.40);
      p.eyeClose = blinkEnv;
      break;
    }

    case 'trotting': {
      // PHOTO 4 (11218.jpg): Graceful, light, floating diagonal two-beat trot!
      // Slender legs swing cleanly in diagonal pairs; head stays level & streamlined; lush brush trails behind!
      const freq = 1.38 * invSqrtSc;
      const phases = [0.0, 0.50, 0.50, 0.0]; // [FL, FR, BL, BR]
      const stride = t * freq * tau;

      for (let i = 0; i < 4; i++) {
        const c = (t * freq + phases[i]) * tau;
        const isFront = i < 2;
        const s = Math.sin(c);
        const swingFwd = Math.max(0, Math.cos(c));
        const liftEnv = swingFwd * swingFwd * (3 - 2 * swingFwd);
        if (isFront) {
          p.legUpper[i] = -s * 0.46;
          p.legLower[i] = 0.52 * liftEnv;
        } else {
          p.legUpper[i] = -s * 0.42;
          const drive = Math.max(0, -s);
          p.legLower[i] = -0.36 * liftEnv + 0.14 * drive;
        }
      }

      const bounce = Math.pow(Math.max(0, Math.abs(Math.sin(stride))), 1.5);
      p.flightLift = 0.018 * sc * bounce;
      p.breath = 0.014 * Math.sin(stride * 2.0);
      p.bodyPitch = 0.025 + 0.018 * Math.sin(stride * 2.0);
      p.bodyRoll = 0.020 * Math.sin(stride);
      p.spineFlex = 0.10 * Math.sin(stride * 2.0);
      // Level, forward-reaching neck & streamlined snout (EXACT 11218.jpg profile!)
      p.neckPitch = 0.28 + 0.03 * Math.sin(stride * 2.0 - 0.4);
      p.neckStretch = 0.08;
      p.neckYaw = 0.035 * Math.sin(stride);
      p.headPitch = -0.22 - 0.025 * Math.sin(stride * 2.0 - 0.4);
      p.headYaw = 0.03 * Math.sin(t * 0.85);
      p.earAlert = 0.46;
      p.earSwivel = 0.12 * Math.sin(t * 2.0);
      // Brush streams cleanly backward-down (~24 deg) as dynamic counterbalance
      p.tailPitch = 0.08 + 0.05 * Math.sin(stride * 2.0 - 0.8);
      p.tailYaw = 0.08 * Math.sin(stride - 0.6);
      p.tailWag = 0.12 * Math.sin(stride * 2.0 - 1.1);
      p.eyeClose = blinkEnv * 0.6;
      break;
    }

    case 'listening': {
      // PHOTO 5 (11219.jpg): Poised, smooth, ZERO-tear curious listening head-tilt!
      const tiltWave = Math.tanh(Math.sin(t * 0.88) * 2.2);
      const earScan = Math.tanh(Math.sin(t * 2.0 + 0.3) * 2.1);

      p.breath = 0.015 * Math.sin(t * 3.0);
      p.bodyPitch = -0.05;
      p.bodyRoll = -0.018 * tiltWave;
      // Gentle proud lift (kept moderate so throat/chest stays 100% smooth & silky!)
      p.neckPitch = -0.14 - 0.05 * Math.max(0, Math.sin(t * 0.6));
      p.neckYaw = 0.11 * tiltWave;
      p.neckRoll = 0.08 * tiltWave;
      p.headPitch = -0.14 + 0.12 * Math.sin(t * 0.72);
      p.headYaw = 0.24 * tiltWave;
      p.headRoll = 0.46 * tiltWave; // Iconic curious fox head cock (~26 deg)!
      p.earAlert = 0.96;
      p.earSwivel = 0.65 * earScan;
      p.legUpper = [-0.14, 0.10, 0.04, -0.05];
      p.legLower = [0.06, 0.04, -0.03, -0.03];
      p.tailPitch = -0.08 + 0.05 * Math.sin(t * 1.3);
      p.tailYaw = 0.10 * Math.sin(t * 0.85);
      p.tailWag = 0.12 * Math.sin(t * 2.2);
      p.pounceGrassAmt = 0.45;
      p.pounceTargetZ = 0.38;
      p.eyeClose = blinkEnv * 0.5;
      break;
    }

    case 'stalking': {
      const freq = 0.74 * invSqrtSc;
      const phases = [0.25, 0.75, 0.0, 0.50];
      const stride = t * freq * tau;

      for (let i = 0; i < 4; i++) {
        const c = (t * freq + phases[i]) * tau;
        const isFront = i < 2;
        const s = Math.sin(c);
        const lift = smoothstep01(Math.max(0, Math.cos(c)));
        if (isFront) {
          p.legUpper[i] = -0.34 - s * 0.24;
          p.legLower[i] = 0.68 + 0.28 * lift;
        } else {
          p.legUpper[i] = -0.36 - s * 0.22;
          p.legLower[i] = -0.44 - 0.14 * lift;
        }
      }

      p.breath = 0.014 * Math.sin(t * 3.6);
      p.bodyPitch = 0.09;
      p.bodyRoll = 0.018 * Math.sin(stride);
      p.spineFlex = -0.10;
      p.neckPitch = 0.36 + 0.03 * Math.sin(stride * 2.0);
      p.neckStretch = 0.16;
      p.headPitch = -0.22;
      p.headYaw = 0.05 * Math.sin(t * 1.1);
      p.headRoll = 0.12 * Math.sin(t * 1.5);
      p.earAlert = 1.0;
      p.earSwivel = 0.22 * Math.sin(t * 2.6);
      p.tailPitch = 0.06;
      p.tailYaw = 0.06 * Math.sin(t * 2.2);
      p.tailWag = 0.15 * Math.sin(t * 4.0);
      p.frontSplay = 0.06;
      p.hindSplay = 0.06;
      p.pounceGrassAmt = 0.90;
      p.pounceTargetZ = 0.46;
      break;
    }

    case 'pouncing': {
      // PHOTO 6 (11220.jpg): TRUE HIGH-ARC RAINBOW "MOUSING POUNCE"!
      //   0.00..0.20 : Coiled low crouch aiming at grass tuft
      //   0.20..0.60 : HIGH PARABOLIC LEAP (0.56 m apex! Steep convex back arch, nose pointed straight down,
      //                BOTH jet-black front legs diving down-back with flexed wrists, hind legs reaching down-back,
      //                thick white-tipped brush streaming diagonally DOWN-BACK like 11220.jpg!)
      //   0.60..0.80 : Nose-first plunge deep into the golden-green meadow reeds!
      //   0.80..1.00 : Crisp rebound onto poised paws!
      const cyc = ((t * 0.27) % 1.0 + 1.0) % 1.0;

      const crouchEnv = smoothstepRange(0.00, 0.11, cyc) * (1.0 - smoothstepRange(0.16, 0.24, cyc));
      const inAir = (cyc >= 0.20 && cyc <= 0.60);
      const airU = clamp((cyc - 0.20) / 0.40, 0.0, 1.0);
      const parabola = inAir ? (4.0 * airU * (1.0 - airU)) : 0.0;
      const apexEnv = inAir ? Math.pow(parabola, 0.68) : 0.0;
      const takeoffEnv = inAir ? Math.sin(clamp(airU * 2.4, 0, 1) * Math.PI) * (1.0 - smoothstepRange(0.32, 0.56, airU)) : 0.0;
      const divePhase = inAir ? smoothstepRange(0.24, 0.88, airU) : 0.0;
      const plungeEnv = smoothstepRange(0.57, 0.64, cyc) * (1.0 - smoothstepRange(0.76, 0.90, cyc));
      const recoverEnv = smoothstepRange(0.80, 0.98, cyc);

      p.flightLift = 0.54 * sc * Math.pow(parabola, 0.85);
      const fwdSurge = inAir
        ? lerp(-0.10 * sc, 0.16 * sc, smoothstep01(airU))
        : (plungeEnv > 0.01 ? 0.16 * sc * (1.0 - recoverEnv * 0.72) : lerp(0.0, -0.10 * sc, crouchEnv));
      p.bodyOffset = [0, 0, fwdSurge];
      p.breath = 0.020 * Math.sin(t * 4.8);

      // Dramatic 11220.jpg silhouette pitch: takeoff up (-0.42) -> steep arched dive (+0.74) -> vertical plunge (+0.52)!
      p.bodyPitch = crouchEnv * 0.12 - takeoffEnv * 0.44 + (inAir ? 0.76 * divePhase : 0.0) + plungeEnv * 0.50;
      p.bodyRoll = 0.015 * Math.sin(t * 3.8);

      // Iconic steep rainbow dorsal arch at the peak of the pounce (EXACT 11220.jpg!)
      p.spineFlex = -0.18 * crouchEnv + 1.35 * apexEnv + 0.30 * plungeEnv;

      // Neck & pointed snout aimed straight vertically down into the tall grass!
      p.neckPitch = 0.34 * crouchEnv + 0.68 * apexEnv + 0.94 * plungeEnv;
      p.neckStretch = 0.10 * crouchEnv + 0.14 * divePhase + 0.22 * plungeEnv;
      p.headPitch = -0.14 * crouchEnv + 0.46 * apexEnv + 0.14 * plungeEnv;
      p.headYaw = 0.04 * Math.sin(t * 6.0) * plungeEnv;
      p.headRoll = 0.12 * crouchEnv * Math.sin(t * 3.2);
      p.earAlert = 1.0;

      // Exact 11220.jpg limbs:
      //   Front black legs dive down-backward under chest with wrists bent slightly down/back!
      //   Hind black legs extend downward-back trailing beneath the arched haunches!
      const flUp = -0.34 * crouchEnv + (-0.28 + 0.62 * divePhase) * apexEnv - 0.10 * plungeEnv;
      const flLo =  0.70 * crouchEnv + (0.95 - 0.35 * divePhase) * apexEnv + 0.08 * plungeEnv;
      const blUp = -0.52 * crouchEnv + (0.20 + 0.28 * divePhase) * apexEnv - 0.30 * plungeEnv;
      const blLo = -0.60 * crouchEnv + (-0.18 + 0.24 * divePhase) * apexEnv - 0.12 * plungeEnv;
      p.legUpper = [flUp, flUp - 0.05, blUp, blUp + 0.06];
      p.legLower = [flLo, flLo + 0.05, blLo, blLo - 0.05];
      p.frontSplay = 0.05 * crouchEnv + 0.04 * plungeEnv;
      p.hindSplay = 0.06 * crouchEnv + 0.04 * apexEnv;

      // Brush streams diagonally DOWN-BACK behind the rump during apex (EXACT 11220.jpg rudder!), then flags up on plunge!
      p.tailPitch = -0.04 * crouchEnv - 0.42 * apexEnv + 0.72 * plungeEnv;
      p.tailYaw = 0.05 * Math.sin(t * 3.2);
      p.tailWag = 0.08 * Math.sin(t * 6.0);

      p.pounceGrassAmt = 1.0;
      p.pounceBurst = clamp(
        smoothstepRange(0.56, 0.64, cyc) * (1.0 - smoothstepRange(0.74, 0.92, cyc)),
        0.0,
        1.0
      );
      p.pounceTargetZ = 0.42;
      break;
    }

    case 'running': {
      const freq = 2.10 * invSqrtSc;
      const phases = [0.44, 0.54, 0.0, 0.10];
      const g = t * freq * tau;

      for (let i = 0; i < 4; i++) {
        const c = (t * freq + phases[i]) * tau;
        const isFront = i < 2;
        const s = Math.sin(c);
        const fwdVel = Math.max(0, Math.cos(c));
        if (isFront) {
          p.legUpper[i] = -s * 0.62;
          const tuck = Math.max(0, Math.cos(c + 0.38));
          p.legLower[i] = 0.08 + 0.85 * tuck * tuck;
        } else {
          p.legUpper[i] = -s * 0.64;
          const gather = Math.max(0, s * 0.60 + fwdVel * 0.70);
          const drive = Math.max(0, -s);
          p.legLower[i] = -0.46 * Math.min(1.0, gather * gather) + 0.18 * drive;
        }
      }

      const susp = Math.pow(Math.max(0, Math.sin(g - 0.50)), 2.0);
      p.flightLift = 0.088 * sc * susp;
      p.bodyOffset = [0, 0, 0.032 * sc * Math.cos(g)];
      p.breath = 0.022 * Math.sin(g);
      p.bodyPitch = -0.095 * Math.cos(g);
      p.bodyRoll = 0.022 * Math.sin(g);
      p.spineFlex = 0.70 * Math.sin(g);
      p.neckPitch = 0.28 + 0.07 * Math.sin(g - 0.5);
      p.headPitch = -0.22 - 0.04 * Math.sin(g - 0.5);
      p.earAlert = -0.42;
      p.tailPitch = 0.34 + 0.06 * Math.sin(g - 0.8);
      p.tailYaw = 0.08 * Math.sin(g * 0.5);
      p.tailWag = 0.12 * Math.sin(g);
      break;
    }

    case 'resting': {
      // PHOTO 7 (11221.jpg): Cozy, low, snug 180-deg Tail-Wrapped Curled Sleeping Ball!
      // Head & nose nestle right ON TOP of the thick fluffy brush tail, peaceful closed smiling eyes!
      p.breath = 0.018 * Math.sin(t * 1.15);
      p.bodyOffset = [0, -0.215 * sc + 0.0025 * sc * Math.sin(t * 1.15), 0];
      p.bodyPitch = 0.02;
      p.bodyRoll = 0.025 + 0.005 * Math.sin(t * 0.55);
      p.curlAmt = 1.0;
      p.tailCurl = 1.0;
      p.eyeClose = 1.0;
      p.neckPitch = 0.26 + 0.015 * Math.sin(t * 1.15);
      p.neckYaw = 0.22;
      p.neckRoll = 0.04;
      p.headPitch = 0.10 + 0.010 * Math.sin(t * 1.15);
      p.headYaw = 0.18;
      p.headRoll = 0.06;
      p.earAlert = 0.08 + 0.05 * Math.sin(t * 0.9);
      p.earSwivel = 0.06 * Math.sin(t * 0.7);
      p.tailWag = 0.012 * Math.sin(t * 1.15);
      p.legUpper = [-1.08, -0.98, -1.28, -1.18];
      p.legLower = [2.15, 2.06, 2.30, 2.20];
      p.frontSplay = 0.03;
      p.hindSplay = 0.06;
      p.legFold = 1.0;
      p.bedMossAmt = 1.0;
      break;
    }
  }

  return p;
}

export class RedFoxFSM {
  public current: FoxAnimState = 'idle';
  public previous: FoxAnimState = 'idle';
  public autoMode = true;
  public stillFreeze = false;
  public lastTransitionLabel = 'Spawn → Idle';

  private stateTime = 0;
  private prevStateTime = 0;
  private blendElapsed = 1;
  private blendDuration = 0.001;
  private autoTimer = 3.8;
  private rngState = 20261220;

  private nextRand(): number {
    this.rngState = (this.rngState * 1664525 + 1013904223) >>> 0;
    return this.rngState / 4294967296;
  }

  public getAvailableTransitions(): FoxTransitionEdge[] {
    return FOX_FSM_GRAPH[this.current];
  }

  public trigger(triggerName: FoxTrigger): boolean {
    const edge = FOX_FSM_GRAPH[this.current].find((e) => e.trigger === triggerName);
    if (!edge) return false;
    this.stillFreeze = false;
    this.transitionTo(edge.to, edge.blendSec, `${edge.label} → ${FOX_STATE_LABELS[edge.to]}`);
    return true;
  }

  public setStateDirect(target: FoxAnimState, blendSec?: number): void {
    this.stillFreeze = false;
    if (target === this.current) return;
    const edge = FOX_FSM_GRAPH[this.current].find((e) => e.to === target);
    const dur = blendSec ?? (edge ? edge.blendSec : (target === 'resting' || this.current === 'resting' ? 1.20 : 0.45));
    const label = edge ? `${edge.label} → ${FOX_STATE_LABELS[target]}` : `Manual → ${FOX_STATE_LABELS[target]}`;
    this.transitionTo(target, dur, label);
  }

  private transitionTo(next: FoxAnimState, blendSec: number, label: string): void {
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

  public update(dt: number, sc = 1.0): { pose: FoxPose; transitioned: boolean } {
    if (this.stillFreeze) {
      return { pose: createNeutralFoxPose(), transitioned: false };
    }

    const clampedDt = Math.max(0, Math.min(dt, 0.05));
    this.stateTime += clampedDt;
    this.prevStateTime += clampedDt;
    this.blendElapsed = Math.min(this.blendDuration, this.blendElapsed + clampedDt);

    let transitioned = false;
    if (this.autoMode && this.stateTime >= this.autoTimer) {
      const edges = FOX_FSM_GRAPH[this.current];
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
      this.transitionTo(chosen.to, chosen.blendSec, `${chosen.label} → ${FOX_STATE_LABELS[chosen.to]}`);
      transitioned = true;
    }

    const currPose = evaluateFoxStatePose(this.current, this.stateTime, sc);
    if (this.blendElapsed >= this.blendDuration) {
      return { pose: currPose, transitioned };
    }

    const prevPose = evaluateFoxStatePose(this.previous, this.prevStateTime, sc);
    const alpha = smoothstep01(this.blendElapsed / this.blendDuration);
    const enteringRest = this.current === 'resting' && this.previous !== 'resting';
    const leavingRest = this.previous === 'resting' && this.current !== 'resting';
    return { pose: blendFoxPose(prevPose, currPose, alpha, enteringRest, leavingRest), transitioned };
  }
}
