import {
  RockLedgeMossLab,
  type RockLedgeMossAsciiMode,
  type RockLedgeMossCamPreset,
  type RockLedgeMossTimePreset,
  type RockLedgeMossView,
  type RockLedgeMossWeather,
} from './rockLedgeMossLab';
import './workshop.css';

const canvas = document.querySelector<HTMLCanvasElement>('#skyCanvas');
if (!canvas) throw new Error('Missing #skyCanvas');

const statusChip = document.querySelector<HTMLSpanElement>('#statusChip');
const dnaBtn = document.querySelector<HTMLButtonElement>('#dnaBtn');
const viewBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-view]'));
const asciiBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-ascii]'));
const cycleBtn = document.querySelector<HTMLButtonElement>('#cycleBtn');
const seasonBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-season]'));
const weatherBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-weather]'));
const timeBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-time]'));
const camBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-cam]'));
const bareBtn = document.querySelector<HTMLButtonElement>('#bareBtn');

function seasonName(phase: number): string {
  if (phase < 0.30) return 'SPRING SPORES';
  if (phase < 0.58) return 'EMERALD FRINGE';
  if (phase < 0.84) return 'AUTUMN BRONZE';
  return 'WINTER FROST';
}

const lab = new RockLedgeMossLab(canvas, (s) => {
  if (statusChip) {
    statusChip.textContent = `ROCK-LEDGE MOSS · ${s.view.toUpperCase()} · ${seasonName(s.seasonPhase)} · ${s.fps} FPS`;
  }
});

dnaBtn?.addEventListener('click', () => lab.shuffleDNA());

viewBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const v = (btn.dataset.view as RockLedgeMossView) || 'steps';
    lab.setView(v);
    viewBtns.forEach((b) => b.classList.toggle('active', b === btn));
    if (v === 'seepage') {
      cycleBtn?.classList.remove('active');
      seasonBtns.forEach((b) => b.classList.toggle('active', b.dataset.season === '0.22'));
    }
  });
});

asciiBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = (btn.dataset.ascii as RockLedgeMossAsciiMode) || 'pixel';
    lab.setAsciiMode(mode);
    asciiBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

cycleBtn?.addEventListener('click', () => {
  lab.toggleAutoCycle();
  cycleBtn.classList.toggle('active', lab.state.autoCycle);
  if (lab.state.autoCycle) seasonBtns.forEach((b) => b.classList.remove('active'));
});

seasonBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const phase = parseFloat(btn.dataset.season || '0.44');
    lab.setSeason(phase);
    cycleBtn?.classList.remove('active');
    seasonBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

weatherBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const w = (btn.dataset.weather as RockLedgeMossWeather) || 'clear';
    lab.setWeather(w);
    weatherBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

timeBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const t = (btn.dataset.time as RockLedgeMossTimePreset) || 'noon';
    lab.setTimePreset(t);
    timeBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

camBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const c = (btn.dataset.cam as RockLedgeMossCamPreset) || 'hero';
    lab.setCamPreset(c);
    camBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

bareBtn?.addEventListener('click', () => {
  lab.toggleFoliageOnly();
  bareBtn.classList.toggle('active', lab.state.foliageOnly);
});

lab.start();
