import {
  DeadwoodTimberLab,
  VARIANT_LABELS,
  type DeadwoodAsciiMode,
  type DeadwoodAssetView,
  type DeadwoodCamPreset,
  type DeadwoodTimePreset,
  type DeadwoodVariantIdx,
  type DeadwoodWeather,
} from './deadwoodTimberLab';
import './workshop.css';

const canvas = document.querySelector<HTMLCanvasElement>('#skyCanvas');
if (!canvas) throw new Error('Missing #skyCanvas');

const statusChip = document.querySelector<HTMLSpanElement>('#statusChip');
const dnaBtn = document.querySelector<HTMLButtonElement>('#dnaBtn');
const viewBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-view]'));
const varBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-variant]'));
const asciiBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-ascii]'));
const cycleBtn = document.querySelector<HTMLButtonElement>('#cycleBtn');
const seasonBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-season]'));
const weatherBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-weather]'));
const timeBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-time]'));
const camBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-cam]'));

function seasonName(phase: number): string {
  if (phase < 0.26) return 'SPRING';
  if (phase < 0.54) return 'SUMMER';
  if (phase < 0.80) return 'AUTUMN';
  return 'WINTER';
}

function syncVariantChips(view: DeadwoodAssetView, activeVar: DeadwoodVariantIdx): void {
  const labels = VARIANT_LABELS[view];
  varBtns.forEach((btn, idx) => {
    btn.textContent = labels[idx] || `Variant ${idx + 1}`;
    btn.classList.toggle('active', idx === activeVar);
  });
}

const lab = new DeadwoodTimberLab(canvas, (s) => {
  if (statusChip) {
    const vName = VARIANT_LABELS[s.view][s.variant].toUpperCase();
    statusChip.textContent = `DEADWOOD · ${vName} · ${seasonName(s.seasonPhase)} · ${s.fps} FPS`;
  }
});

syncVariantChips(lab.state.view, lab.state.variant);

dnaBtn?.addEventListener('click', () => {
  lab.shuffleDNA();
  syncVariantChips(lab.state.view, lab.state.variant);
});

viewBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const v = (btn.dataset.view as DeadwoodAssetView) || 'all';
    lab.setView(v);
    viewBtns.forEach((b) => b.classList.toggle('active', b === btn));
    syncVariantChips(v, lab.state.variant);
  });
});

varBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const idx = (parseInt(btn.dataset.variant || '0', 10) & 3) as DeadwoodVariantIdx;
    lab.setVariant(idx);
    syncVariantChips(lab.state.view, idx);
  });
});

asciiBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = (btn.dataset.ascii as DeadwoodAsciiMode) || 'pixel';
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
    const phase = parseFloat(btn.dataset.season || '0.38');
    lab.setSeason(phase);
    cycleBtn?.classList.remove('active');
    seasonBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

weatherBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const w = (btn.dataset.weather as DeadwoodWeather) || 'breeze';
    lab.setWeather(w);
    weatherBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

timeBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const t = (btn.dataset.time as DeadwoodTimePreset) || 'noon';
    lab.setTimePreset(t);
    timeBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

camBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const c = (btn.dataset.cam as DeadwoodCamPreset) || 'hero';
    lab.setCamPreset(c);
    camBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

lab.start();
