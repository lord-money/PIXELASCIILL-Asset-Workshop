// PIXELASCIILL Asset Workshop — Red Deer (Cervus elaphus) v12 7-State Animation Engine
// Exact 1:1 Behavioral FSM (7 States · 11 Transitions) + Biomechanical Procedural Pose Solver:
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
    { trigger: 'finds_grass', label: 'Finds grass', to: 'grazing', blendSec: 0.72, autoWeight: 0.52 },
    { trigger: 'detects_sound', label: 'Detects sound', to: 'alert', blendSec: 0.22, autoWeight: 0.48 },
  ],
  grazing: [
    { trigger: 'finishes_feeding', label: 'Finishes feeding', to: 'idle', blendSec: 0.65, autoWeight: 1.0 },
  ],
  alert: [
    { trigger: 'investigates', label: 'Investigates', to: 'walking', blendSec: 0.34, autoWeight: 0.40 },
    { trigger: 'detects_danger', label: 'Detects danger', to: 'fleeing', blendSec: 0.18, autoWeight: 0.25 },
    { trigger: 'feels_safe', label: 'Feels safe', to: 'resting', blendSec: 1.05, autoWeight: 0.35 },
  ],
  walking: [
    { trigger: 'stops', label: 'Stops', to: 'idle', blendSec: 0.42, autoWeight: 0.50 },
    { trigger: 'threat_approaches', label: 'Threat approaches', to: 'running', blendSec: 0.24, autoWeight: 0.50 },
  ],
  running: [
    { trigger: 'escapes', label: 'Escapes', to: 'fleeing', blendSec: 0.20, autoWeight: 1.0 },
  ],
  fleeing: [
    { trigger: 'reaches_safety', label: 'Reaches safety', to: 'alert', blendSec: 0.40, autoWeight: 1.0 },
  ],
  resting: [
    { trigger: 'wakes_up', label: 'Wakes up', to: 'idle', blendSec: 0.96, autoWeight: 1.0 },
  ],
};

const AUTO_DWELL_SEC: Record<DeerAnimState, [number, number]> = {
  idle: [3.2, 5.2],
  grazing: [4.8, 7.2],
  alert: [2.2, 3.6],
  walking: [4.0, 6.2],
  running: [2.4, 3.6],
  fleeing: [3.2, 4.8],
  resting: [5.2, 7.8],
};

/**
 * GPU-ready biomechanical rig pose (model-space right-handed coordinates: +Z forward, +Y up).
 * Rotation sign conventions match RED_DEER_VS rotX/rotY/rotZ:
 *   - Neck/head rotX(+): tilts forward/down (grazing); rotX(-): raises up/back (alert)
 *   - Leg upper/lower rotX(-): swings hoof forward (+Z); rotX(+): swings hoof backward (-Z)
 *   - Tail rotX(+): lifts tail backward & up (alert/fleeing alarm flag)
 */
export interface DeerPose {
  bodyOffset: [number, number, number]; // [x, y, z] COM translation in meters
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
  earAlert: number;                     // +1 perked forward (Alert), -1 pinned back (Fleeing)
  tailLift: number;                     // + raised flag (Alert/Fleeing), 0 relaxed
  tailWag: number;
  // Per-leg [FL, FR, BL, BR]: upper shoulder/hip swing & lower carpal-knee/hock bend
  legUpper: [number, number, number, number];
  legLower: [number, number, number, number];
  legFold: number;                      // 0 = standing/moving, 1 = bedded down (Resting)
}

