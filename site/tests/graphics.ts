import type { Page } from '@playwright/test';

/** The 3D phone needs a graphics chip. A test machine may have none, so the tests say what the page should find. */
export async function graphicsChip(page: Page, present: boolean) {
  await page.addInitScript(found => {
    const info = { UNMASKED_RENDERER_WEBGL: 1 };
    const gl = { RENDERER: 2, getExtension: (name: string) => name === 'WEBGL_debug_renderer_info' ? info : null, getParameter: () => 'Test GPU' };
    HTMLCanvasElement.prototype.getContext = (() => found ? gl : null) as unknown as typeof HTMLCanvasElement.prototype.getContext;
  }, present);
}
