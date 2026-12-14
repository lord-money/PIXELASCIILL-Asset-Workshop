import {
  RobinLab,
  type RobinAsciiMode,
  type RobinBehavior,
  type RobinCamPreset,
  type RobinTimePreset,
  type RobinView,
  type RobinWeather,
} from './robinLab';
import './workshop.css';

const canvas = document.querySelector<HTMLCanvasElement>('#skyCanvas');
if (!canvas) throw new Error('Missing #skyCanvas');

const statusChip = document.querySelector<HTMLSpanElement>('#statusChip');
const dnaBtn = document.querySelector<HTMLButtonElement>('#dnaBtn');
const viewBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-view]'));
const behavBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-behav]'));
const asciiBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-ascii]'));
const weatherBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-weather]'));
const timeBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-time]'));
const camBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-cam]'));

let lab: RobinLab;
try {
  lab = new RobinLab(canvas, (s) => {
    if (statusChip) {
      statusChip.textContent = `EUROPEAN ROBIN v2 · ${s.view.replace('_', ' ').toUpperCase()} · ${(s.pointCount / 1000).toFixed(1)}K PTS · ${s.fps} FPS`;
    }
  });
} catch (err) {
  if (statusChip) statusChip.textContent = `WEBGL ERR: ${err instanceof Error ? err.message : String(err)}`;
  throw err;
}

dnaBtn?.addEventListener('click', () => lab.shuffleDNA());

viewBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const v = (btn.dataset.view as RobinView) || 'perched';
    lab.setView(v);
    viewBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

behavBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const bh = (btn.dataset.behav as RobinBehavior) || 'curious';
    lab.setBehavior(bh);
    behavBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

asciiBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = (btn.dataset.ascii as RobinAsciiMode) || 'pixel';
    lab.setAsciiMode(mode);
    asciiBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

weatherBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const w = (btn.dataset.weather as RobinWeather) || 'clear';
    lab.setWeather(w);
    weatherBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

timeBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const t = (btn.dataset.time as RobinTimePreset) || 'noon';
    lab.setTimePreset(t);
    timeBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

camBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const c = (btn.dataset.cam as RobinCamPreset) || 'hero';
    lab.setCamPreset(c);
    camBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

lab.start();
