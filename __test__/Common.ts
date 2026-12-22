import { expect } from "vitest";
import {
  Scene,
  AmbientLight,
  PerspectiveCamera,
  WebGLRenderer,
  Material,
  Mesh,
  PlaneGeometry,
} from "three";
import { IAnimatable } from "../src";

export const initScene = (W: number, H: number, far = 400) => {
  const canvas = document.createElement("canvas");

  const scene = new Scene();
  const ambientLight = new AmbientLight(0xffffff, Math.PI);
  scene.add(ambientLight);

  const camera = new PerspectiveCamera(45, W / H, 1, far);
  camera.position.set(0, 0, 100);
  camera.updateMatrixWorld(false);
  scene.add(camera);

  const getRenderer = () => {
    return new WebGLRenderer({ canvas: canvas });
  };
  const renderer = getRenderer();
  renderer.setSize(W, H);
  // three.js only logs a shader that does not compile, so a render call alone
  // cannot fail the test.
  renderer.debug.onShaderError = (
    gl,
    _program,
    vertexShader,
    fragmentShader,
  ) => {
    throw new Error(
      [vertexShader, fragmentShader]
        .map((shader) => gl.getShaderInfoLog(shader))
        .join("\n"),
    );
  };

  return { scene, ambientLight, camera, renderer };
};

export const testRendering = (material: Material) => {
  const { scene, camera, renderer } = initScene(1, 1);
  const mesh = new Mesh(new PlaneGeometry(), material);
  scene.add(mesh);
  renderer.render(scene, camera);
};

export const testAnimateProperty = (material: IAnimatable) => {
  const setAnimate = (isAnimate: boolean) => {
    material.isAnimate = isAnimate;
    const retrievedIsAnimate = material.isAnimate;
    expect(retrievedIsAnimate).toEqual(isAnimate);
  };
  setAnimate(true);
  setAnimate(false);
};
