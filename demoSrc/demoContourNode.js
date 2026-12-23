import { ContourNodeMaterial } from "../esm/index.js";
import { Common } from "./Common.js";
import { RAFTicker } from "@masatomakino/raf-ticker";
import { Fog, Mesh, PointLight, PointLightHelper, TorusGeometry } from "three";
import GUI from "lil-gui";
import { CommonGUI } from "./CommonGUI.js";

export class StudyContourMap {
  constructor() {
    const W = 640;
    const H = 480;

    const scene = Common.initScene();
    scene.fog = new Fog(0x000000, 80, 160);
    const light = Common.initLight(scene);
    const camera = Common.initCamera(scene, W, H);
    const renderer = Common.initRenderer(W, H);
    const control = Common.initControl(camera, renderer);
    Common.initHelper(scene);
    this.initObject(scene, light);
    RAFTicker.on("tick", (e) => {
      renderer.render(scene, camera);
    });
  }

  initObject(scene) {
    const spot = new PointLight(0xffffff);
    spot.power = 30_000;
    spot.position.set(5, 10, 6);
    scene.add(spot);
    const helper = new PointLightHelper(spot);
    scene.add(helper);

    const geo = new TorusGeometry(10, 4, 32, 32);
    const mat = new ContourNodeMaterial({
      opacity: 0.75,
      color: 0xff0000,
      fog: scene.fog !== undefined,
    });

    const mesh = new Mesh(geo, mat);
    scene.add(mesh);

    this.initGUI(mat);
  }

  initGUI(mat) {
    const gui = new GUI();
    CommonGUI.initMaterialFolder(gui, mat);

    const folder = gui.addFolder("ContourNodeMaterial");
    folder.add(mat, "scaleY", 0.0, 4.0);
    folder.add(mat, "smoothMin", 0.0, 1.0);
    folder.add(mat, "smoothMax", 0.0, 1.0);
  }
}

window.onload = () => {
  const study = new StudyContourMap();
};
