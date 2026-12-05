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
const lightningBtn = document.querySelector<HTMLButtonElement>('#lightningBtn');
const stormBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-storm]'));
const shuffleBtn = document.querySelector<HTMLButtonElement>('#shuffleBtn');
const cumulusBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-cumulus]'));
const cirrusBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-cirrus]'));
const meteorBtn = document.querySelector<HTMLButtonElement>('#meteorBtn');
const milkyBtn = document.querySelector<HTMLButtonElement>('#milkyBtn');
const lookMwBtn = document.querySelector<HTMLButtonElement>('#lookMwBtn');
const lookMoonBtn = document.querySelector<HTMLButtonElement>('#lookMoonBtn');
const lookSunBtn = document.querySelector<HTMLButtonElement>('#lookSunBtn');
const haloBtn = document.querySelector<HTMLButtonElement>('#haloBtn');
const raysBtn = document.querySelector<HTMLButtonElement>('#raysBtn');
const phaseBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-phase]'));
const timeBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-time]'));
const speedBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-speed]'));
const seasonBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-season]'));
const densityBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-density]'));
const zoomBtn = document.querySelector<HTMLButtonElement>('#zoomBtn');

const sky = new SkyDomeLab(canvas, (s) => {
  if (statusChip) {
    statusChip.textContent = `${formatClock(s.timeOfDay)} · ${s.phaseLabel} · ${s.fps}`;
  }
});

lightningBtn?.addEventListener('click', () => {
  sky.triggerLightning();
  // Highlight Storm chip if auto-raised from Fair
  stormBtns.forEach((b) => {
    const v = parseFloat(b.dataset.storm || '0');
    b.classList.toggle('active', Math.abs(v - sky.state.stormLevel) < 0.05);
  });
});

stormBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    sky.state.stormLevel = parseFloat(btn.dataset.storm || '0');
    stormBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

shuffleBtn?.addEventListener('click', () => {
  sky.shuffleClouds();
});

cumulusBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    sky.state.cumulusCoverage = parseFloat(btn.dataset.cumulus || '0.62');
    cumulusBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

cirrusBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    sky.state.cirrusCoverage = parseFloat(btn.dataset.cirrus || '0.55');
    cirrusBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

meteorBtn?.addEventListener('click', () => {
  sky.triggerMeteor();
});

milkyBtn?.addEventListener('click', () => {
  sky.state.milkyWay = !sky.state.milkyWay;
  milkyBtn.classList.toggle('active', sky.state.milkyWay);
});

lookMwBtn?.addEventListener('click', () => {
  sky.lookAtMilkyWay();
});

lookMoonBtn?.addEventListener('click', () => {
  sky.lookAtMoon();
});

lookSunBtn?.addEventListener('click', () => {
  sky.lookAtSun();
});

haloBtn?.addEventListener('click', () => {
  sky.state.lunarHalo = !sky.state.lunarHalo;
  haloBtn.classList.toggle('active', sky.state.lunarHalo);
});

raysBtn?.addEventListener('click', () => {
  sky.state.godRays = !sky.state.godRays;
  raysBtn.classList.toggle('active', sky.state.godRays);
});

phaseBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const p = parseFloat(btn.dataset.phase || '0.14');
    sky.setMoonPhase(p);
    phaseBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

timeBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const hrs = parseFloat(btn.dataset.time || '15.85');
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
    sky.state.density = (btn.dataset.density as AsciiDensity) || 'pixel';
    densityBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

zoomBtn?.addEventListener('click', () => {
  const next = sky.state.zoom === 1 ? 4 : 1;
  sky.state.zoom = next;
  zoomBtn.classList.toggle('active', next === 4);
  zoomBtn.textContent = next === 4 ? 'Zoom 1x' : 'Zoom 4x';
});

sky.start();
