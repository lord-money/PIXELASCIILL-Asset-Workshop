// PIXELASCIILL Asset Workshop — Red Deer (Cervus elaphus) v13 Realism-Overhauled 7-State Animation Engine
// Exact 1:1 Behavioral FSM (7 States · 11 Transitions) + Exact 2-Bone FK Ground-Lock & Per-Hoof Shadow Solver:
//   Entry -> Idle
//   Idle    --[Finds grass]--------> Grazing  --[Finishes feeding]--> Idle
//   Idle    --[Detects sound]------> Alert
//   Alert   --[Investigates]-------> Walking  --[Stops]-------------> Idle
//   Walking --[Threat approaches]--> Running  --[Escapes]-----------> Fleeing
//   Alert   --[Detects danger]-----> Fleeing  --[Reaches safety]----> Alert
//   Alert   --[Feels safe]---------> Resting  --[Wakes up]----------> Idle

export type DeerAnimState =
  | 'idle'
  | 'grazing'
  | 'alert'
  | 'walking'
  | 'running'
  | 'fleeing'
  | 'resting';

export type DeerTrigger =
  | 'finds_grass'
  | 'finishes_feeding'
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
  'alert',
  'walking',
  'running',
  'fleeing',
  'resting',
] as const;

export const DEER_STATE_LABELS: Record<DeerAnimState, string> = {
  idle: 'Idle',
  grazing: 'Grazing',
  alert: 'Alert',
  walking: 'Walking',
  running: 'Running',
  fleeing: 'Fleeing',
  resting: 'Resting',
};

