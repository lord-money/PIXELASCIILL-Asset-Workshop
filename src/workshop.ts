import {
  WildDogRoseLab,
  type DogRoseAsciiMode,
  type DogRoseCamPreset,
  type DogRoseTimePreset,
  type DogRoseView,
  type DogRoseWeather,
} from './wildDogRoseLab';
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
  if (phase < 0.21) return 'SPRING BUDS';
  if (phase < 0.49) return 'JUNE ROSE';
  if (phase < 0.65) return 'LATE SUMMER';
  if (phase < 0.87) return 'AUTUMN HIPS';
  return 'WINTER HIPS';
}

const lab = new WildDogRoseLab(canvas, (s) => {
  if (statusChip) {
    statusChip.textContent = `DOG ROSE · ${s.view.toUpperCase()} · ${seasonName(s.seasonPhase)} · ${s.fps} FPS`;
  }
});

dnaBtn?.addEventListener('click', () => lab.shuffleDNA());

viewBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const v = (btn.dataset.view as DogRoseView) || 'meadow';
    lab.setView(v);
    viewBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

asciiBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = (btn.dataset.ascii as DogRoseAsciiMode) || 'pixel';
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
    const phase = parseFloat(btn.dataset.season || '0.34');
    lab.setSeason(phase);
    cycleBtn?.classList.remove('active');
    seasonBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

weatherBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const w = (btn.dataset.weather as DogRoseWeather) || 'breeze';
    lab.setWeather(w);
    weatherBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

timeBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const t = (btn.dataset.time as DogRoseTimePreset) || 'noon';
    lab.setTimePreset(t);
    timeBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

camBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const c = (btn.dataset.cam as DogRoseCamPreset) || 'hero';
    lab.setCamPreset(c);
    camBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

bareBtn?.addEventListener('click', () => {
  lab.toggleBareSkeleton();
  bareBtn.classList.toggle('active', lab.state.bareSkeleton);
});

lab.start();
