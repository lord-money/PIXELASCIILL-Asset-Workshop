import {
  EmeraldStrataLab,
  type AsciiStrataMode,
  type StrataPreset,
} from './emeraldStrataLab';
import './workshop.css';

const canvas = document.querySelector<HTMLCanvasElement>('#skyCanvas');
if (!canvas) throw new Error('Missing #skyCanvas');

const statusChip = document.querySelector<HTMLSpanElement>('#statusChip');
const presetBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-preset]'));
const asciiBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-ascii]'));
const sliceZMinus = document.querySelector<HTMLButtonElement>('#sliceZMinus');
const sliceZPlus = document.querySelector<HTMLButtonElement>('#sliceZPlus');
const sliceXMinus = document.querySelector<HTMLButtonElement>('#sliceXMinus');
const sliceXPlus = document.querySelector<HTMLButtonElement>('#sliceXPlus');
const digModeBtn = document.querySelector<HTMLButtonElement>('#digModeBtn');
const demoShaftBtn = document.querySelector<HTMLButtonElement>('#demoShaftBtn');
const resetDigsBtn = document.querySelector<HTMLButtonElement>('#resetDigsBtn');
const oreGlowBtn = document.querySelector<HTMLButtonElement>('#oreGlowBtn');
const rulerBtn = document.querySelector<HTMLButtonElement>('#rulerBtn');
const seedBtn = document.querySelector<HTMLButtonElement>('#seedBtn');

const lab = new EmeraldStrataLab(canvas, (s) => {
  if (statusChip) {
    const digTag = s.digMode ? 'DIG ON · ' : '';
    statusChip.textContent = `${digTag}${s.inspectDepth.toFixed(1)}m · ${s.inspectLabel} · ${s.fps}`;
  }
});

presetBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const preset = (btn.dataset.preset as StrataPreset) || 'cutaway';
    lab.setPreset(preset);
    presetBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

asciiBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = (btn.dataset.ascii as AsciiStrataMode) || 'pixel';
    lab.setAsciiMode(mode);
    asciiBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

sliceZMinus?.addEventListener('click', () => lab.stepSliceZ(-10));
sliceZPlus?.addEventListener('click', () => lab.stepSliceZ(10));
sliceXMinus?.addEventListener('click', () => lab.stepSliceX(-10));
sliceXPlus?.addEventListener('click', () => lab.stepSliceX(10));

digModeBtn?.addEventListener('click', () => {
  lab.toggleDigMode();
  digModeBtn.classList.toggle('active', lab.state.digMode);
});

demoShaftBtn?.addEventListener('click', () => {
  lab.excavateDemoShaft();
});

resetDigsBtn?.addEventListener('click', () => {
  lab.resetDigs();
});

oreGlowBtn?.addEventListener('click', () => {
  lab.toggleOreGlow();
  oreGlowBtn.classList.toggle('active', lab.state.oreGlow);
});

rulerBtn?.addEventListener('click', () => {
  lab.toggleDepthRuler();
  rulerBtn.classList.toggle('active', lab.state.depthRuler);
});

seedBtn?.addEventListener('click', () => {
  lab.shuffleSeed();
});

lab.setPreset('cutaway');
lab.start();
