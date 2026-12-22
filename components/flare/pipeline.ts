/**
 * Flare pipeline — adapted from the vgpu `nextjs-flare` example.
 *
 * Differences from the upstream example, all of them brand/layout driven:
 *  - The rasterised logo is a START Munich mark instead of the Next.js mark
 *    (aspect 514:624), so placement is sized from the canvas width and capped by
 *    its height rather than derived from one edge.
 *  - `GLYPH_CENTER_IN_BOX` is gone: both marks are centred in their own viewBox,
 *    so `logoCenter` is exactly `[0.5, 0.5]`.
 *  - Which mark is drawn is a `LogoVariant`, not a constant, because the panel
 *    is a wide rectangle on desktop and a 1:1 square on mobile and the 80:36
 *    wordmark reads as a sliver once the canvas is square.
 *  - The flare tint, the background and the ink are the page's `--primary`,
 *    `--background` and `--foreground` tokens, read at runtime (`FlareColors`),
 *    so the panel follows light and dark mode. Light mode re-expresses the glow
 *    as ink and tint on the light background (`lightMode` in the composite).
 *
 * The pass graph, target ping-pong, uniform packing, and the constructor/
 * replace/dispose cleanup protocol are unchanged.
 */
import { type Effect, effect, frame, type Gpu, sampler, type Target, target } from 'vgpu';

import { bestEffort, createBlueNoiseTexture, type Point, runCleanups } from '@/lib/gpu/runtime';

import blurWgsl from './blur.wgsl';
import compositeWgsl from './composite.wgsl';
import logoWgsl from './logo.wgsl';
import { LOGO_CENTER, LOGO_PAD, type LogoVariant } from './logo-variants';
import rimWgsl from './rim.wgsl';

export type { Point } from '@/lib/gpu/runtime';

export interface FlarePlacement {
  readonly logoCenter: Point;
  readonly logoScale: Point;
  readonly canvasToLogo: Point;
}

export interface LogoRaster {
  readonly width: number;
  readonly height: number;
  upload(gpu: Gpu, texture: GPUTexture): void;
}

interface FlareTargets {
  readonly scene: Target;
  readonly rim: Target;
  readonly rimA: Target;
  readonly rimB: Target;
}

interface FrameEffects {
  readonly logo: Effect;
  readonly rim: Effect;
  readonly rimBlurH: Effect;
  readonly rimBlurV: Effect;
  readonly composite: Effect;
}

interface BoundLogo extends LogoRaster {
  readonly texture: GPUTexture;
  readonly placement: FlarePlacement;
}

const MAX_RENDER_WIDTH = 1920;
const PULSE_TRANSITION_SECONDS = 2;
const PULSE_FLOOR = 0.2;
/** sRGB triples (0–1) for the composite pass; the output surface is not sRGB-encoded. */
export interface FlareColors {
  /** `--primary`: the light's tint. */
  readonly flare: readonly [number, number, number];
  /** `--background`: the panel and vignette, so the canvas blends into the page. */
  readonly background: readonly [number, number, number];
  /** `--foreground`: the mark's colour on a light background. */
  readonly ink: readonly [number, number, number];
  /** Whether the background is light (the glow is then drawn as ink and tint). */
  readonly light: boolean;
}

/** Dark-mode defaults until the renderer has read the tokens: Razzmatazz on Stratos. */
export const DEFAULT_FLARE_COLORS: FlareColors = {
  flare: [208 / 255, 0, 111 / 255],
  background: [0, 0, 44 / 255],
  ink: [1, 1, 1],
  light: false,
};
const BLUR_CENTER_WEIGHT = 0.0799404796215474;
const BLUR_TAPS = [
  [1.48500449838059, 0.15215191554518462, 0, 0],
  [3.4650570548417856, 0.12482060361420404, 0, 0],
  [5.445220764892785, 0.08739756064091182, 0, 0],
  [7.42555748318834, 0.052228984400379486, 0, 0],
  [9.406126897065857, 0.026638884372877224, 0, 0],
  [11.386985823860664, 0.011595876612829572, 0, 0],
  [13.368187582263898, 0.004307876491458321, 0, 0],
  [15, 0.0008880585113811997, 0, 0],
] as const;

export class FlarePipeline {
  private readonly sampler: GPUSampler;
  private readonly blueNoise: GPUTexture;
  private readonly effects: FrameEffects;
  private targets: FlareTargets | undefined;
  private logo: BoundLogo | undefined;
  private size: Point = [1, 1];
  private supersample = 1;
  private disposed = false;
  private colors: FlareColors = DEFAULT_FLARE_COLORS;

