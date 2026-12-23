import {
  BoxGeometry,
  Color,
  DataTexture,
  Mesh,
  Plane,
  PlaneGeometry,
  Sprite,
  Vector3,
  type Material,
  type WebGLRenderer,
} from "three";
import { WebGPURenderer } from "three/webgpu";
import { describe, expect, it } from "vitest";
import * as Materials from "../src/index.js";
import { initScene } from "./Common.js";

const SIZE = 8;

const readCenterPixel = (renderer: WebGLRenderer) => {
  const gl = renderer.getContext();
  const pixel = new Uint8Array(4);
  gl.readPixels(SIZE / 2, SIZE / 2, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
  return [...pixel.slice(0, 3)];
};

const initFullScreen = (material: Material) => {
  const { scene, camera, renderer } = initScene(SIZE, SIZE);
  scene.add(new Mesh(new PlaneGeometry(200, 200), material));
  return {
    renderCenterPixel: () => {
      renderer.render(scene, camera);
      return readCenterPixel(renderer);
    },
  };
};

const materialClasses = Object.entries(Materials).filter(([name]) =>
  name.endsWith("Material"),
) as unknown as [string, new () => Material][];

describe("WebGPURenderer", () => {
  it.each(materialClasses)(
    "should render %s from the same source as WebGLRenderer",
    async (_name, MaterialClass) => {
      const { scene, camera } = initScene(SIZE, SIZE);
      const renderer = new WebGPURenderer({ forceWebGL: true });
      renderer.setSize(SIZE, SIZE);
      await renderer.init();

      const material = new MaterialClass();
      scene.add(
        "isSpriteNodeMaterial" in material
          ? new Sprite(material as never)
          : new Mesh(new BoxGeometry(10, 10, 10), material),
      );
      renderer.render(scene, camera);
      expect(renderer.info.render.drawCalls).toBeGreaterThan(0);
      renderer.dispose();
    },
  );
});

describe("WebGLRenderer with WebGLNodesHandler", () => {
  it("should draw the color that the TSL nodes compute", () => {
    const material = new Materials.RimBasicMaterial();
    material.color = new Color(0x000000);
    material.rimStrength = 0;
    material.insidePow = 0;
    material.insideColor = new Color(0x00ff00);

    expect(initFullScreen(material).renderCenterPixel()).toEqual([0, 255, 0]);
  });

  it("should apply a property that changes after the first render", () => {
    const material = new Materials.ShaderBasicMaterial();
    const { renderCenterPixel } = initFullScreen(material);
    renderCenterPixel();

    material.color = new Color(0xff0000);
    expect(renderCenterPixel()).toEqual([255, 0, 0]);
  });

  it("should apply a maskTexture that is set after the first render, without needsUpdate", () => {
    const material = new Materials.SquareGridMaterial();
    material.isAnimate = false;
    material.emissive = new Color(0xffffff);
    material.gridWeight = 0;
    material.division = 1;
    const { renderCenterPixel } = initFullScreen(material);
    expect(renderCenterPixel()).toEqual([255, 255, 255]);

    const mask = new DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
    mask.needsUpdate = true;
    material.maskTexture = mask;
    expect(renderCenterPixel()).toEqual([0, 0, 0]);

    material.maskTexture = null;
    expect(renderCenterPixel()).toEqual([255, 255, 255]);
  });

  // Discard condition: WebGLNodesHandler applies clippingPlanes of node materials.
  // SolidClippingMaterial then no longer needs its own clipping.
  it("should clip SolidClippingMaterial, because WebGLNodesHandler ignores clippingPlanes", () => {
    const { scene, camera, renderer } = initScene(SIZE, SIZE);
    renderer.localClippingEnabled = true;
    const material = new Materials.SolidClippingMaterial();
    material.emissive = new Color(0xffffff);
    const plane = new Plane(new Vector3(1, 0, 0), 1000);
    material.clippingPlanes = [plane];
    scene.add(new Mesh(new PlaneGeometry(200, 200), material));

    renderer.render(scene, camera);
    expect(readCenterPixel(renderer)).toEqual([255, 255, 255]);

    plane.constant = -1000;
    renderer.render(scene, camera);
    expect(readCenterPixel(renderer)).toEqual([0, 0, 0]);
  });
});

describe("clone", () => {
  it("should copy the parameters, and keep the clone independent of its source", () => {
    const source = new Materials.HexDissolveMaterial();
    source.isReversed = true;
    source.isAscending = false;
    source.progress = 0.25;
    source.gridEmissive = new Color(0xff0000);

    const clone = source.clone();
    expect(clone.isReversed).toBe(true);
    expect(clone.isAscending).toBe(false);
    expect(clone.progress).toBe(0.25);

    clone.gridEmissive.set(0x00ff00);
    expect(source.gridEmissive.getHex()).toBe(0xff0000);
  });

  it("should draw each material with its own values, although both share the nodes", () => {
    const source = new Materials.RimBasicMaterial();
    source.color = new Color(0x000000);
    source.rimStrength = 0;
    source.insidePow = 0;
    source.insideColor = new Color(0xff0000);
    const clone = source.clone();
    clone.insideColor = new Color(0x0000ff);

    expect(initFullScreen(source).renderCenterPixel()).toEqual([255, 0, 0]);
    expect(initFullScreen(clone).renderCenterPixel()).toEqual([0, 0, 255]);
  });
});

describe("opacity", () => {
  it("should accept the opacity of the constructor parameters", () => {
    const material = new Materials.ContourMaterial({ opacity: 0.75 });
    expect(material.uniformOpacity).toBe(0.75);
  });
});
