import {
  InsectsLab,
  type InsectAsciiMode,
  type InsectCamPreset,
  type InsectMotion,
  type InsectTimePreset,
  type InsectView,
  type InsectWeather,
} from './insectsLab';
import './workshop.css';

const canvas = document.querySelector<HTMLCanvasElement>('#skyCanvas');
if (!canvas) throw new Error('Missing #skyCanvas');

const statusChip = document.querySelector<HTMLSpanElement>('#statusChip');
const dnaBtn = document.querySelector<HTMLButtonElement>('#dnaBtn');
const viewBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-view]'));
const motionBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-motion]'));
const asciiBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-ascii]'));
const weatherBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-weather]'));
const timeBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-time]'));
const camBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-cam]'));

let lab: InsectsLab;
try {
  lab = new InsectsLab(canvas, (s) => {
    if (statusChip) {
      statusChip.textContent = `MEADOW INSECTS v2 · ${s.view.replace('_', ' ').toUpperCase()} · ${(s.pointCount / 1000).toFixed(1)}K PTS · ${s.fps} FPS`;
    }
  });
} catch (err) {
  if (statusChip) statusChip.textContent = `WEBGL ERR: ${err instanceof Error ? err.message : String(err)}`;
  throw err;
}

dnaBtn?.addEventListener('click', () => lab.shuffleDNA());

viewBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const v = (btn.dataset.view as InsectView) || 'peacock';
    lab.setView(v);
    viewBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

motionBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const m = (btn.dataset.motion as InsectMotion) || 'flutter';
    lab.setMotion(m);
    motionBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

asciiBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = (btn.dataset.ascii as InsectAsciiMode) || 'pixel';
    lab.setAsciiMode(mode);
    asciiBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

weatherBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const w = (btn.dataset.weather as InsectWeather) || 'clear';
    lab.setWeather(w);
    weatherBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

timeBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const t = (btn.dataset.time as InsectTimePreset) || 'noon';
    lab.setTimePreset(t);
    timeBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

camBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const c = (btn.dataset.cam as InsectCamPreset) || 'hero';
    lab.setCamPreset(c);
    camBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

lab.start();