  /** Creates the shared sampler, blue-noise texture, and effects for the output target. */
  constructor(
    private readonly gpu: Gpu,
    private readonly output: Target,
  ) {
    this.sampler = sampler(gpu, {
      minFilter: 'linear',
      magFilter: 'linear',
      addressModeU: 'clamp-to-edge',
      addressModeV: 'clamp-to-edge',
    });
    this.blueNoise = createBlueNoiseTexture(gpu, 'start-flare-blue-noise-128');
    try {
      this.effects = {
        logo: effect(gpu, logoWgsl, { label: 'start-flare-logo' }),
        rim: effect(gpu, rimWgsl, { label: 'start-flare-rim' }),
        rimBlurH: effect(gpu, blurWgsl, {
          label: 'start-flare-rim-horizontal',
        }),
        rimBlurV: effect(gpu, blurWgsl, {
          label: 'start-flare-rim-vertical',
        }),
        composite: effect(gpu, compositeWgsl, {
          label: 'start-flare-composite',
        }),
      };
    } catch (error) {
      bestEffort(() => this.blueNoise.destroy());
      throw error;
    }
  }

  /**
   * Replaces the logo texture and rebuilds targets when size or supersampling changes.
   * Releases uncommitted resources and returns no placement if disposed or stale.
   */
  async replace(
    size: Point,
    supersample: number,
    logo: LogoVariant,
    raster: LogoRaster,
    isStale: () => boolean = () => false,
  ): Promise<FlarePlacement | undefined> {
    if (this.disposed) return;
    const nextSize = size.map((value) => Math.max(1, Math.floor(value))) as [number, number];
    const rebuild =
      !this.targets ||
      nextSize[0] !== this.size[0] ||
      nextSize[1] !== this.size[1] ||
      supersample !== this.supersample;
    const candidate: Array<() => void> = [];

    try {
      const nextTargets = rebuild
        ? createTargets(this.gpu, nextSize, supersample, candidate)
        : this.targets!;
      const nextTexture = this.gpu.gpu.createTexture({
        label: 'start-flare-logo-raster',
        size: [raster.width, raster.height],
        format: 'rgba8unorm',
        usage: 0x02 | 0x04 | 0x10,
      });
      candidate.push(() => nextTexture.destroy());
      raster.upload(this.gpu, nextTexture);
      if (!this.targets) await this.compile(nextTargets);
      if (this.disposed || isStale()) return;

      const placement = centeredPlacement(nextSize[0], nextSize[1], logo);
      const nextLogo: BoundLogo = { ...raster, texture: nextTexture, placement };
      const previousTargets = this.targets;
      const previousLogo = this.logo;
      const previousOutputSize = [...this.output.size] as [number, number];

      try {
        this.output.resize(nextSize);
        this.bindTargets(nextTargets);
        this.bindLogo(nextLogo);
      } catch (error) {
        bestEffort(() => this.output.resize(previousOutputSize));
        if (previousTargets) bestEffort(() => this.bindTargets(previousTargets));
        if (previousLogo) bestEffort(() => this.bindLogo(previousLogo));
        throw error;
      }

      this.targets = nextTargets;
      this.logo = nextLogo;
      this.size = nextSize;
      this.supersample = supersample;
      candidate.length = 0;
      runCleanups([
        ...(rebuild && previousTargets ? targetCleanups(previousTargets) : []),
        ...(previousLogo ? [() => previousLogo.texture.destroy()] : []),
      ]);
      return placement;
    } finally {
      for (const cleanup of candidate) bestEffort(cleanup);
    }
  }

  /** Sets the theme colours used by the next `setFrameUniforms`. */
  setColors(colors: FlareColors): void {
    this.colors = colors;
  }

