import {
  RedFoxLab,
  type RedFoxAsciiMode,
  type RedFoxCamPreset,
  type RedFoxTimePreset,
  type RedFoxView,
} from './redFoxLab';
import './workshop.css';

const canvas = document.querySelector<HTMLCanvasElement>('#skyCanvas');
if (!canvas) throw new Error('Missing #skyCanvas');

const statusChip = document.querySelector<HTMLSpanElement>('#statusChip');
const dnaBtn = document.querySelector<HTMLButtonElement>('#dnaBtn');
const viewBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-view]'));
const asciiBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-ascii]'));
const timeBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-time]'));
const camBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-cam]'));

let lab: RedFoxLab;
try {
  lab = new RedFoxLab(canvas, (s) => {
    if (statusChip) {
      const projTag = s.isOrtho ? 'ORTHO' : 'PORTRAIT';
      statusChip.textContent = `RED FOX v8 · ${s.dnaLabel} · ${projTag} · ${(s.pointCount / 1000).toFixed(1)}K PTS · ${s.fps} FPS`;
    }
    viewBtns.forEach((b) => b.classList.toggle('active', b.dataset.view === s.view));
  });
} catch (err) {
  if (statusChip) statusChip.textContent = `WEBGL ERR: ${err instanceof Error ? err.message : String(err)}`;
  throw err;
}

dnaBtn?.addEventListener('click', () => lab.shuffleDNA());

viewBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const v = (btn.dataset.view as RedFoxView) || 'vixen';
    lab.setView(v);
    viewBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

camBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const c = (btn.dataset.cam as RedFoxCamPreset) || 'faceFront';
    lab.setCamPreset(c);
    camBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

timeBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const t = (btn.dataset.time as RedFoxTimePreset) || 'studioGrey';
    lab.setTimePreset(t);
    timeBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

asciiBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = (btn.dataset.ascii as RedFoxAsciiMode) || 'pixel';
    lab.setAsciiMode(mode);
    asciiBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

lab.start();
