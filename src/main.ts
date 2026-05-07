import './styles/variables.css';
import './styles/layout.css';
import './styles/typography.css';
import './styles/animations.css';

import { initNavigation } from './core/Navigation';
import { initScrollController } from './core/ScrollController';
import { createTitleView } from './views/TitleView';
import { createOverviewView } from './views/OverviewView';
import { createArchitectureView } from './views/ArchitectureView';
import { createLLMView } from './views/IndustryLLMView';
import { createFourPreView } from './views/FourPreView';
import { createInspectionView } from './views/InspectionView';
import { createOpsAssistantView } from './views/OpsAssistantView';
import { createCockpitView } from './views/CockpitView';
import { createAgentView } from './views/AgentView';
import { createSummaryView } from './views/SummaryView';
import { bus } from './core/EventBus';
import { getState } from './core/StateManager';

const app = document.getElementById('app')!;

// Create all views
const views = [
  createTitleView(),
  createOverviewView(),
  createArchitectureView(),
  createLLMView(),
  createFourPreView(),
  createInspectionView(),
  createOpsAssistantView(),
  createCockpitView(),
  createAgentView(),
  createSummaryView(),
];

// Append views to app
views.forEach(view => app.appendChild(view));

// Listen for view changes
bus.on('view:change', ({ from, to }: { from: string; to: string }) => {
  const fromEl = document.getElementById(from);
  const toEl = document.getElementById(to);
  if (fromEl) fromEl.classList.remove('active');
  if (toEl) toEl.classList.add('active');
});

// Init navigation
initNavigation();
initScrollController();

// Hide loader
const loader = document.getElementById('loader');
if (loader) {
  setTimeout(() => loader.classList.add('hidden'), 400);
  setTimeout(() => loader.remove(), 1000);
}

// Activate title view
const titleEl = document.getElementById('title');
if (titleEl) titleEl.classList.add('active');
