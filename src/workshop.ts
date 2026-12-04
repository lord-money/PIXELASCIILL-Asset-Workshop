import { HmashStudioIntro } from './studioIntro';
import './workshop.css';

const canvas = document.querySelector<HTMLCanvasElement>('#preview');
if (!canvas) throw new Error('Missing preview canvas');

const intro = new HmashStudioIntro(canvas);
intro.start();

// Tap/click anywhere on the canvas to replay the studio intro
canvas.addEventListener('click', () => {
  intro.replay();
});

const replayBtn = document.querySelector<HTMLButtonElement>('#replayBtn');
replayBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  intro.replay();
});

const cycleBtn = document.querySelector<HTMLButtonElement>('#cycleBtn');
cycleBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  const next = !intro.isFullExitCycle();
  intro.setFullExitCycle(next);
  cycleBtn.classList.toggle('active', next);
  cycleBtn.textContent = next ? 'Loop + Fade' : 'Full Intro';
});
