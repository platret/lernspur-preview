/// <reference types="vite/client" />
import './print-report.css';
import demoStyles from './demo.css?inline';
import readingStyles from './reading-demo.css?inline';
import heroStyles from './hero-app.css?inline';
import { startDemo, type Demo, type DemoOptions } from './demo';

/**
 * Puts the running demo into the screen of the phone on the home page. Loaded only when someone wants to write.
 * The shadow root keeps the demo's styles off the page and the page's styles off the demo.
 */
export function runInPhone(screen: HTMLElement, events: Pick<DemoOptions, 'onDraft' | 'onSaved' | 'onTab'>): Demo & { focusNote(): void } {
  const host = document.createElement('div');
  host.className = 'live-app';
  const shadow = host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = demoStyles + readingStyles + heroStyles;
  const root = document.createElement('div');
  root.className = 'root';
  shadow.append(style, root);
  screen.append(host);
  const demo = startDemo({ root, frame: 'phone', remember: false, ...events });
  return { ...demo, focusNote: () => shadow.querySelector<HTMLElement>('#capture-text')?.focus({ preventScroll: true }) };
}
