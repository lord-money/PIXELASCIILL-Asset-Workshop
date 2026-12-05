import {
  EmeraldMeadowEngine,
  type CameraPreset,
  type WeatherMode,
} from './emeraldMeadowEngine';
import { HmashStudioIntro } from './studioIntro';
import './workshop.css';

function formatClock(hours: number): string {
  const wrapped = ((hours % 24) + 24) % 24;
  const h = Math.floor(wrapped);
  const m = Math.floor((wrapped - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

const stageCanvas = document.querySelector<HTMLCanvasElement>('#stageCanvas');
const introCanvas = document.querySelector<HTMLCanvasElement>('#introCanvas');
if (!stageCanvas || !introCanvas) {
  throw new Error('Missing workshop canvases');
}

const statusMeta = document.querySelector<HTMLDivElement>('#statusMeta');
const timeSlider = document.querySelector<HTMLInputElement>('#timeSlider');
const timeVal = document.querySelector<HTMLSpanElement>('#timeVal');
const windSlider = document.querySelector<HTMLInputElement>('#windSlider');
const windVal = document.querySelector<HTMLSpanElement>('#windVal');
const controlPanel = document.querySelector<HTMLElement>('#controlPanel');
const introControls = document.querySelector<HTMLElement>('#introControls');
const joyPad = document.querySelector<HTMLDivElement>('#joyPad');
const joyKnob = document.querySelector<HTMLDivElement>('#joyKnob');
const tabEmBtn = document.querySelector<HTMLButtonElement>('#tabEmBtn');
const tabIntroBtn = document.querySelector<HTMLButtonElement>('#tabIntroBtn');
const togglePanelBtn = document.querySelector<HTMLButtonElement>('#togglePanelBtn');

const engine = new EmeraldMeadowEngine(stageCanvas, (s) => {
  const clock = formatClock(s.timeOfDay);
  if (timeVal) timeVal.textContent = clock;
  if (timeSlider && document.activeElement !== timeSlider) {
    timeSlider.value = s.timeOfDay.toFixed(2);
  }
  if (statusMeta) {
    statusMeta.textContent = `${clock} | ${s.activeSeasonLabel.toUpperCase()} | ${s.activeWeatherLabel.toUpperCase()} | ${s.fps} FPS`;
  }
});

let intro: HmashStudioIntro | null = null;
let activeTab: 'em' | 'intro' = 'em';

function switchTab(next: 'em' | 'intro'): void {
  activeTab = next;
  const isEm = next === 'em';
  stageCanvas?.classList.toggle('hidden', !isEm);
  introCanvas?.classList.toggle('hidden', isEm);
  joyPad?.classList.toggle('hidden', !isEm);
  controlPanel?.classList.toggle('hidden', !isEm || !togglePanelBtn?.classList.contains('active'));
  introControls?.classList.toggle('hidden', isEm);
  togglePanelBtn?.classList.toggle('hidden', !isEm);
  tabEmBtn?.classList.toggle('active', isEm);
  tabIntroBtn?.classList.toggle('active', !isEm);

  if (isEm) {
    engine.start();
  } else {
    engine.stop();
    if (!intro && introCanvas) {
      intro = new HmashStudioIntro(introCanvas);
      intro.start();
    } else {
      intro?.replay();
    }
  }
}

tabEmBtn?.addEventListener('click', () => switchTab('em'));
tabIntroBtn?.addEventListener('click', () => switchTab('intro'));

togglePanelBtn?.addEventListener('click', () => {
  if (activeTab !== 'em') return;
  const nextVisible = !togglePanelBtn.classList.contains('active');
  togglePanelBtn.classList.toggle('active', nextVisible);
  controlPanel?.classList.toggle('hidden', !nextVisible);
});

// Touch virtual thumbstick for mobile walking through Emerald Meadow
if (joyPad && joyKnob) {
  let joyPointerId: number | null = null;
  const updateJoy = (clientX: number, clientY: number) => {
    const rect = joyPad.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const maxR = rect.width * 0.36;
    let dx = (clientX - cx) / maxR;
    let dy = (cy - clientY) / maxR;
    const m = Math.hypot(dx, dy);
    if (m > 1) { dx /= m; dy /= m; }
    engine.joyX = dx;
    engine.joyY = dy;
    joyKnob.style.transform = `translate(${dx * maxR}px, ${-dy * maxR}px)`;
  };
  joyPad.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    joyPointerId = e.pointerId;
    joyPad.setPointerCapture(e.pointerId);
    updateJoy(e.clientX, e.clientY);
  });
  joyPad.addEventListener('pointermove', (e) => {
    if (e.pointerId !== joyPointerId) return;
    e.stopPropagation();
    updateJoy(e.clientX, e.clientY);
  });
  const resetJoy = (e: PointerEvent) => {
    if (e.pointerId !== joyPointerId) return;
    joyPointerId = null;
    engine.joyX = 0;
    engine.joyY = 0;
    joyKnob.style.transform = 'translate(0px, 0px)';
  };
  joyPad.addEventListener('pointerup', resetJoy);
  joyPad.addEventListener('pointercancel', resetJoy);
}

timeSlider?.addEventListener('input', () => {
  engine.state.timeOfDay = parseFloat(timeSlider.value);
  if (timeVal) timeVal.textContent = formatClock(engine.state.timeOfDay);
});

windSlider?.addEventListener('input', () => {
  engine.state.windStrength = parseFloat(windSlider.value);
  if (windVal) windVal.textContent = `${Math.round(engine.state.windStrength * 100)}%`;
});

document.querySelectorAll<HTMLButtonElement>('button[data-speed]').forEach((btn) => {
  btn.addEventListener('click', () => {
    engine.state.timeSpeed = parseFloat(btn.dataset.speed || '0');
    document.querySelectorAll<HTMLButtonElement>('button[data-speed]').forEach((b) =>
      b.classList.toggle('active', b === btn)
    );
  });
});

document.querySelectorAll<HTMLButtonElement>('#presetGroup button').forEach((btn) => {
  btn.addEventListener('click', () => {
    engine.setPreset((btn.dataset.preset as CameraPreset) || 'overlook');
    document.querySelectorAll<HTMLButtonElement>('#presetGroup button').forEach((b) =>
      b.classList.toggle('active', b === btn)
    );
  });
});

document.querySelectorAll<HTMLButtonElement>('#weatherGroup button').forEach((btn) => {
  btn.addEventListener('click', () => {
    engine.state.weather = (btn.dataset.weather as WeatherMode) || 'auto';
    document.querySelectorAll<HTMLButtonElement>('#weatherGroup button').forEach((b) =>
      b.classList.toggle('active', b === btn)
    );
  });
});

document.querySelectorAll<HTMLButtonElement>('#seasonGroup button').forEach((btn) => {
  btn.addEventListener('click', () => {
    const val = btn.dataset.season || '0.35';
    if (val === 'auto') {
      engine.state.seasonAuto = true;
    } else {
      engine.state.seasonAuto = false;
      engine.state.seasonPhase = parseFloat(val);
    }
    document.querySelectorAll<HTMLButtonElement>('#seasonGroup button').forEach((b) =>
      b.classList.toggle('active', b === btn)
    );
  });
});

introCanvas.addEventListener('click', () => intro?.replay());
document.querySelector<HTMLButtonElement>('#replayBtn')?.addEventListener('click', (e) => {
  e.stopPropagation();
  intro?.replay();
});
const cycleBtn = document.querySelector<HTMLButtonElement>('#cycleBtn');
cycleBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!intro) return;
  const next = !intro.isFullExitCycle();
  intro.setFullExitCycle(next);
  cycleBtn.classList.toggle('active', next);
  cycleBtn.textContent = next ? 'Loop + Fade' : 'Full Intro';
});

engine.start();