  /** Updates placement, lighting, blur, and pulse uniforms for the next frame. */
  setFrameUniforms(
    placement: FlarePlacement,
    light: Point,
    frameIndex: number,
    timeSeconds: number,
    pulseHold: number,
  ): void {
    if (!this.targets) return;
    const blurTexel: Point = [1 / this.targets.rimA.size[0], 1 / this.targets.rimA.size[1]];
    this.effects.logo.set({
      params: {
        logoCenter: placement.logoCenter,
        logoScale: placement.logoScale,
      },
    });
    this.effects.rim.set({
      params: {
        light,
        sceneTexel: [1 / this.size[0], 1 / this.size[1]],
        aspect: placement.canvasToLogo,
        spotReach: 0.5,
        spotStroke: 0.9,
      },
    });
    const blurParams = {
      texelSize: blurTexel,
      taps: BLUR_TAPS,
      centerWeight: BLUR_CENTER_WEIGHT,
      tapCount: BLUR_TAPS.length,
    };
    this.effects.rimBlurH.set({ params: { ...blurParams, direction: [blurTexel[0], 0] } });
    this.effects.rimBlurV.set({ params: { ...blurParams, direction: [0, blurTexel[1]] } });
    const pulse = lightPulse(timeSeconds);
    const attenuation = pulse + (1 - pulse) * pulseHold;
    this.effects.composite.set({
      params: {
        light,
        aspect: placement.canvasToLogo,
        logoCenter: placement.logoCenter,
        flareColor: this.colors.flare,
        background: this.colors.background,
        ink: this.colors.ink,
        lightMode: this.colors.light ? 1 : 0,
        rimIntensity: attenuation,
        extension: 0.6,
        beamIntensity: 0.8 * attenuation,
        filmGrain: 0.03,
        smoothness: 1,
        logoOpacity: 1,
        frameIndex,
        spotFocus: 0.08,
        scatter: 1,
        rimFill: 1,
        verticalEdgeFade: 0.1,
      },
    });
  }

  /** Draws the flare passes, refreshing the cached logo scene only when marked dirty. */
  draw(staticDirty: boolean): void {
    if (!this.targets || this.disposed) return;
    const targets = this.targets;
    frame(this.gpu, (currentFrame) => {
      if (staticDirty) currentFrame.pass(targets.scene, this.effects.logo);
      currentFrame.pass(targets.rim, this.effects.rim);
      currentFrame.pass(targets.rimA, this.effects.rimBlurH);
      currentFrame.pass(targets.rimB, this.effects.rimBlurV);
      currentFrame.pass(this.output, this.effects.composite);
    });
  }

  /** Releases owned textures and render targets once, attempting every cleanup. */
  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    runCleanups([
      () => this.blueNoise.destroy(),
      ...(this.logo ? [() => this.logo!.texture.destroy()] : []),
      ...(this.targets ? targetCleanups(this.targets) : []),
    ]);
  }

  /** Compiles all passes and waits for every attempt before rethrowing the first rejection. */
  private async compile(targets: FlareTargets): Promise<void> {
    const attempts = [
      () => this.effects.logo.compile(targets.scene),
      () => this.effects.rim.compile(targets.rim),
      () => this.effects.rimBlurH.compile(targets.rimA),
      () => this.effects.rimBlurV.compile(targets.rimB),
      () =>
        this.effects.composite.compile({
          colors: [this.output.format],
          sampleCount: this.output.sampleCount,
        }),
    ];
    const results = await Promise.allSettled(
      attempts.map((attempt) => Promise.resolve().then(attempt)),
    );
    const failure = results.find((result) => result.status === 'rejected');
    if (failure?.status === 'rejected') throw failure.reason;
  }

  /** Connects each effect to the textures produced by earlier rendering passes. */
  private bindTargets(targets: FlareTargets): void {
    this.effects.rim.set({
      linearSampler: this.sampler,
      sceneTexture: targets.scene,
    });
    this.effects.rimBlurH.set({
      linearSampler: this.sampler,
      sourceTexture: targets.rim,
    });
    this.effects.rimBlurV.set({
      linearSampler: this.sampler,
      sourceTexture: targets.rimA,
    });
    this.effects.composite.set({
      linearSampler: this.sampler,
      sceneTexture: targets.scene,
      rimTexture: targets.rim,
      rimBlurTexture: targets.rimB,
      blueNoiseTexture: this.blueNoise,
    });
  }

  /** Binds the logo texture and placement, accounting for its transparent raster padding. */
  private bindLogo(logo: BoundLogo): void {
    this.effects.logo.set({
      logoSampler: this.sampler,
      logoTexture: logo.texture,
      params: {
        logoCenter: logo.placement.logoCenter,
        logoScale: logo.placement.logoScale,
        uvInset: [LOGO_PAD / logo.width, LOGO_PAD / logo.height],
        edge: 1.1,
        _pad: 0,
      },
    });
  }
}

/** Converts CSS dimensions to positive backing pixels, capping DPR at 1.75 and width at 1920. */
export function backingDimensions(width: number, height: number, dpr: number): Point {
  const pixelRatio = Math.min(Math.max(dpr, 1), 1.75, MAX_RENDER_WIDTH / Math.max(width, 1));
  return [
    Math.max(1, Math.floor(width * pixelRatio)),
    Math.max(1, Math.floor(height * pixelRatio)),
  ];
}

