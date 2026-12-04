export type Tier = 'high' | 'medium' | 'low'

export interface Quality {
  tier: Tier
  webgl: boolean
  renderer: string
  reducedMotion: boolean
  isTouch: boolean
  /** Particles in the morphing hero core */
  coreParticles: number
  stars: number
  maxDpr: number
  shapes: number
  distort: boolean
  antialias: boolean
}

const PRESETS: Record<Tier, Omit<Quality, 'tier' | 'webgl' | 'renderer' | 'reducedMotion' | 'isTouch'>> = {
  // RTX 4050 / discrete GPUs: full particle core, full DPR
  high: { coreParticles: 60000, stars: 4500, maxDpr: 2, shapes: 9, distort: true, antialias: true },
  // Integrated laptop GPUs
  medium: { coreParticles: 32000, stars: 2500, maxDpr: 1.5, shapes: 7, distort: false, antialias: true },
  // Phones / weak or software renderers
  low: { coreParticles: 15000, stars: 1200, maxDpr: 1.25, shapes: 5, distort: false, antialias: false },
}

function probeGpu(): { webgl: boolean; renderer: string } {
  try {
    const c = document.createElement('canvas')
    const gl = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null
    if (!gl) return { webgl: false, renderer: '' }
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const renderer = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER))
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return { webgl: true, renderer }
  } catch {
    return { webgl: false, renderer: '' }
  }
}

export function detectQuality(): Quality {
  const { webgl, renderer } = probeGpu()
  const r = renderer.toLowerCase()
  const isTouch = matchMedia('(pointer: coarse)').matches
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8
  const cores = navigator.hardwareConcurrency || 4

  const discrete = /nvidia|geforce|rtx|gtx|radeon rx|radeon pro|apple m\d/.test(r)
  const software = /swiftshader|llvmpipe|software|basic render/.test(r)

  let tier: Tier = 'medium'
  if (software || isTouch || mem <= 4 || cores <= 4) tier = 'low'
  else if (discrete) tier = 'high'

  const override = new URLSearchParams(location.search).get('quality')
  if (override === 'high' || override === 'medium' || override === 'low') tier = override

  return { tier, webgl, renderer, reducedMotion, isTouch, ...PRESETS[tier] }
}
