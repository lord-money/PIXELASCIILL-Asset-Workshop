// PIXELASCIILL Asset Workshop — Red Fox (Vulpes vulpes) v1 Biomechanical Animation Engine
// 7-State Behavioral FSM + Volume-Preserving Spine/Curl Rig + 2-Bone FK Grounding Solver:
//   * Idle       — Poised meadow watch (subtle breathing, radar ear twitches, gentle brush sway, natural blinks)
//   * Trotting   — Photo 4 (11218.jpg): Light floating diagonal 2-beat trot, level head, low trailing brush tail
//   * Listening  — Photo 5 (11219.jpg): Alert pause with inquisitive head-tilt roll & independent ear triangulation
//   * Stalking   — Belly-low crouched predatory creep through tall grass right before the pounce
//   * Pouncing   — Photo 6 (11220.jpg): Iconic high-arc parabolic "mousing pounce" (coiled crouch -> vertical arched
//                  leap with nose down, black forelegs diving together, trailing brush rudder -> nose plunge -> recovery!)
//   * Running    — Agile extended canid gallop with dynamic spinal flexion & streaming horizontal brush
//   * Resting    — Photo 7 (11221.jpg): Cozy 180-deg tail-wrapped curled sleeping ball with muzzle tucked onto brush
//                  and peacefully closed smiling eyelids!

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
    { trigger: 'starts_trotting', label: 'Patrols edge', to: 'trotting', blendSec: 0.42, autoWeight: 0.36 },
    { trigger: 'hears_rustle', label: 'Hears rustle', to: 'listening', blendSec: 0.24, autoWeight: 0.38 },
    { trigger: 'curls_to_rest', label: 'Curls in moss', to: 'resting', blendSec: 1.20, autoWeight: 0.26 },
  ],
  trotting: [
    { trigger: 'hears_rustle', label: 'Stops & listens', to: 'listening', blendSec: 0.28, autoWeight: 0.50 },
    { trigger: 'settles_watch', label: 'Pauses watch', to: 'idle', blendSec: 0.44, autoWeight: 0.28 },
    { trigger: 'misses_sprints', label: 'Breaks into run', to: 'running', blendSec: 0.28, autoWeight: 0.22 },
  ],
  listening: [
    { trigger: 'spots_vole', label: 'Stalks tall grass', to: 'stalking', blendSec: 0.48, autoWeight: 0.38 },
    { trigger: 'leaps_pounce', label: 'Mousing pounce', to: 'pouncing', blendSec: 0.22, autoWeight: 0.42 },
    { trigger: 'settles_watch', label: 'Relaxes', to: 'idle', blendSec: 0.50, autoWeight: 0.20 },
  ],
  stalking: [
    { trigger: 'leaps_pounce', label: 'High-arc pounce', to: 'pouncing', blendSec: 0.18, autoWeight: 0.78 },
    { trigger: 'hears_rustle', label: 'Re-listens', to: 'listening', blendSec: 0.32, autoWeight: 0.22 },
  ],
  pouncing: [
    { trigger: 'settles_watch', label: 'Recovers', to: 'idle', blendSec: 0.52, autoWeight: 0.45 },
    { trigger: 'hears_rustle', label: 'Listens again', to: 'listening', blendSec: 0.36, autoWeight: 0.35 },
    { trigger: 'starts_trotting', label: 'Trots away', to: 'trotting', blendSec: 0.40, autoWeight: 0.20 },
  ],
  running: [
    { trigger: 'continues_patrol', label: 'Slows to trot', to: 'trotting', blendSec: 0.40, autoWeight: 0.65 },
    { trigger: 'settles_watch', label: 'Halts watch', to: 'idle', blendSec: 0.46, autoWeight: 0.35 },
  ],
  resting: [
    { trigger: 'wakes_up', label: 'Uncurls & wakes', to: 'idle', blendSec: 1.15, autoWeight: 1.0 },
  ],
};

const AUTO_DWELL_SEC: Record<FoxAnimState, [number, number]> = {
  idle: [3.2, 4.8],
  trotting: [4.2, 6.2],
  listening: [3.8, 5.4],
  stalking: [3.0, 4.4],
  pouncing: [4.4, 6.2],
  running: [2.8, 4.0],
  resting: [5.5, 8.0],
};

/**
 * GPU-ready biomechanical Red Fox pose (right-handed model space: +Z forward, +Y up, paws at y = 0).
 */