/** Fits the logo aspect ratio within its width and height limits, returning positive pixel sizes. */
export function logoPixelSize(width: number, height: number, logo: LogoVariant): [number, number] {
  let logoWidth = width * logo.widthRatio;
  let logoHeight = logoWidth / logo.aspect;
  const maxHeight = height * logo.maxHeightRatio;
  if (logoHeight > maxHeight) {
    logoHeight = maxHeight;
    logoWidth = logoHeight * logo.aspect;
  }
  return [Math.max(1, Math.round(logoWidth)), Math.max(1, Math.round(logoHeight))];
}

/** Computes centered logo scaling and aspect correction from the canvas pixel dimensions. */
export function centeredPlacement(
  width: number,
  height: number,
  logo: LogoVariant,
): FlarePlacement {
  const [logoWidth, logoHeight] = logoPixelSize(width, height, logo);
  const reference = Math.min(width, height);
  return {
    logoCenter: LOGO_CENTER,
    logoScale: [logoWidth / width, logoHeight / height],
    canvasToLogo: [width / reference, height / reference],
  };
}

/** Maps elapsed seconds to an orbiting light position in normalized canvas coordinates. */
export function mapAutonomousLight(timeSeconds: number, placement: FlarePlacement): Point {
  const phase = timeSeconds * 0.32;
  const radius = 0.34 + 0.09 * Math.sin(phase * 0.83);
  const local: Point = [
    0.5 + Math.cos(phase) * radius * 1.1,
    0.5 - Math.sin(phase) * radius * 0.85,
  ];
  return [
    placement.logoCenter[0] + (local[0] - 0.5) / placement.canvasToLogo[0],
    placement.logoCenter[1] + (local[1] - 0.5) / placement.canvasToLogo[1],
  ];
}

/** Smoothly approaches the target light position with the elapsed seconds clamped to 0–0.05. */
export function followLight(current: Point, target: Point, dt: number): Point {
  const alpha = 1 - Math.exp(-Math.min(Math.max(dt, 0), 0.05) / 0.3);
  return [
    current[0] + (target[0] - current[0]) * alpha,
    current[1] + (target[1] - current[1]) * alpha,
  ];
}

/** Wraps a canvas as a logo raster that can upload its pixels to a GPU texture. */
export function canvasRaster(canvas: HTMLCanvasElement): LogoRaster {
  return {
    width: canvas.width,
    height: canvas.height,
    /** Copies the canvas pixels into the supplied GPU texture. */
    upload(gpu, texture) {
      gpu.gpu.queue.copyExternalImageToTexture({ source: canvas }, { texture }, [
        canvas.width,
        canvas.height,
      ]);
    },
  };
}

/** Allocates scene and rim targets, registering each texture for cleanup as it is created. */
function createTargets(
  gpu: Gpu,
  size: Point,
  supersample: number,
  owned: Array<() => void>,
): FlareTargets {
  /** Registers a target texture for cleanup and returns the target. */
  const own = (value: Target) => {
    owned.push(() => value.color.destroy());
    return value;
  };
  const full = { size, format: 'rgba8unorm' as const };
  return {
    scene: own(
      target(gpu, {
        size: [size[0] * supersample, size[1] * supersample],
        format: 'rgba8unorm',
      }),
    ),
    rim: own(target(gpu, full)),
    rimA: own(target(gpu, full)),
    rimB: own(target(gpu, full)),
  };
}

/** Computes a repeating eased light pulse with deterministic hold durations from elapsed seconds. */
function lightPulse(timeSeconds: number): number {
  let remaining = Math.max(timeSeconds, 0);
  let index = 0;
  let on = true;
  for (;;) {
    const hold = index === 0 ? 6 : 3 + pulseHash(index) * 3;
    if (remaining < hold) return on ? 1 : PULSE_FLOOR;
    remaining -= hold;
    if (remaining < PULSE_TRANSITION_SECONDS) {
      const progress = remaining / PULSE_TRANSITION_SECONDS;
      const eased = progress * progress * (3 - 2 * progress);
      const raw = on ? 1 - eased : eased;
      return PULSE_FLOOR + (1 - PULSE_FLOOR) * raw;
    }
    remaining -= PULSE_TRANSITION_SECONDS;
    on = !on;
    index += 1;
  }
}

/** Maps a pulse index to a deterministic value in [0, 1) for varying hold durations. */
function pulseHash(index: number): number {
  const value = Math.sin(index * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

/** Returns cleanup callbacks for every color texture in the target set. */
function targetCleanups(targets: FlareTargets): Array<() => void> {
  return Object.values(targets).map((value) => () => value.color.destroy());
}
