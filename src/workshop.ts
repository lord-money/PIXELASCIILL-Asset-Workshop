import {
  SkyDomeLab,
  type AsciiDensity,
  type SeasonId,
  type WeatherScenario,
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
const weatherBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-weather]'));
const lightningBtn = document.querySelector<HTMLButtonElement>('#lightningBtn');
const shuffleBtn = document.querySelector<HTMLButtonElement>('#shuffleBtn');
const lookRainbowBtn = document.querySelector<HTMLButtonElement>('#lookRainbowBtn');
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

function syncSeasonButtons(season: SeasonId): void {
  seasonBtns.forEach((b) => b.classList.toggle('active', Number(b.dataset.season) === season));
}

weatherBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const scenario = (btn.dataset.weather as WeatherScenario) || 'clear';
    sky.setWeatherScenario(scenario);
    weatherBtns.forEach((b) => b.classList.toggle('active', b === btn));
    syncSeasonButtons(sky.state.season);
  });
});

lightningBtn?.addEventListener('click', () => {
  sky.triggerLightning();
});

shuffleBtn?.addEventListener('click', () => {
  sky.shuffleClouds();
});

lookRainbowBtn?.addEventListener('click', () => {
  sky.lookAtRainbow();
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
    const hrs = parseFloat(btn.dataset.time || '16.65');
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
    syncSeasonButtons(sky.state.season);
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
