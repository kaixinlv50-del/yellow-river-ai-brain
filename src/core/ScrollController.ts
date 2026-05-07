import { bus } from './EventBus';
import { navigateTo, getState } from './StateManager';

const viewOrder = [
  'title', 'overview', 'architecture', 'llm', 'four-pre',
  'inspection', 'ops-assistant', 'cockpit', 'agents', 'summary'
];

export function initScrollController(): void {
  let ticking = false;

  window.addEventListener(
    'wheel',
    (e) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT' || target.closest('.scrollable'))) {
        return;
      }
      e.preventDefault();
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const state = getState();
        const idx = viewOrder.indexOf(state.currentView);
        if (e.deltaY > 0 && idx < viewOrder.length - 1) {
          navigateTo(viewOrder[idx + 1]);
        } else if (e.deltaY < 0 && idx > 0) {
          navigateTo(viewOrder[idx - 1]);
        }
        ticking = false;
      });
    },
    { passive: false }
  );

  // Also handle touch swipe for touchscreen devices
  let touchStartY = 0;
  window.addEventListener('touchstart', (e) => {
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  window.addEventListener('touchend', (e) => {
    const delta = touchStartY - e.changedTouches[0].clientY;
    if (Math.abs(delta) < 50) return;
    const state = getState();
    const idx = viewOrder.indexOf(state.currentView);
    if (delta > 0 && idx < viewOrder.length - 1) {
      navigateTo(viewOrder[idx + 1]);
    } else if (delta < 0 && idx > 0) {
      navigateTo(viewOrder[idx - 1]);
    }
  });
}