export const DEER_FSM_GRAPH: Record<DeerAnimState, DeerTransitionEdge[]> = {
  idle: [
    { trigger: 'finds_grass', label: 'Finds grass', to: 'grazing', blendSec: 0.80, autoWeight: 0.52 },
    { trigger: 'detects_sound', label: 'Detects sound', to: 'alert', blendSec: 0.24, autoWeight: 0.48 },
  ],
  grazing: [
    { trigger: 'finishes_feeding', label: 'Finishes feeding', to: 'idle', blendSec: 0.72, autoWeight: 1.0 },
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
  idle: [3.2, 5.2],
  grazing: [4.8, 7.2],
  alert: [2.2, 3.6],
  walking: [4.2, 6.4],
  running: [2.6, 3.8],
  fleeing: [3.4, 4.8],
  resting: [5.2, 7.8],
};

/**
 * GPU-ready biomechanical rig pose (right-handed model space: +Z forward, +Y up).
 * Rotation conventions matching RED_DEER_VS rotX/rotY/rotZ:
 *   - Neck/head rotX(+): tilts forward/down; rotX(-): raises/extends upward at poll
 *   - Leg rotX(-): swings lower limb forward (+Z); rotX(+): swings lower limb backward (-Z)
 *   - Tail rotX(+): lifts tail plume gently backward & up
 */
export interface DeerPose {
  bodyOffset: [number, number, number]; // World offset; Y is refined by exact FK ground-lock!
  flightLift: number;                   // Extra aerial suspension above lowest grounded hoof (m)
  bodyYaw: number;
  bodyPitch: number;
  bodyRoll: number;
  spineFlex: number;                    // Gallop lumbar arch/extension (-1..+1)
  breath: number;                       // Volumetric ribcage expansion
  neckPitch: number;
  neckYaw: number;
  neckRoll: number;
  headPitch: number;
  headYaw: number;
  earAlert: number;                     // +1 cupped forward (Alert), -1 pinned back (Fleeing)
  tailLift: number;                     // Subtle realistic Cervus elaphus tail lift (0..0.28 rad)
  tailWag: number;
  legUpper: [number, number, number, number]; // [FL, FR, BL, BR] shoulder/hip pitch
  legLower: [number, number, number, number]; // [FL, FR, BL, BR] carpal-knee/hock bend
  legFold: number;                            // 0 = standing/moving, 1 = bedded down (Resting)
}

export interface DeerRigLandmarks {
  sc: number;
  bodyCenterY: number;
  legPivotY: number;
  legPivotYZ: [number, number];
  legKneeY: [number, number];
  legKneeZ: [number, number];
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
    headPitch: 0,
    headYaw: 0,
    earAlert: 0,
    tailLift: 0,
    tailWag: 0,
    legUpper: [0, 0, 0, 0],
    legLower: [0, 0, 0, 0],
    legFold: 0,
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
 * Exact mirror of RED_DEER_VS 2-bone leg + body-COM transform for the 4 hooves.
 * Used every frame to:
 *   1. Lock supporting hooves flush onto y = 0.000 m during Idle/Alert/Grazing/Walking/stance phases
 *   2. Feed exact FK hoof (x, z) and height-faded shadow alpha into SHADOW_FS (zero floating shadow dots!)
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

    // Step A: lower leg bend around carpal knee / hind hock (wLow = 1 at hoof)
    let kp = rotX3([0, h[1] - kneeY, h[2] - kneeZ], pose.legLower[i]);
    let p: [number, number, number] = [h[0], kp[1] + kneeY, kp[2] + kneeZ];

    // Step B: upper leg swing around shoulder / hip (wUp = 1 at hoof)
    let lp = rotX3([0, p[1] - lm.legPivotY, p[2] - hipZ], pose.legUpper[i]);
    p = [p[0], lp[1] + lm.legPivotY, lp[2] + hipZ];

    // Step C: resting lateral/vertical tuck
    if (pose.legFold > 0.001) {
      if (isFront) {
        p[0] *= lerp(1.0, 0.84, pose.legFold);
        p[1] += pose.legFold * 0.09 * sc;
        p[2] -= pose.legFold * 0.08 * sc;
      } else {
        p[0] *= lerp(1.0, 0.72, pose.legFold);
        p[1] += pose.legFold * 0.14 * sc;
      }
    }

    // Step D: whole-body COM rotation (before adding bodyOffset)
    let bp: [number, number, number] = [p[0], p[1] - lm.bodyCenterY, p[2]];
    bp = rotY3(rotZ3(rotX3(bp, pose.bodyPitch), pose.bodyRoll), pose.bodyYaw);
    preHooves.push([bp[0], bp[1] + lm.bodyCenterY, bp[2]]);
  }

  // Exact FK ground-lock for standing & moving states (blends smoothly into resting sternum drop!)
  const minPreY = Math.min(preHooves[0][1], preHooves[1][1], preHooves[2][1], preHooves[3][1]);
  const groundedY = -minPreY + pose.flightLift;
  pose.bodyOffset[1] = lerp(groundedY, rawPose.bodyOffset[1], pose.legFold);

  const hoofWorld = preHooves.map((p): [number, number, number] => {
    let wy = p[1] + pose.bodyOffset[1];
    if (pose.legFold > 0.001 && wy < 0.012 * sc) {
      wy = lerp(wy, 0.012 * sc, pose.legFold);
    }
    return [p[0] + pose.bodyOffset[0], wy, p[2] + pose.bodyOffset[2]];
  }) as GroundedPoseResult['hoofWorld'];

  // Per-hoof shadow opacity: crisp when planted at y=0, smoothly vanishes as hoof lifts off ground!
  const hoofAlpha = hoofWorld.map((h) => {
    const hNorm = Math.max(0, h[1]) / Math.max(sc, 0.25);
    return Math.exp(-hNorm * 6.2);
  }) as [number, number, number, number];

  return { pose, hoofWorld, hoofAlpha };
}

