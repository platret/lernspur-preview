import type { Page } from '@playwright/test';

/** The 3D phone needs a graphics chip. A test machine may have none, so the tests say what the page should find. */
export async function graphicsChip(page: Page, present: boolean) {
  await page.addInitScript(found => {
    const info = { UNMASKED_RENDERER_WEBGL: 1 };
    const gl = { RENDERER: 2, getExtension: (name: string) => name === 'WEBGL_debug_renderer_info' ? info : null, getParameter: () => 'Test GPU' };
    HTMLCanvasElement.prototype.getContext = (() => found ? gl : null) as unknown as typeof HTMLCanvasElement.prototype.getContext;
  }, present);
}

/**
 * Scrolls to a share of the turn of the 3D phone: 0 is where the first screen starts to hold, 1 where it lets go.
 * What does not fit on the screen scrolls past before that. How much this is depends on the fonts of the machine, so it is measured.
 */
export async function turnPhone(page: Page, share: number) {
  await page.evaluate(async share => {
    const hero = document.querySelector<HTMLElement>('.hero')!;
    const from = Math.max(0, document.querySelector<HTMLElement>('.hero-pin')!.offsetHeight - innerHeight);
    window.scrollTo({ top: from + share * (hero.offsetHeight - innerHeight - from), behavior: 'instant' });
    // The page turns the phone in the next frame.
    for (let frame = 0; frame < 2; frame++) await new Promise(requestAnimationFrame);
  }, share);
}