export function createNeutralPose(): DeerPose {
  return {
    bodyOffset: [0, 0, 0],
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

function smoothstep01(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

export function blendDeerPose(a: DeerPose, b: DeerPose, t: number): DeerPose {
  return {
    bodyOffset: [
      lerp(a.bodyOffset[0], b.bodyOffset[0], t),
      lerp(a.bodyOffset[1], b.bodyOffset[1], t),
      lerp(a.bodyOffset[2], b.bodyOffset[2], t),
    ],
    bodyYaw: lerp(a.bodyYaw, b.bodyYaw, t),
    bodyPitch: lerp(a.bodyPitch, b.bodyPitch, t),
    bodyRoll: lerp(a.bodyRoll, b.bodyRoll, t),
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
      lerp(a.legUpper[0], b.legUpper[0], t),
      lerp(a.legUpper[1], b.legUpper[1], t),
      lerp(a.legUpper[2], b.legUpper[2], t),
      lerp(a.legUpper[3], b.legUpper[3], t),
    ],
    legLower: [
      lerp(a.legLower[0], b.legLower[0], t),
      lerp(a.legLower[1], b.legLower[1], t),
      lerp(a.legLower[2], b.legLower[2], t),
      lerp(a.legLower[3], b.legLower[3], t),
    ],
    legFold: lerp(a.legFold, b.legFold, t),
  };
}

/**
 * Evaluates a single behavioral state's procedural pose at local state time `t` (sec).
 * `sc` scales vertical offsets & cadence cleanly across Royal Stag (~1.0), Hind (0.90), and Fawn (0.62).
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
      // Calm standing meadow posture: slow deep breathing, gentle head scanning, rare crisp tail flick
      p.breath = 0.011 * Math.sin(t * 1.85);
      p.bodyOffset = [0, 0.004 * sc * Math.sin(t * 0.92), 0];
      p.bodyRoll = 0.012 * Math.sin(t * 0.48);
      p.neckPitch = 0.025 + 0.026 * Math.sin(t * 0.62);
      p.neckYaw = 0.085 * Math.sin(t * 0.36);
      p.headYaw = (isStag ? 0.16 : 0.04) + 0.14 * Math.sin(t * 0.52 + 0.4) + 0.045 * Math.sin(t * 1.18);
      p.headPitch = 0.015 + 0.032 * Math.sin(t * 0.78);
      p.earAlert = 0.15 * Math.sin(t * 1.35);
      const flickBurst = Math.pow(Math.max(0, Math.sin(t * 0.72)), 20);
      p.tailLift = 0.03 + 0.14 * flickBurst;
      p.tailWag = 0.34 * flickBurst * Math.sin(t * 22.0);
      break;
    }

    case 'grazing': {
      // Deep meadow-grass feeding reach: neck sweeps down smoothly, rhythmic nibble bob, hooves planted firmly
      const nibble = Math.sin(t * 5.6) * 0.038 + Math.sin(t * 2.1) * 0.028;
      const sweep = Math.sin(t * 0.64);
      const slowShift = Math.sin(t * 0.42);
      p.breath = 0.010 * Math.sin(t * 1.9);
      p.bodyOffset = [0, 0.016 * sc + 0.004 * sc * Math.sin(t * 1.9), 0];
      p.bodyPitch = 0.032;
      p.bodyRoll = 0.014 * sweep;
      // Full biological neck arch reaching grass (~0.14-0.20 m muzzle height, hooves anchored >= 0)
      p.neckPitch = (isStag ? 1.66 : 1.56) + nibble;
      p.neckYaw = 0.22 * sweep;
      p.neckRoll = 0.045 * sweep;
      p.headPitch = 0.24 + nibble * 1.35;
      p.headYaw = 0.12 * Math.sin(t * 1.3);
      p.earAlert = -0.22 + 0.08 * Math.sin(t * 1.1);
      p.tailLift = 0.04;
      p.tailWag = 0.10 * Math.sin(t * 2.6);
      // Natural grazing stance: one foreleg slightly ahead, opposite slightly back
      p.legUpper = [-0.11 - 0.03 * slowShift, 0.08 + 0.025 * slowShift, 0.03, -0.03];
      p.legLower = [0.05, 0.06, -0.04, -0.04];
      break;
    }

    case 'alert': {
      // Vigilant freeze on Detecting Sound / Reaching Safety: tall proud neck, locked ears, quick breath, flagged tail
      const lookSnap = Math.tanh(Math.sin(t * 0.68) * 2.8);
      p.breath = 0.017 * Math.sin(t * 4.2);
      p.bodyOffset = [0, 0.014 * sc, 0];
      p.bodyPitch = -0.036;
      p.neckPitch = -0.14 + 0.014 * Math.sin(t * 2.1);
      p.neckYaw = 0.10 * lookSnap;
      p.headYaw = (isStag ? 0.22 : 0.12) + 0.24 * lookSnap;
      p.headPitch = 0.06 + 0.018 * Math.sin(t * 1.7);
      p.earAlert = 0.95; // Ears cupped rigidly forward toward sound
      p.tailLift = 0.42 + 0.06 * Math.sin(t * 3.8);
      p.tailWag = 0.05 * Math.sin(t * 6.0);
      p.legUpper = [-0.04, 0.04, 0.04, -0.04];
      p.legLower = [0.02, 0.02, -0.03, -0.03];
      break;
    }

    case 'walking': {
      // True 4-beat lateral cervid walk: LH (0.00) -> LF (0.25) -> RH (0.50) -> RF (0.75)
      const freq = 0.96 * invSqrtSc;
      const phases = [0.25, 0.75, 0.0, 0.5]; // [FL, FR, BL, BR]
      const stride = t * freq * tau;

      for (let i = 0; i < 4; i++) {
        const c = (t * freq + phases[i]) * tau;
        const isFront = i < 2;
        // Swing forward = negative rotX, push backward = positive rotX
        p.legUpper[i] = -Math.sin(c) * (isFront ? 0.32 : 0.30);
        // Knee/hock bends smoothly ONLY during the forward recovery swing (cos(c) > 0)!
        const lift = Math.max(0, Math.cos(c));
        const liftCurve = lift * lift * (3 - 2 * lift);
        p.legLower[i] = isFront ? (0.48 * liftCurve) : (-0.42 * liftCurve);
      }

      p.breath = 0.013 * Math.sin(t * 2.6);
      p.bodyOffset = [0, (0.018 + 0.020 * Math.abs(Math.sin(stride))) * sc, 0];
      p.bodyPitch = 0.022 * Math.sin(stride * 2.0);
      p.bodyRoll = 0.028 * Math.sin(stride);
      // Graceful walking head/neck counterbalance nod
      p.neckPitch = 0.08 + 0.055 * Math.sin(stride * 2.0 - 0.55);
      p.neckYaw = 0.065 * Math.sin(stride);
      p.headPitch = -0.045 * Math.sin(stride * 2.0 - 0.55);
      p.headYaw = 0.06 * Math.sin(t * 0.75);
      p.earAlert = 0.35 + 0.12 * Math.sin(stride);
      p.tailLift = 0.14 + 0.04 * Math.sin(stride * 2.0);
      p.tailWag = 0.12 * Math.sin(stride);
      break;
    }

    case 'running': {
      // Energetic canter / driving escape stride (asymmetric lead-leg pairing + elastic suspension)
      const freq = 1.92 * invSqrtSc;
      const phases = [0.40, 0.56, 0.0, 0.16]; // [FL, FR, BL, BR]
      const g = t * freq * tau;

      for (let i = 0; i < 4; i++) {
        const c = (t * freq + phases[i]) * tau;
        const isFront = i < 2;
        p.legUpper[i] = -Math.sin(c) * (isFront ? 0.56 : 0.58);
        const swingLift = Math.max(0, Math.cos(c - 0.22));
        p.legLower[i] = isFront ? (0.82 * swingLift) : (-0.70 * swingLift);
      }

      const susp = Math.max(0, Math.sin(g - 0.25));
      p.breath = 0.020 * Math.sin(g);
      p.bodyOffset = [0, (0.028 + 0.115 * susp) * sc, 0.03 * sc * Math.cos(g)];
      p.bodyPitch = -0.095 * Math.cos(g);
      p.bodyRoll = 0.025 * Math.sin(g);
      p.spineFlex = 0.58 * Math.sin(g);
      p.neckPitch = 0.16 + 0.09 * Math.sin(g - 0.6);
      p.headPitch = -0.14 - 0.05 * Math.sin(g - 0.6);
      p.earAlert = -0.35;
      p.tailLift = 0.58 + 0.10 * Math.sin(g);
      p.tailWag = 0.08 * Math.sin(g * 1.5);
      break;
    }

    case 'fleeing': {
      // Full high-speed rotary gallop + periodic deer bounding leap!
      const freq = 2.58 * invSqrtSc;
      const phases = [0.46, 0.55, 0.0, 0.09]; // Tight paired rotary gallop
      const g = t * freq * tau;

      for (let i = 0; i < 4; i++) {
        const c = (t * freq + phases[i]) * tau;
        const isFront = i < 2;
        p.legUpper[i] = -Math.sin(c) * (isFront ? 0.74 : 0.76);
        const tuck = Math.max(0, Math.cos(c - 0.30));
        p.legLower[i] = isFront ? (1.06 * tuck) : (-0.88 * tuck);
      }

      const flight = Math.max(0, Math.sin(g - 0.18));
      const boundSurge = 0.065 * Math.pow(Math.max(0, Math.sin(t * 1.35)), 4);
      p.breath = 0.026 * Math.sin(g);
      p.bodyOffset = [0, (0.042 + 0.175 * flight + boundSurge) * sc, 0.055 * sc * Math.cos(g)];
      p.bodyPitch = -0.145 * Math.cos(g) - 0.03;
      p.bodyRoll = 0.032 * Math.sin(g);
      p.spineFlex = 0.95 * Math.sin(g);
      // Real Cervus elaphus flight posture: neck stretched forward, nose level / antlers laid back!
      p.neckPitch = 0.22 + 0.09 * Math.sin(g - 0.55);
      p.headPitch = -0.24 - 0.06 * Math.sin(g - 0.55);
      p.earAlert = -0.92; // Ears pinned tightly back
      p.tailLift = 0.94 + 0.10 * Math.sin(g * 1.2); // High alarm tail flag
      p.tailWag = 0.07 * Math.sin(g * 2.0);
      break;
    }

    case 'resting': {
      // Authentic bedded-down Cervus elaphus posture: sternum flush on meadow bed,
      // forelegs folded back neatly beneath brisket, hind cannons tucked forward beneath flank!
      p.breath = 0.015 * Math.sin(t * 1.28);
      p.bodyOffset = [0, -0.685 * sc + 0.005 * sc * Math.sin(t * 1.28), 0];
      p.bodyPitch = -0.022;
      p.bodyRoll = 0.048 + 0.008 * Math.sin(t * 0.55); // Slight cozy lean onto one side
      p.neckPitch = 0.07 + 0.026 * Math.sin(t * 0.58);
      p.neckYaw = 0.16 * Math.sin(t * 0.26);
      p.headYaw = (isStag ? 0.18 : 0.10) + 0.14 * Math.sin(t * 0.34 + 0.8);
      p.headPitch = -0.02 + 0.024 * Math.sin(t * 0.65);
      p.earAlert = 0.10 * Math.sin(t * 1.05);
      p.tailLift = -0.05;
      p.tailWag = 0.02 * Math.sin(t * 0.9);
      // Forelegs: upper forward (-0.86), lower folded sharply back (+2.24) under chest
      // Hindlegs: upper back (+0.78), lower folded sharply forward (-1.92) under flank/belly
      p.legUpper = [-0.88, -0.80, 0.78, 0.72];
      p.legLower = [2.26, 2.20, -1.94, -1.88];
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
    const dur = blendSec ?? (edge ? edge.blendSec : (target === 'resting' || this.current === 'resting' ? 0.95 : 0.45));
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

  /**
   * Advances FSM by `dt` seconds and returns the smoothly blended pose plus whether an
   * automatic state transition occurred this frame (for live HUD sync).
   */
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
    return { pose: blendDeerPose(prevPose, currPose, alpha), transitioned };
  }
}
