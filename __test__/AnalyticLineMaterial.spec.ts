import {
  OrthographicCamera,
  Plane,
  RenderTarget,
  Scene,
  Vector3,
  type WebGLRenderer,
} from "three";
import {
  ClippingGroup,
  WebGPURenderer,
  type Line2NodeMaterial,
  type LineBasicNodeMaterialParameters,
} from "three/webgpu";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { LineSegments2 } from "three/examples/jsm/lines/webgpu/LineSegments2.js";
import { describe, expect, it } from "vitest";
import { AnalyticLineMaterial } from "../src/index.js";
import { initScene } from "./Common.js";

const SIZE = 32;

const createLine = (
  positions: number[],
  parameters?: LineBasicNodeMaterialParameters,
) => {
  const geometry = new LineSegmentsGeometry().setPositions(positions);
  const material = new AnalyticLineMaterial(parameters);
  return new LineSegments2(geometry, material as unknown as Line2NodeMaterial);
};

const readPixels = (renderer: WebGLRenderer) => {
  const gl = renderer.getContext();
  const { drawingBufferWidth: width, drawingBufferHeight: height } = gl;
  const data = new Uint8Array(width * height * 4);
  gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, data);
  const color = (x: number, y: number) => {
    const index = (y * width + x) * 4;
    return [...data.slice(index, index + 3)];
  };
  const column = (x: number) =>
    Array.from({ length: height }, (_, y) => color(x, y)[0] / 255);
  return { color, column };
};

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

/**
 * One world unit is one CSS pixel, and the origin is the center of the screen.
 */
const renderInPixels = (line: LineSegments2, pixelRatio = 1) => {
  const { renderer } = initScene(SIZE, SIZE);
  renderer.setPixelRatio(pixelRatio);
  const half = SIZE / 2;
  const camera = new OrthographicCamera(-half, half, half, -half, -10, 10);
  renderer.render(new Scene().add(line), camera);
  return readPixels(renderer);
};

describe("AnalyticLineMaterial", () => {
  it.each([0, 1.3, 4.7, 11])(
    "should not break a line thinner than 1 pixel at any slope, without antialias (rise: %d px)",
    (rise) => {
      const line = createLine([-20, -rise, 0, 20, rise, 0], { linewidth: 0.5 });
      const { column } = renderInPixels(line);

      for (let x = 0; x < SIZE; x++) {
        expect(Math.max(...column(x))).toBeGreaterThan(0.2);
      }
    },
  );

  it.each([
    { linewidth: 0.5, pixelRatio: 1 },
    { linewidth: 3, pixelRatio: 1 },
    { linewidth: 3, pixelRatio: 2 },
  ])(
    "should cover linewidth in CSS pixels: $linewidth px at pixel ratio $pixelRatio",
    ({ linewidth, pixelRatio }) => {
      const line = createLine([-20, 0.3, 0, 20, 0.3, 0], { linewidth });
      const { column } = renderInPixels(line, pixelRatio);

      expect(sum(column(SIZE / 2))).toBeCloseTo(linewidth * pixelRatio, 1);
    },
  );

  it("should draw the visible part of a segment that ends behind the camera", () => {
    const { scene, camera, renderer } = initScene(SIZE, SIZE);
    scene.add(createLine([0, -5, 0, 0, -5, 200]));
    renderer.render(scene, camera);

    // The line runs from near the center of the screen to the lower edge, and lies
    // between the two columns at the center.
    const { column } = readPixels(renderer);
    const left = column(SIZE / 2 - 1);
    const right = column(SIZE / 2);
    for (let y = 0; y < SIZE / 2 - 3; y++) {
      expect(left[y] + right[y]).toBeGreaterThan(0.9);
    }
  });

  it("should apply the colors of LineSegmentsGeometry when vertexColors is true", () => {
    const line = createLine([-20, 0.5, 0, 20, 0.5, 0], { vertexColors: true });
    line.geometry.setColors([0, 1, 0, 0, 1, 0]);
    const { color } = renderInPixels(line);

    expect(color(SIZE / 2, SIZE / 2)).toEqual([0, 255, 0]);
  });

  it("should be cut by the planes of a ClippingGroup", async () => {
    const { scene, camera } = initScene(SIZE, SIZE);
    const group = new ClippingGroup();
    group.clippingPlanes = [new Plane(new Vector3(1, 0, 0), 0)];
    group.add(createLine([-100, 0, 0, 100, 0, 0], { linewidth: 3 }));
    scene.add(group);

    const renderer = new WebGPURenderer({ forceWebGL: true });
    await renderer.init();
    const target = new RenderTarget(SIZE, SIZE);
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    const half = SIZE / 2;
    const row = await renderer.readRenderTargetPixelsAsync(
      target,
      0,
      half,
      SIZE,
      1,
    );
    renderer.dispose();

    expect(row[(half - 4) * 4]).toBe(0);
    expect(row[(half + 4) * 4]).toBe(255);
  });

  // Discard condition: viewportCoordinate of three.js starts at the lower left corner
  // for WebGLRenderer, as its viewport does.
  it("should draw the line in each part of a split screen", () => {
    const { scene, camera, renderer } = initScene(SIZE, SIZE);
    scene.add(createLine([-100, 0, 0, 100, 0, 0], { linewidth: 1 }));
    const half = SIZE / 2;
    renderer.autoClear = false;
    for (const start of [0, half]) {
      renderer.setViewport(start, start, half, half);
      renderer.render(scene, camera);
    }

    const { column } = readPixels(renderer);
    expect(sum(column(half / 2).slice(0, half))).toBeCloseTo(1, 1);
    expect(sum(column(half + half / 2).slice(half))).toBeCloseTo(1, 1);
  });
});
