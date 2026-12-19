import {
  DEER_STATE_LABELS,
  RedDeerLab,
  type DeerAnimState,
  type DeerTransitionEdge,
  type RedDeerAsciiMode,
  type RedDeerCamPreset,
  type RedDeerSeason,
  type RedDeerTimePreset,
  type RedDeerView,
} from './redDeerLab';
import './workshop.css';

const canvas = document.querySelector<HTMLCanvasElement>('#skyCanvas');
if (!canvas) throw new Error('Missing #skyCanvas');

const statusChip = document.querySelector<HTMLSpanElement>('#statusChip');
const dnaBtn = document.querySelector<HTMLButtonElement>('#dnaBtn');
const autoAiBtn = document.querySelector<HTMLButtonElement>('#autoAiBtn');
const stillBtn = document.querySelector<HTMLButtonElement>('#stillBtn');
const fsmBadge = document.querySelector<HTMLSpanElement>('#fsmBadge');
const fsmEdges = document.querySelector<HTMLSpanElement>('#fsmEdges');
const fsmDock = document.querySelector<HTMLDivElement>('#fsmDock');

const viewBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-view]'));
const animBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-anim]'));
const seasonBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-season]'));
const asciiBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-ascii]'));
const timeBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-time]'));
const camBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-cam]'));

let lastEdgeKey = '';

function renderTransitionButtons(edges: DeerTransitionEdge[], stillFreeze: boolean): void {
  if (!fsmEdges) return;
  const key = `${stillFreeze ? '1' : '0'}:${edges.map((e) => e.trigger).join(',')}`;
  if (key === lastEdgeKey) return;
  lastEdgeKey = key;

  fsmEdges.textContent = '';
  for (const edge of edges) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip chip-edge';
    btn.textContent = `${edge.label} → ${DEER_STATE_LABELS[edge.to]}`;
    btn.addEventListener('click', () => {
      lab.triggerTransition(edge.trigger);
    });
    fsmEdges.appendChild(btn);
  }
}

let lab: RedDeerLab;
try {
  lab = new RedDeerLab(canvas, (s) => {
    const stateLabel = s.stillFreeze ? 'STILL' : DEER_STATE_LABELS[s.animState].toUpperCase();
    if (statusChip) {
      const dnaTag = s.dnaLabel ? ` · ${s.dnaLabel}` : '';
      statusChip.textContent = `RED DEER v14 · ${s.view.toUpperCase()}${dnaTag} · ${stateLabel} · ${s.season.toUpperCase()} · ${(s.pointCount / 1000).toFixed(1)}K PTS · ${s.fps} FPS`;
    }

    autoAiBtn?.classList.toggle('active', s.autoMode && !s.stillFreeze);
    stillBtn?.classList.toggle('active', s.stillFreeze);
    animBtns.forEach((b) => {
      b.classList.toggle('active', !s.stillFreeze && b.dataset.anim === s.animState);
    });

    if (fsmDock) {
      fsmDock.classList.toggle('is-hidden', s.view === 'herd');
    }
    if (fsmBadge) {
      fsmBadge.textContent = `${stateLabel} · ${s.lastTransition}`;
    }
    renderTransitionButtons(s.availableTransitions, s.stillFreeze);
  });
} catch (err) {
  if (statusChip) statusChip.textContent = `WEBGL ERR: ${err instanceof Error ? err.message : String(err)}`;
  throw err;
}

dnaBtn?.addEventListener('click', () => lab.shuffleDNA());
autoAiBtn?.addEventListener('click', () => lab.toggleAutoMode());
stillBtn?.addEventListener('click', () => lab.toggleStillFreeze());

viewBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const v = (btn.dataset.view as RedDeerView) || 'stag';
    lab.setView(v);
    viewBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

animBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = (btn.dataset.anim as DeerAnimState) || 'idle';
    lab.setAnimState(target, true);
  });
});

seasonBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const sn = (btn.dataset.season as RedDeerSeason) || 'summer';
    lab.setSeason(sn);
    seasonBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

asciiBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = (btn.dataset.ascii as RedDeerAsciiMode) || 'pixel';
    lab.setAsciiMode(mode);
    asciiBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

timeBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const t = (btn.dataset.time as RedDeerTimePreset) || 'golden';
    lab.setTimePreset(t);
    timeBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

camBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const c = (btn.dataset.cam as RedDeerCamPreset) || 'hero';
    lab.setCamPreset(c);
    camBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

lab.start();
