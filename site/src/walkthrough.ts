import './print-report.css';
import { startDemo } from './demo';

// walkthrough.html holds the page around the demo and what is shown until this script has run.
startDemo({ root: document.querySelector<HTMLElement>('#app')!, frame: 'page', remember: true });
