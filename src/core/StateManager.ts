import { bus } from './EventBus';

export interface AppState {
  currentView: string;
  previousView: string;
  isTransitioning: boolean;
  drillLevel: number;
  demoMode: 'live' | 'simulation';
  roleContext: 'leader' | 'tech' | 'ops';
}

const state: AppState = {
  currentView: 'title',
  previousView: '',
  isTransitioning: false,
  drillLevel: 0,
  demoMode: 'simulation',
  roleContext: 'leader',
};

const listeners: Set<(s: AppState) => void> = new Set();

export function getState(): Readonly<AppState> {
  return state;
}

export function setState(partial: Partial<AppState>): void {
  Object.assign(state, partial);
  listeners.forEach(fn => fn(state));
  bus.emit('state:change', state);
}

export function navigateTo(viewName: string): void {
  if (state.isTransitioning || viewName === state.currentView) return;
  setState({
    previousView: state.currentView,
    currentView: viewName,
    isTransitioning: true,
  });
  bus.emit('view:change', { from: state.previousView, to: viewName });
  setTimeout(() => setState({ isTransitioning: false }), 700);
}

export function onStateChange(fn: (s: AppState) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