export function blendDeerPose(
  a: DeerPose,
  b: DeerPose,
  t: number,
  enteringRest = false,
  leavingRest = false
): DeerPose {
  // Staggered biological kneeling / rising curves for Resting transitions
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
    legFold: lerp(a.legFold, b.legFold, tBody),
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
      // Calm standing meadow posture: deep breathing, natural look-around, subtle ear scan, occasional tail flick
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
      // Deep grass-reaching neck arch + backward poll extension so muzzle grazes turf while antlers sweep UP & BACK!
      const nibble = Math.sin(t * 5.2) * 0.030 + Math.sin(t * 1.9) * 0.022;
      const sweep = Math.sin(t * 0.58);
      const weightShift = Math.sin(t * 0.36);
      p.breath = 0.010 * Math.sin(t * 1.9);
      p.bodyPitch = 0.055;
      p.bodyRoll = 0.014 * sweep;
      // Continuous C2 neck curve down to meadow; negative headPitch extends poll so antlers stay high above ground!
      p.neckPitch = (isStag ? 1.78 : 1.66) + nibble;
      p.neckYaw = 0.18 * sweep;
      p.neckRoll = 0.035 * sweep;
      p.headPitch = (isStag ? -0.74 : -0.52) - nibble * 0.65;
      p.headYaw = 0.10 * Math.sin(t * 1.25);
      p.earAlert = -0.18 + 0.08 * Math.sin(t * 1.1);
      p.tailLift = 0.03;
      p.tailWag = 0.08 * Math.sin(t * 2.4);
      // Natural grazing foreleg stagger (broad stable base)
      p.legUpper = [-0.18 - 0.02 * weightShift, 0.12 + 0.02 * weightShift, 0.04, -0.04];
      p.legLower = [0.05, 0.06, -0.04, -0.04];
      break;
    }

    case 'alert': {
      // Vigilant freeze on Detecting Sound / Reaching Safety: tall proud neck, sharp scan, forward cupped ears
      const lookSnap = Math.tanh(Math.sin(t * 0.68) * 2.8);
      p.breath = 0.016 * Math.sin(t * 4.0);
      p.bodyPitch = -0.028;
      p.neckPitch = -0.14 + 0.012 * Math.sin(t * 2.1);
      p.neckYaw = 0.09 * lookSnap;
      p.headYaw = (isStag ? 0.20 : 0.10) + 0.22 * lookSnap;
      p.headPitch = 0.05 + 0.015 * Math.sin(t * 1.7);
      p.earAlert = 0.92;
      // Authentic European Red Deer alert tail: modestly lifted & still (never cracking rump!)
      p.tailLift = 0.18 + 0.03 * Math.sin(t * 3.8);
      p.tailWag = 0.04 * Math.sin(t * 5.5);
      p.legUpper = [-0.03, 0.03, 0.03, -0.03];
      p.legLower = [0.02, 0.02, -0.02, -0.02];
      break;
    }

    case 'walking': {
      // True grounded 4-beat lateral cervid walk: LH (0.00) -> LF (0.25) -> RH (0.50) -> RF (0.75)
      // Stance hoof is mathematically locked to y = 0.000 m every frame via solveGroundedPose!
      const freq = 0.92 * invSqrtSc;
      const phases = [0.25, 0.75, 0.0, 0.5]; // [FL, FR, BL, BR]
      const stride = t * freq * tau;

      for (let i = 0; i < 4; i++) {
        const c = (t * freq + phases[i]) * tau;
        const isFront = i < 2;
        const s = Math.sin(c); // +1 = max forward reach, -1 = max backward push-off
        const swingForward = Math.max(0, Math.cos(c)); // >0 while leg travels back -> forward (swing phase!)
        const liftEnv = swingForward * swingForward * (3 - 2 * swingForward);

        if (isFront) {
          p.legUpper[i] = -s * 0.26;
          // Carpal knee bends gently BACKWARD (+rotX) ONLY during forward swing recovery
          p.legLower[i] = 0.34 * liftEnv;
        } else {
          p.legUpper[i] = -s * 0.25;
          // Hind hock flexes gently FORWARD (-rotX) during forward swing, straightens gently on push-off (+rotX)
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
      // Grounded, rhythmic 3-beat cervid canter (driving stride with brief elastic suspension, zero awkward hind pretzel!)
      const freq = 1.78 * invSqrtSc;
      const phases = [0.42, 0.56, 0.0, 0.14]; // [FL, FR, BL, BR]
      const g = t * freq * tau;

      for (let i = 0; i < 4; i++) {
        const c = (t * freq + phases[i]) * tau;
        const isFront = i < 2;
        const s = Math.sin(c); // +1 = forward reach, -1 = backward drive
        const fwdVel = Math.max(0, Math.cos(c)); // moving back -> forward

        if (isFront) {
          p.legUpper[i] = -s * 0.44;
          // Front leg tucks cleanly backward under chest as it recovers forward, extends straight to strike!
          const tuck = Math.max(0, Math.cos(c + 0.35));
          p.legLower[i] = 0.06 + 0.62 * tuck * tuck;
        } else {
          p.legUpper[i] = -s * 0.45;
          // Hind leg extends LONG and straight during backward propulsion (s < 0),
          // flexes hock moderately (-0.34 max) ONLY while thigh swings forward under belly!
          const forwardGather = Math.max(0, s * 0.55 + fwdVel * 0.75);
          const rearDrive = Math.max(0, -s);
          p.legLower[i] = -0.34 * Math.min(1.0, forwardGather * forwardGather) + 0.12 * rearDrive;
        }
      }

      // Brief athletic suspension ONLY right after rear drive; grounded through stance!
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
      // Explosive full rotary gallop + crisp athletic bounding arcs (long hind drive, clean front reach, zero hover!)
      const freq = 2.28 * invSqrtSc;
      const phases = [0.46, 0.54, 0.0, 0.08]; // Tight paired rotary gallop
      const g = t * freq * tau;

      for (let i = 0; i < 4; i++) {
        const c = (t * freq + phases[i]) * tau;
        const isFront = i < 2;
        const s = Math.sin(c);
        const fwdVel = Math.max(0, Math.cos(c));

        if (isFront) {
          p.legUpper[i] = -s * 0.56;
          // Full forward strike extension (low ~ 0.08) -> sharp elbow tuck under brisket during gather (low ~ 0.86)
          const tuck = Math.max(0, Math.cos(c + 0.42));
          p.legLower[i] = 0.08 + 0.78 * tuck * tuck;
        } else {
          p.legUpper[i] = -s * 0.58;
          // Powerful straight rear propulsion (s < 0 -> low = +0.15) -> compact forward sweep under belly (low = -0.40)
          const forwardGather = Math.max(0, s * 0.62 + fwdVel * 0.68);
          const rearDrive = Math.max(0, -s);
          p.legLower[i] = -0.40 * Math.min(1.0, forwardGather * forwardGather) + 0.15 * rearDrive;
        }
      }

      // Crisp bounding suspension peaking ONLY during extended flight phase (hooves actually strike ground between leaps!)
      const flight = Math.pow(Math.max(0, Math.sin(g - 0.50)), 2.0);
      const boundPulse = 0.045 * Math.pow(Math.max(0, Math.sin(t * 1.25)), 4);
      p.flightLift = (0.125 * flight + boundPulse) * sc;
      p.bodyOffset = [0, 0, 0.042 * sc * Math.cos(g)];
      p.breath = 0.022 * Math.sin(g);
      p.bodyPitch = -0.115 * Math.cos(g) - 0.02;
      p.bodyRoll = 0.024 * Math.sin(g);
      p.spineFlex = 0.78 * Math.sin(g);
      // Real flight carriage: neck reaches forward, poll extends so antlers sweep streamlined back!
      p.neckPitch = 0.22 + 0.07 * Math.sin(g - 0.55);
      p.headPitch = -0.24 - 0.05 * Math.sin(g - 0.55);
      p.earAlert = -0.85;
      p.tailLift = 0.28 + 0.05 * Math.sin(g);
      p.tailWag = 0.06 * Math.sin(g * 2.0);
      break;
    }

    case 'resting': {
      // Authentic sternal recumbency: chest & belly resting smoothly on meadow turf,
      // forelegs folded neatly back under brisket, hindlegs tucked FORWARD alongside flank/belly (zero backward shelf!)
      p.breath = 0.014 * Math.sin(t * 1.25);
      p.bodyOffset = [0, -0.665 * sc + 0.004 * sc * Math.sin(t * 1.25), 0];
      p.bodyPitch = -0.018;
      p.bodyRoll = 0.036 + 0.007 * Math.sin(t * 0.52);
      p.neckPitch = 0.06 + 0.022 * Math.sin(t * 0.58);
      p.neckYaw = 0.14 * Math.sin(t * 0.26);
      p.headYaw = (isStag ? 0.16 : 0.08) + 0.14 * Math.sin(t * 0.34 + 0.8);
      p.headPitch = -0.02 + 0.020 * Math.sin(t * 0.65);
      p.earAlert = 0.12 * Math.sin(t * 1.05);
      p.tailLift = -0.02;
      p.tailWag = 0.02 * Math.sin(t * 0.85);
      // Forelegs: compact under chest (upper -0.36, carpal knee folded back +2.04)
      // Hindlegs: thigh folded FORWARD beside flank (upper -1.16), cannon folded neatly back underneath belly (+1.56)
      p.legUpper = [-0.36, -0.32, -1.16, -1.10];
      p.legLower = [2.04, 1.98, 1.56, 1.50];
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
  private autoTimer = 3.8;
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
    const dur = blendSec ?? (edge ? edge.blendSec : (target === 'resting' || this.current === 'resting' ? 1.05 : 0.45));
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
    this.autoTimer = 3.8;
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
