import { solidWalls } from './phone-geometry';

/**
 * Tells whether the browser draws with a graphics chip. Without one, the many crossing
 * surfaces of the 3D phone are sorted wrongly and its back covers the screen.
 */
function hasGraphicsChip(): boolean {
  const gl = document.createElement('canvas').getContext('webgl', { failIfMajorPerformanceCaveat: true });
  if (!gl) return false;
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer);
}

const monogram = '<svg viewBox="0 0 100 100" fill="none" aria-hidden="true"><path d="M34 28v32q0 13 13 13h23" stroke="currentColor" stroke-width="9" stroke-linecap="round"/><circle cx="69" cy="33" r="6.5" fill="currentColor"/></svg>';

/**
 * Gives the still phone its edges and its back and returns the part that turns.
 * Returns null, and leaves the still picture alone, when the browser cannot draw it properly.
 */
export function buildPhone(scene: HTMLElement): HTMLElement | null {
  const model = scene.querySelector<HTMLElement>('.phone-model')!;
  if (!hasGraphicsChip()) return null;
  const lenses = [1, 2, 3].map(number => `<span class="camera-lens lens-${number}">${solidWalls(48, 48, 24)}<i class="lens-rim"></i><i class="lens-glass"></i></span>`).join('');
  model.insertAdjacentHTML('afterbegin', `<div class="phone-shell">${solidWalls(274, 595, 45)}</div>`);
  model.insertAdjacentHTML('beforeend', `
    <div class="phone-back">
      <div class="rear-glass">${solidWalls(246, 416, 28)}<div class="rear-glass-face">${monogram}</div></div>
      <div class="camera-bump">${solidWalls(246, 133, 26)}<div class="camera-face">${lenses}<span class="camera-flash"></span><span class="camera-sensor"></span><span class="camera-mic"></span></div></div>
    </div>
    <div class="phone-button"></div>`);
  document.documentElement.classList.add('has-3d');
  return model;
}
