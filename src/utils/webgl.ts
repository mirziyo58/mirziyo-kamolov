export interface WebGLCapabilities {
  supported: boolean;
  isSoftwareGl: boolean;
  isMobile: boolean;
}

let cachedCaps: WebGLCapabilities | null = null;

export function detectWebGLCapabilities(): WebGLCapabilities {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { supported: false, isSoftwareGl: false, isMobile: false };
  }

  if (cachedCaps) return cachedCaps;

  const isMobile =
    window.innerWidth < 768 ||
    (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches);

  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { powerPreference: 'high-performance' }) ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');

    if (!gl || !(gl instanceof WebGLRenderingContext || gl instanceof WebGL2RenderingContext)) {
      cachedCaps = { supported: false, isSoftwareGl: false, isMobile };
      return cachedCaps;
    }

    let gpu = '';
    try {
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      gpu = String(gl.getParameter(param) || '');
    } catch {
      gpu = '';
    }

    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    gl.getExtension('WEBGL_lose_context')?.loseContext();

    cachedCaps = { supported: true, isSoftwareGl, isMobile };
    return cachedCaps;
  } catch {
    cachedCaps = { supported: false, isSoftwareGl: false, isMobile };
    return cachedCaps;
  }
}
