import {
  WeepingWillowLab,
  type WillowAgeStage,
  type WillowAsciiMode,
  type WillowCamPreset,
  type WillowTimePreset,
  type WillowWeather,
} from './weepingWillowLab';
import './workshop.css';

const canvas = document.querySelector<HTMLCanvasElement>('#skyCanvas');
if (!canvas) throw new Error('Missing #skyCanvas');

const statusChip = document.querySelector<HTMLSpanElement>('#statusChip');
const dnaBtn = document.querySelector<HTMLButtonElement>('#dnaBtn');
const ageBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-age]'));
const asciiBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-ascii]'));
const cycleBtn = document.querySelector<HTMLButtonElement>('#cycleBtn');
const seasonBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-season]'));
const weatherBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-weather]'));
const timeBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-time]'));
const camBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-cam]'));
const bareBtn = document.querySelector<HTMLButtonElement>('#bareBtn');

function seasonName(phase: number): string {
  if (phase < 0.25) return 'SPRING';
  if (phase < 0.52) return 'SUMMER';
  if (phase < 0.82) return 'AUTUMN';
  return 'WINTER';
}

const lab = new WeepingWillowLab(canvas, (s) => {
  if (statusChip) {
    statusChip.textContent = `WILLOW · ${s.age.toUpperCase()} · ${seasonName(s.seasonPhase)} · ${s.fps} FPS`;
  }
});

dnaBtn?.addEventListener('click', () => lab.shuffleDNA());

ageBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const age = (btn.dataset.age as WillowAgeStage) || 'mature';
    lab.setAge(age);
    ageBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

asciiBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = (btn.dataset.ascii as WillowAsciiMode) || 'pixel';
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
    const phase = parseFloat(btn.dataset.season || '0.40');
    lab.setSeason(phase);
    cycleBtn?.classList.remove('active');
    seasonBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

weatherBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const w = (btn.dataset.weather as WillowWeather) || 'breeze';
    lab.setWeather(w);
    weatherBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

timeBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const t = (btn.dataset.time as WillowTimePreset) || 'noon';
    lab.setTimePreset(t);
    timeBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

camBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const c = (btn.dataset.cam as WillowCamPreset) || 'hero';
    lab.setCamPreset(c);
    camBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

bareBtn?.addEventListener('click', () => {
  lab.toggleBareSkeleton();
  bareBtn.classList.toggle('active', lab.state.bareSkeleton);
});

lab.start();