export interface FoxPose {
  bodyOffset: [number, number, number];
  flightLift: number;
  bodyYaw: number;
  bodyPitch: number;
  bodyRoll: number;
  spineFlex: number;      // + = convex dorsal arch (high-arc pounce!), - = extended stretch
  breath: number;
  curlAmt: number;        // 0 = straight spine, 1 = tight 180-deg sleeping ball (Photo 7!)
  eyeClose: number;       // 0 = open golden eyes, 1 = peacefully closed smiling sleep lids
  neckPitch: number;
  neckYaw: number;
  neckRoll: number;
  neckStretch: number;
  headPitch: number;
  headYaw: number;
  headRoll: number;       // Signature curious vulpine head-tilt (Photo 5!)
  earAlert: number;       // + = pinned forward listening/pouncing, - = relaxed back
  earSwivel: number;      // Asymmetric left/right acoustic ear swivel
  tailPitch: number;      // Base tail elevation (+ up, - droop)
  tailYaw: number;        // Base tail horizontal sweep
  tailWag: number;        // Fluid traveling brush wave
  tailCurl: number;       // 0 = free brush, 1 = wrapped snugly across paws & under muzzle (Photo 7!)
  legUpper: [number, number, number, number]; // [FL, FR, BL, BR] shoulder/hip pitch
  legLower: [number, number, number, number]; // [FL, FR, BL, BR] wrist/hock bend
  frontSplay: number;
  hindSplay: number;
  legFold: number;        // 0 = standing/moving, 1 = tucked neatly inside resting curl
  pounceGrassAmt: number; // 0..1 tall meadow reeds/grass visibility beneath fox
  pounceBurst: number;    // 0..1 impact grass/reed burst on nose-first plunge
  pounceTargetZ: number;  // Local Z of prey grass tuft
  bedMossAmt: number;     // 0..1 mossy woodland floor accent during tail-wrapped resting
}

export interface FoxRigLandmarks {
  sc: number;
  bodyCenterY: number;
  neckPivot: [number, number, number];
  headPivot: [number, number, number];
  legPivotY: number;
  legPivotYZ: [number, number]; // [frontShoulderZ, backHipZ]
  legKneeY: [number, number];   // [frontElbow/WristY, backHockY]
  legKneeZ: [number, number];   // [frontWristZ, backHockZ]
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
    pounceTargetZ: 0.42,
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

/**
 * Exact CPU FK mirror of RED_FOX_VS leg + COM transform so paws stay firmly grounded at y = 0.000
 * during Idle, Trotting, Listening, Stalking, and Running, while launching cleanly into the air
 * during the high-arc Mousing Pounce and settling snugly onto the mossy floor in Resting Ball!
 */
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

    // Step A: lower leg bend around elbow/carpus or hock
    const kp = rotX3([0, h[1] - kneeY, h[2] - kneeZ], pose.legLower[i]);
    let p: [number, number, number] = [h[0], kp[1] + kneeY, kp[2] + kneeZ];

    // Step B: upper leg swing around shoulder / hip
    const lp = rotX3([0, p[1] - lm.legPivotY, p[2] - hipZ], pose.legUpper[i]);
    p = [p[0], lp[1] + lm.legPivotY, lp[2] + hipZ];

    // Step C: lateral splay
    const splay = isFront ? pose.frontSplay : pose.hindSplay;
    if (Math.abs(splay) > 0.0001) {
      const side = p[0] >= 0 ? 1 : -1;
      const sx = side * 0.048 * sc;
      const sp = rotZ3([p[0] - sx, p[1] - lm.legPivotY, 0], side * splay);
      p[0] = sp[0] + sx;
      p[1] = sp[1] + lm.legPivotY;
    }

