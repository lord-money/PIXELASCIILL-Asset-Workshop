import {
  EmeraldSurfaceLab,
  type AsciiSurfaceMode,
  type CameraMode,
  type SunPreset,
  type SurfaceViewMode,
} from './emeraldSurfaceLab';
import './workshop.css';

const canvas = document.querySelector<HTMLCanvasElement>('#skyCanvas');
if (!canvas) throw new Error('Missing #skyCanvas');

const statusChip = document.querySelector<HTMLSpanElement>('#statusChip');
const viewBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-view]'));
const camBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-cam]'));
const asciiBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-ascii]'));
const spotBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-spot]'));
const sunBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-sun]'));
const seedBtn = document.querySelector<HTMLButtonElement>('#seedBtn');
const contoursBtn = document.querySelector<HTMLButtonElement>('#contoursBtn');
const autoWalkBtn = document.querySelector<HTMLButtonElement>('#autoWalkBtn');

const lab = new EmeraldSurfaceLab(canvas, (s) => {
  if (statusChip) {
    statusChip.textContent = `ELEV ${s.elevationAtCam.toFixed(1)}m · ${s.slopeAtCam}° · MOIST ${s.moistureAtCam}% · ${s.fps}`;
  }
});

viewBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = (btn.dataset.view as SurfaceViewMode) || 'terrain';
    lab.setViewMode(mode);
    viewBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

camBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = (btn.dataset.cam as CameraMode) || 'top';
    lab.setCameraMode(mode);
    camBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

asciiBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = (btn.dataset.ascii as AsciiSurfaceMode) || 'pixel';
    lab.setAsciiMode(mode);
    asciiBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

spotBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const spot = (btn.dataset.spot as 'valley' | 'stream' | 'crest' | 'foothills') || 'valley';
    lab.focusPreset(spot);
    camBtns.forEach((b) => b.classList.toggle('active', b.dataset.cam === lab.state.cameraMode));
  });
});

sunBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const preset = (btn.dataset.sun as SunPreset) || 'golden';
    lab.setSunPreset(preset);
    sunBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

seedBtn?.addEventListener('click', () => {
  lab.shuffleSeed();
});

contoursBtn?.addEventListener('click', () => {
  lab.toggleContours();
  contoursBtn.classList.toggle('active', lab.state.showContours);
});

autoWalkBtn?.addEventListener('click', () => {
  lab.toggleAutoWalk();
  autoWalkBtn.classList.toggle('active', lab.state.autoWalk);
});

lab.setCameraMode('top');
lab.start();
