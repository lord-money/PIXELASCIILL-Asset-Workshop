import {
  SilverBirchBotanyLab,
  type BirchSeasonPreset,
  type BirchSpecimenView,
} from './silverBirchBotanyLab';
import './workshop.css';

const canvas = document.querySelector<HTMLCanvasElement>('#skyCanvas');
if (!canvas) throw new Error('Missing #skyCanvas');

const statusChip = document.querySelector<HTMLSpanElement>('#statusChip');
const viewBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-view]'));
const seasonBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-season]'));
const spinBtn = document.querySelector<HTMLButtonElement>('#spinBtn');

const lab = new SilverBirchBotanyLab(canvas, (s) => {
  if (statusChip) {
    statusChip.textContent = `BIRCH BOTANY · ${s.view.toUpperCase()} · ${s.season.toUpperCase()} · ${s.fps} FPS`;
  }
});

viewBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const v = (btn.dataset.view as BirchSpecimenView) || 'all';
    lab.setView(v);
    viewBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

seasonBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const s = (btn.dataset.season as BirchSeasonPreset) || 'summer';
    lab.setSeason(s);
    seasonBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

spinBtn?.addEventListener('click', () => {
  lab.toggleAutoSpin();
  spinBtn.classList.toggle('active', lab.state.autoSpin);
});

lab.start();