    // Step D: COM body rotation
    const bp = rotY3(rotZ3(rotX3([p[0], p[1] - lm.bodyCenterY, p[2]], pose.bodyPitch), pose.bodyRoll), pose.bodyYaw);
    prePaws.push([bp[0], bp[1] + lm.bodyCenterY, bp[2]]);
  }

  const minPawY = Math.min(prePaws[0][1], prePaws[1][1], prePaws[2][1], prePaws[3][1]);
  const groundedY = -minPawY + pose.flightLift;
  // During resting curl (legFold / curlAmt -> 1), use the exact resting belly drop offset!
  const restLock = Math.max(pose.legFold, pose.curlAmt);
  pose.bodyOffset[1] = lerp(groundedY, rawPose.bodyOffset[1], restLock);

  const pawWorld = prePaws.map((p): [number, number, number] => [
    p[0] + pose.bodyOffset[0],
    p[1] + pose.bodyOffset[1],
    p[2] + pose.bodyOffset[2],
  ]) as GroundedFoxPoseResult['pawWorld'];

  const pawAlpha = pawWorld.map((h) => {
    const hNorm = Math.max(0, h[1]) / Math.max(sc * 0.45, 0.15);
    return Math.exp(-hNorm * 4.5) * (1.0 - restLock * 0.85);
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
  const tLeg = enteringRest ? smoothstepRange(0.0, 0.82, t) : (leavingRest ? smoothstepRange(0.12, 1.0, t) : t);
  const tCurl = enteringRest ? smoothstepRange(0.10, 1.0, t) : (leavingRest ? smoothstepRange(0.0, 0.90, t) : t);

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

/**
 * Evaluates a single Red Fox behavioral state at local time `t` (sec).
 */
export function evaluateFoxStatePose(
  state: FoxAnimState,
  t: number,
  sc = 1.0
): FoxPose {
  const p = createNeutralFoxPose();
  const invSqrtSc = 1.0 / Math.sqrt(Math.max(0.58, sc));
  const tau = Math.PI * 2;

  // Natural subtle blinking pulse (~every 4.2 s)
  const blinkCyc = ((t * 0.24 + 0.15) % 1.0 + 1.0) % 1.0;
  const blinkEnv = smoothstepRange(0.92, 0.955, blinkCyc) * (1.0 - smoothstepRange(0.965, 1.0, blinkCyc));

  switch (state) {
    case 'idle': {
      p.breath = 0.014 * Math.sin(t * 2.2);
      p.bodyRoll = 0.010 * Math.sin(t * 0.55);
      p.neckPitch = 0.02 + 0.025 * Math.sin(t * 0.72);
      p.neckYaw = 0.08 * Math.sin(t * 0.42);
      p.headYaw = 0.14 * Math.sin(t * 0.58 + 0.5) + 0.04 * Math.sin(t * 1.45);
      p.headPitch = 0.02 + 0.028 * Math.sin(t * 0.86);
      p.headRoll = 0.04 * Math.sin(t * 0.48);
      p.earAlert = 0.20 + 0.16 * Math.sin(t * 1.6);
      p.earSwivel = 0.25 * Math.sin(t * 1.15);
      p.tailPitch = -0.14 + 0.04 * Math.sin(t * 0.95);
      p.tailYaw = 0.14 * Math.sin(t * 0.78);
      p.tailWag = 0.12 * Math.sin(t * 1.45);
      p.eyeClose = blinkEnv;
      break;
    }

    case 'trotting': {
      // PHOTO 4 (11218.jpg): Light effortless diagonal two-beat trot!
      // FL + BR swing forward together; FR + BL drive smoothly; level head; low trailing brush tail!
      const freq = 1.42 * invSqrtSc;
      const phases = [0.0, 0.50, 0.50, 0.0]; // [FL, FR, BL, BR] diagonal pairs!
      const stride = t * freq * tau;

      for (let i = 0; i < 4; i++) {
        const c = (t * freq + phases[i]) * tau;
        const isFront = i < 2;
        const s = Math.sin(c);
        const swingFwd = Math.max(0, Math.cos(c));
        const liftEnv = swingFwd * swingFwd * (3 - 2 * swingFwd);
        if (isFront) {
          p.legUpper[i] = -s * 0.40;
          p.legLower[i] = 0.48 * liftEnv;
        } else {
          p.legUpper[i] = -s * 0.38;
          const drive = Math.max(0, -s);
          p.legLower[i] = -0.34 * liftEnv + 0.12 * drive;
        }
      }

      // Light springy suspension bounce (two beats per stride)
      const bounce = Math.pow(Math.max(0, Math.abs(Math.sin(stride))), 1.6);
      p.flightLift = 0.016 * sc * bounce;
      p.breath = 0.016 * Math.sin(stride * 2.0);
      p.bodyPitch = 0.03 + 0.020 * Math.sin(stride * 2.0);
      p.bodyRoll = 0.025 * Math.sin(stride);
      p.spineFlex = 0.12 * Math.sin(stride * 2.0);
      // Fox holds head low-level & steady like a floating arrow while trotting (11218.jpg!)
      p.neckPitch = 0.24 + 0.035 * Math.sin(stride * 2.0 - 0.4);
      p.neckYaw = 0.04 * Math.sin(stride);
      p.headPitch = -0.18 - 0.03 * Math.sin(stride * 2.0 - 0.4);
      p.headYaw = 0.04 * Math.sin(t * 0.85);
      p.earAlert = 0.42;
      p.earSwivel = 0.14 * Math.sin(t * 2.1);
      // Long bushy tail streams straight out behind at ~22 deg droop as counterbalance!
      p.tailPitch = 0.18 + 0.05 * Math.sin(stride * 2.0 - 0.8);
      p.tailYaw = 0.09 * Math.sin(stride - 0.6);
      p.tailWag = 0.14 * Math.sin(stride * 2.0 - 1.1);
      p.eyeClose = blinkEnv * 0.6;
      break;
    }

    case 'listening': {
      // PHOTO 5 (11219.jpg): Alert acoustic triangulation with signature curious fox head-tilt!
      // Cycles smoothly between tilting head right-up (11219.jpg), tilting left, and sharp listening lock!
      const tiltWave = Math.tanh(Math.sin(t * 0.92) * 2.4);
      const pitchLook = Math.sin(t * 0.62);
      const earScan = Math.tanh(Math.sin(t * 2.1 + 0.4) * 2.2);

      p.breath = 0.018 * Math.sin(t * 3.4);
      p.bodyPitch = -0.065; // Chest proud, weight shifted slightly back
      p.bodyRoll = -0.025 * tiltWave;
      p.neckPitch = -0.22 - 0.10 * Math.max(0, pitchLook); // Lifted proud neck like 11219.jpg!
      p.neckYaw = 0.12 * tiltWave;
      p.neckRoll = 0.10 * tiltWave;
      p.headPitch = -0.18 - 0.18 * Math.max(0, pitchLook) + 0.10 * Math.max(0, -pitchLook);
      p.headYaw = 0.22 * tiltWave;
      p.headRoll = 0.48 * tiltWave; // Unmistakable ~28-34 deg inquisitive vulpine head cock!
      p.earAlert = 0.95;            // Both large black-backed ears pinned razor-sharp forward!
      p.earSwivel = 0.68 * earScan; // Independent radar dish ear rotation!
      // Neat poised front stance (one front paw subtly crossed/forward like 11219.jpg)
      p.legUpper = [-0.14, 0.10, 0.05, -0.06];
      p.legLower = [0.06, 0.04, -0.04, -0.03];
      p.tailPitch = -0.08 + 0.06 * Math.sin(t * 1.4);
      p.tailYaw = 0.10 * Math.sin(t * 0.9);
      p.tailWag = 0.16 * Math.sin(t * 2.6);
      p.pounceGrassAmt = 0.55;
      p.pounceTargetZ = 0.36;
      p.eyeClose = blinkEnv * 0.5;
      break;
    }

    case 'stalking': {
      // Belly-low crouched predatory creep through tall grass right before the leap!
      const freq = 0.72 * invSqrtSc;
      const phases = [0.25, 0.75, 0.0, 0.50];
      const stride = t * freq * tau;

      for (let i = 0; i < 4; i++) {
        const c = (t * freq + phases[i]) * tau;
        const isFront = i < 2;
        const s = Math.sin(c);
        const lift = smoothstep01(Math.max(0, Math.cos(c)));
        if (isFront) {
          p.legUpper[i] = -0.32 - s * 0.26;
          p.legLower[i] = 0.66 + 0.30 * lift;
        } else {
          p.legUpper[i] = -0.36 - s * 0.24;
          p.legLower[i] = -0.44 - 0.16 * lift;
        }
      }

      p.breath = 0.015 * Math.sin(t * 3.8);
      p.bodyPitch = 0.10;
      p.bodyRoll = 0.022 * Math.sin(stride);
      p.spineFlex = -0.14;
      p.neckPitch = 0.42 + 0.04 * Math.sin(stride * 2.0);
      p.neckStretch = 0.18;
      p.headPitch = -0.26;
      p.headYaw = 0.06 * Math.sin(t * 1.1);
      p.headRoll = 0.12 * Math.sin(t * 1.6);
      p.earAlert = 1.0;
      p.earSwivel = 0.25 * Math.sin(t * 2.8);
      p.tailPitch = 0.12;
      p.tailYaw = 0.07 * Math.sin(t * 2.4);
      p.tailWag = 0.18 * Math.sin(t * 4.2);
      p.frontSplay = 0.08;
      p.hindSplay = 0.08;
      p.pounceGrassAmt = 0.92;
      p.pounceTargetZ = 0.44;
      break;
    }

    case 'pouncing': {
      // PHOTO 6 (11220.jpg): Iconic High-Arc "Mousing Pounce" into tall meadow grass!
      // 3.6-second rhythmic hunt loop:
      //   0.00..0.22 : Coiled crouched wind-up & intense ear-lock over grass tuft
      //   0.22..0.58 : EXPLOSIVE PARABOLIC HIGH-ARC LEAP (apex at cyc = 0.40 -> EXACT 11220.jpg silhouette!!)
      //                Back arched strongly convex (+spineFlex), snout aimed straight down,
      //                BOTH black front legs tucked/diving straight down, hind legs trailing,
      //                brush tail extended straight back as aerial rudder!
      //   0.58..0.80 : Nose-first plunge straight into the grass tuft (burst of flying grass wisps!)
      //   0.80..1.00 : Crisp pull-out recovery back onto poised paws!
      const cyc = ((t * 0.28) % 1.0 + 1.0) % 1.0;

      const crouchEnv = smoothstepRange(0.00, 0.12, cyc) * (1.0 - smoothstepRange(0.18, 0.26, cyc));
      const airU = clamp((cyc - 0.22) / 0.36, 0.0, 1.0);
      const inAir = (cyc >= 0.22 && cyc <= 0.58);
      // Parabolic ballistic arc peaking at airU = 0.5 (cyc = 0.40)
      const parabola = inAir ? (4.0 * airU * (1.0 - airU)) : 0.0;
      const apexEnv = inAir ? Math.pow(parabola, 0.72) : 0.0;
      const divePhase = inAir ? smoothstepRange(0.32, 0.92, airU) : 0.0;
      const plungeEnv = smoothstepRange(0.55, 0.63, cyc) * (1.0 - smoothstepRange(0.76, 0.90, cyc));
      const recoverEnv = smoothstepRange(0.80, 0.98, cyc);

      // Height & forward surge along ballistic arc
      const arcHeight = 0.44 * sc * Math.pow(parabola, 0.88);
      const fwdSurge = inAir
        ? lerp(-0.08 * sc, 0.14 * sc, smoothstep01(airU))
        : (plungeEnv > 0.01 ? 0.14 * sc * (1.0 - recoverEnv * 0.65) : lerp(0.0, -0.08 * sc, crouchEnv));

      p.flightLift = arcHeight;
      p.bodyOffset = [0, 0, fwdSurge];
      p.breath = 0.022 * Math.sin(t * 5.0);

      // Iconic pitch progression: crouched (-0.08) -> upward takeoff (-0.42) -> arched apex (+0.18) -> steep nose-down dive (+0.76) -> plunge (+0.48)!
      const takeoffPitch = inAir ? -0.45 * Math.sin(clamp(airU * 2.0, 0, 1) * Math.PI) * (1.0 - divePhase) : 0.0;
      const divePitch = (inAir ? 0.72 * divePhase : 0.0) + plungeEnv * 0.46;
      p.bodyPitch = crouchEnv * 0.14 + takeoffPitch + divePitch;
      p.bodyRoll = 0.02 * Math.sin(t * 4.0);

      // Dramatic convex spine arch at the peak of the pounce (EXACT 11220.jpg back curve!)
      p.spineFlex = -0.22 * crouchEnv + 1.15 * apexEnv + 0.35 * plungeEnv;

      // Neck & head locked straight down onto the mouse beneath the grass!
      p.neckPitch = 0.38 * crouchEnv + 0.56 * apexEnv + 0.96 * plungeEnv;
      p.neckStretch = 0.14 * crouchEnv + 0.18 * divePhase + 0.24 * plungeEnv;
      p.headPitch = -0.18 * crouchEnv + 0.44 * apexEnv + 0.18 * plungeEnv;
      p.headYaw = 0.05 * Math.sin(t * 6.0) * plungeEnv;
      p.headRoll = 0.14 * crouchEnv * Math.sin(t * 3.5);
      p.earAlert = 1.0; // Ears razor-pinned forward over the prey!
      p.earSwivel = 0.0;

      // Legs:
      //  * Crouch: coiled springs bent low
      //  * Apex/Dive (11220.jpg!): BOTH front black legs reaching/diving straight down-forward together,
      //    paws slightly flexed downward; hind legs powerfully extended then tucked downward behind!
      //  * Plunge: front paws pinned straight into the grass, hindquarters propped high!
      const flUp = -0.35 * crouchEnv + (-0.36 + 0.54 * divePhase) * apexEnv - 0.12 * plungeEnv;
      const flLo =  0.72 * crouchEnv + (0.68 - 0.36 * divePhase) * apexEnv + 0.08 * plungeEnv;
      const blUp = -0.52 * crouchEnv + (0.48 - 0.65 * divePhase) * apexEnv - 0.30 * plungeEnv;
      const blLo = -0.62 * crouchEnv + (-0.42 + 0.60 * divePhase) * apexEnv - 0.12 * plungeEnv;
      p.legUpper = [flUp, flUp - 0.04, blUp, blUp + 0.05];
      p.legLower = [flLo, flLo + 0.04, blLo, blLo - 0.04];
      p.frontSplay = 0.06 * crouchEnv + 0.04 * plungeEnv;
      p.hindSplay = 0.08 * crouchEnv + 0.06 * apexEnv;

      // Thick white-tipped brush tail trails straight out behind in flight (11220.jpg!) then flags high on plunge!
      p.tailPitch = -0.05 * crouchEnv + 0.26 * apexEnv + 0.72 * plungeEnv;
      p.tailYaw = 0.06 * Math.sin(t * 3.5);
      p.tailWag = 0.10 * Math.sin(t * 6.5);

      p.pounceGrassAmt = 1.0;
      p.pounceBurst = clamp(
        smoothstepRange(0.54, 0.62, cyc) * (1.0 - smoothstepRange(0.72, 0.92, cyc)),
        0.0,
        1.0
      );
      p.pounceTargetZ = 0.38;
      break;
    }

    case 'running': {
      // Agile extended canid gallop with rotary spine flex & horizontal streaming brush tail
      const freq = 2.15 * invSqrtSc;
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
      p.flightLift = 0.085 * sc * susp;
      p.bodyOffset = [0, 0, 0.032 * sc * Math.cos(g)];
      p.breath = 0.024 * Math.sin(g);
      p.bodyPitch = -0.10 * Math.cos(g);
      p.bodyRoll = 0.026 * Math.sin(g);
      p.spineFlex = 0.72 * Math.sin(g);
      p.neckPitch = 0.28 + 0.08 * Math.sin(g - 0.5);
      p.headPitch = -0.22 - 0.05 * Math.sin(g - 0.5);
      p.earAlert = -0.45;
      p.tailPitch = 0.36 + 0.07 * Math.sin(g - 0.8);
      p.tailYaw = 0.08 * Math.sin(g * 0.5);
      p.tailWag = 0.14 * Math.sin(g);
      break;
    }

    case 'resting': {
      // PHOTO 7 (11221.jpg): Cozy 180-deg Tail-Wrapped Curled Sleeping Ball!
      // Spine wraps seamlessly into a warm round C-curl, paws tucked inside, chin & black nose
      // resting directly on top of the thick bushy brush tail, eyelids peacefully closed!
      p.breath = 0.020 * Math.sin(t * 1.15);
      p.bodyOffset = [0, -0.205 * sc + 0.0025 * sc * Math.sin(t * 1.15), 0];
      p.bodyPitch = 0.03;
      p.bodyRoll = 0.04 + 0.006 * Math.sin(t * 0.55);
      p.curlAmt = 1.0;
      p.tailCurl = 1.0;
      p.eyeClose = 1.0; // Peaceful closed dark smiling eyelids (11221.jpg!)
      p.neckPitch = 0.12 + 0.015 * Math.sin(t * 1.15);
      p.neckYaw = 0.18;
      p.neckRoll = 0.05;
      p.headPitch = 0.10 + 0.012 * Math.sin(t * 1.15);
      p.headYaw = 0.16;
      p.headRoll = 0.04;
      p.earAlert = 0.10 + 0.06 * Math.sin(t * 0.9);
      p.earSwivel = 0.08 * Math.sin(t * 0.7);
      p.tailPitch = 0.0;
      p.tailYaw = 0.0;
      p.tailWag = 0.015 * Math.sin(t * 1.15);
      // Legs folded gently beneath the curled round body (100% 3D volume preserved!)
      p.legUpper = [-1.05, -0.95, -1.25, -1.15];
      p.legLower = [2.10, 2.02, 2.25, 2.15];
      p.frontSplay = 0.04;
      p.hindSplay = 0.08;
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
    const dur = blendSec ?? (edge ? edge.blendSec : (target === 'resting' || this.current === 'resting' ? 1.15 : 0.45));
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
