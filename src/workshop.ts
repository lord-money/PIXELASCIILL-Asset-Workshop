import {
  SkyDomeLab,
  type AsciiDensity,
  type SeasonId,
} from './skyDomeLab';
import './workshop.css';

function formatClock(hours: number): string {
  const wrapped = ((hours % 24) + 24) % 24;
  const h = Math.floor(wrapped);
  const m = Math.floor((wrapped - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

const canvas = document.querySelector<HTMLCanvasElement>('#skyCanvas');
if (!canvas) throw new Error('Missing #skyCanvas');

const statusChip = document.querySelector<HTMLSpanElement>('#statusChip');
const timeBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-time]'));
const speedBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-speed]'));
const seasonBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-season]'));
const densityBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-density]'));

const sky = new SkyDomeLab(canvas, (s) => {
  if (statusChip) {
    statusChip.textContent = `${formatClock(s.timeOfDay)} · ${s.phaseLabel} · ${s.fps}`;
  }
});

timeBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const hrs = parseFloat(btn.dataset.time || '12');
    sky.setTimePreset(hrs);
    timeBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

speedBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    sky.state.timeSpeed = parseFloat(btn.dataset.speed || '0');
    speedBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

seasonBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    sky.state.season = Number(btn.dataset.season || '0') as SeasonId;
    seasonBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

densityBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    sky.state.density = (btn.dataset.density as AsciiDensity) || 'cinema';
    densityBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

sky.start();
