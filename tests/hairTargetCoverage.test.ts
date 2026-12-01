import {
  BufferGeometry,
  Camera,
  Group,
  type MeshPhysicalMaterial,
  Object3D,
  Scene,
  type WebGLRenderer,
  WebGLRenderTarget,
} from "three";
import { describe, expect, it, vi } from "vitest";
import { HairMaterial } from "../src/render/hairMaterial.ts";

/** Only the renderer state used at the real material draw boundary; no GPU is created. */
function rendering() {
  let target: WebGLRenderTarget | null = null;
  let samples = 4;
  let mip = 0;
  let face = 0;
  const getParameter = vi.fn(() => samples);
  const gl = { SAMPLES: 0x80a9, getParameter };
  const renderer = {
    info: { render: { frame: 1 } },
    getContext: () => gl,
    getRenderTarget: () => target,
    getActiveMipmapLevel: () => mip,
    getActiveCubeFace: () => face,
  } as unknown as WebGLRenderer;
  const scene = new Scene();
  const camera = new Camera();
  const geometry = new BufferGeometry();
  const object = new Object3D();
  const group = new Group();
  return {
    renderer,
    getParameter,
    bind(next: WebGLRenderTarget | null, actualSamples: number, mipLevel = 0, cubeFace = 0) {
      target = next;
      samples = actualSamples;
      mip = mipLevel;
      face = cubeFace;
    },
    nextRender() {
      renderer.info.render.frame++;
    },
    draw(material: MeshPhysicalMaterial) {
      material.onBeforeRender(renderer, scene, camera, geometry, object, group);
    },
  };
}

describe("hair coverage at the material draw boundary", () => {
  it("follows the bound framebuffer from canvas MSAA to composer and back without React", () => {
    const draw = rendering();
    const hair = new HairMaterial();
    draw.draw(hair);
    expect(hair.alphaToCoverage).toBe(true);
    const initialVersion = hair.version;
    const composer = new WebGLRenderTarget(8, 8, { samples: 0 });
    draw.bind(composer, 0);
    draw.draw(hair);
    expect(hair.alphaToCoverage).toBe(false);
    expect(hair.version).toBe(initialVersion + 1);
    draw.bind(null, 4);
    draw.draw(hair);
    expect(hair.alphaToCoverage).toBe(true);
    expect(hair.version).toBe(initialVersion + 2);
  });

  it("uses actual samples, including a target that requested unsupported MSAA", () => {
    const draw = rendering();
    const hair = new HairMaterial();
    const target = new WebGLRenderTarget(8, 8, { samples: 4 });
    draw.bind(target, 0);
    draw.draw(hair);
    expect(hair.alphaToCoverage).toBe(false);
    expect(draw.getParameter).toHaveBeenCalledWith(0x80a9);
  });

  it("shares one sample read per render binding across figures without invalidating stable programs", () => {
    const draw = rendering();
    const hair = Array.from({ length: 8 }, () => new HairMaterial());
    draw.bind(new WebGLRenderTarget(8, 8), 0);
    for (const material of hair) draw.draw(material);
    const versions = hair.map((material) => material.version);
    expect(draw.getParameter).toHaveBeenCalledTimes(1);
    for (let frame = 0; frame < 10; frame++) {
      draw.nextRender();
      for (const material of hair) draw.draw(material);
    }
    expect(draw.getParameter).toHaveBeenCalledTimes(11);
    expect(hair.map((material) => material.version)).toEqual(versions);
  });

  it("rechecks target sample changes, cube faces and mip bindings inside the same render", () => {
    const draw = rendering();
    const hair = new HairMaterial();
    const target = new WebGLRenderTarget(8, 8, { samples: 4 });
    draw.bind(target, 4);
    draw.draw(hair);
    target.samples = 0;
    draw.bind(target, 0);
    draw.draw(hair);
    expect(hair.alphaToCoverage).toBe(false);
    draw.bind(target, 0, 1);
    draw.draw(hair);
    draw.bind(target, 0, 1, 1);
    draw.draw(hair);
    expect(draw.getParameter).toHaveBeenCalledTimes(4);
  });

  it("keeps independent renderer contexts separate", () => {
    const a = rendering();
    const b = rendering();
    b.bind(null, 0);
    const hair = new HairMaterial();
    a.draw(hair);
    expect(hair.alphaToCoverage).toBe(true);
    b.draw(hair);
    expect(hair.alphaToCoverage).toBe(false);
    expect(a.getParameter).toHaveBeenCalledTimes(1);
    expect(b.getParameter).toHaveBeenCalledTimes(1);
  });

  it("preserves explicit analytic comparisons and can resume automatic target selection", () => {
    const draw = rendering();
    const hair = new HairMaterial();
    hair.setMultisampled(false);
    draw.draw(hair);
    expect(hair.alphaToCoverage).toBe(false);
    expect(draw.getParameter).not.toHaveBeenCalled();
    hair.setMultisampled(null);
    draw.draw(hair);
    expect(hair.alphaToCoverage).toBe(true);
    expect(draw.getParameter).toHaveBeenCalledTimes(1);
  });
});
