import { EmeraldMeadowSkyLab, type SeasonId, type WeatherMode } from './emeraldMeadowSkyLab';
import { HmashStudioIntro } from './studioIntro';
import './workshop.css';

const SEASON_NAMES = ['SPRING', 'SUMMER', 'AUTUMN', 'WINTER'] as const;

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
const tabEmBtn = document.querySelector<HTMLButtonElement>('#tabEmBtn');
const tabIntroBtn = document.querySelector<HTMLButtonElement>('#tabIntroBtn');
const togglePanelBtn = document.querySelector<HTMLButtonElement>('#togglePanelBtn');

const skyLab = new EmeraldMeadowSkyLab(stageCanvas, (s) => {
  const clock = formatClock(s.timeOfDay);
  if (timeVal) timeVal.textContent = clock;
  if (timeSlider && document.activeElement !== timeSlider) {
    timeSlider.value = s.timeOfDay.toFixed(2);
  }
  if (statusMeta) {
    statusMeta.textContent = `${clock} | ${SEASON_NAMES[s.season]} | ${s.activeWeatherLabel.toUpperCase()} | ${s.fps} FPS`;
  }
});

let intro: HmashStudioIntro | null = null;
let activeTab: 'em' | 'intro' = 'em';

function switchTab(next: 'em' | 'intro'): void {
  activeTab = next;
  const isEm = next === 'em';
  stageCanvas?.classList.toggle('hidden', !isEm);
  introCanvas?.classList.toggle('hidden', isEm);
  controlPanel?.classList.toggle('hidden', !isEm || !togglePanelBtn?.classList.contains('active'));
  introControls?.classList.toggle('hidden', isEm);
  togglePanelBtn?.classList.toggle('hidden', !isEm);
  tabEmBtn?.classList.toggle('active', isEm);
  tabIntroBtn?.classList.toggle('active', !isEm);

  if (isEm) {
    skyLab.start();
  } else {
    skyLab.stop();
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

timeSlider?.addEventListener('input', () => {
  skyLab.state.timeOfDay = parseFloat(timeSlider.value);
  if (timeVal) timeVal.textContent = formatClock(skyLab.state.timeOfDay);
});

windSlider?.addEventListener('input', () => {
  skyLab.state.windStrength = parseFloat(windSlider.value);
  if (windVal) windVal.textContent = `${Math.round(skyLab.state.windStrength * 100)}%`;
});

document.querySelectorAll<HTMLButtonElement>('button[data-speed]').forEach((btn) => {
  btn.addEventListener('click', () => {
    skyLab.state.timeSpeed = parseFloat(btn.dataset.speed || '0');
    document.querySelectorAll<HTMLButtonElement>('button[data-speed]').forEach((b) =>
      b.classList.toggle('active', b === btn)
    );
  });
});

document.querySelectorAll<HTMLButtonElement>('#weatherGroup button').forEach((btn) => {
  btn.addEventListener('click', () => {
    skyLab.state.weather = (btn.dataset.weather as WeatherMode) || 'auto';
    document.querySelectorAll<HTMLButtonElement>('#weatherGroup button').forEach((b) =>
      b.classList.toggle('active', b === btn)
    );
  });
});

document.querySelectorAll<HTMLButtonElement>('#seasonGroup button').forEach((btn) => {
  btn.addEventListener('click', () => {
    skyLab.state.season = Number(btn.dataset.season || '0') as SeasonId;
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

skyLab.start();
