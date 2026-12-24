import { AnalyticLineMaterial } from "../esm/index.js";
import { Common } from "./Common.js";
import { CommonGUI } from "./CommonGUI.js";
import { RAFTicker } from "@masatomakino/raf-ticker";
import GUI from "lil-gui";
import {
  Fog,
  IcosahedronGeometry,
  LineBasicMaterial,
  LineSegments,
  WireframeGeometry,
} from "three";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { LineSegments2 } from "three/examples/jsm/lines/webgpu/LineSegments2.js";

/**
 * Compares LineBasicMaterial (left) and AnalyticLineMaterial (right) in a renderer
 * without antialias.
 */
export class Study {
  constructor() {
    const W = 640;
    const H = 480;

    const scene = Common.initScene();
    scene.fog = new Fog(0x000000, 80, 160);

    const camera = Common.initCamera(scene, W, H);
    const renderer = Common.initRenderer(W, H, 0x000000, false);
    Common.initControl(camera, renderer);

    const { lines, mat } = this.initObject(scene);
    RAFTicker.on("tick", () => {
      lines.forEach((line) => {
        line.rotation.y += 0.001;
      });
      renderer.render(scene, camera);
    });
    this.initGUI(mat);
    this.initDescription(W);
  }

  initObject(scene) {
    const wireframe = new WireframeGeometry(new IcosahedronGeometry(20, 3));

    const basic = new LineSegments(wireframe, new LineBasicMaterial());
    basic.position.x = -25;
    scene.add(basic);

    const mat = new AnalyticLineMaterial({ linewidth: 1, fog: true });
    const analytic = new LineSegments2(
      new LineSegmentsGeometry().fromWireframeGeometry(wireframe),
      mat,
    );
    analytic.position.x = 25;
    scene.add(analytic);

    return { lines: [basic, analytic], mat };
  }

  initGUI(mat) {
    const gui = new GUI();
    const folder = gui.addFolder("AnalyticLineMaterial");
    CommonGUI.initColorGUI(folder, mat);
    folder.add(mat, "opacity", 0.0, 1.0);
    folder.add(mat, "linewidth", 0.25, 8.0, 0.25);
  }

  initDescription(width) {
    const description = document.createElement("div");
    description.style.width = `${width}px`;
    description.innerHTML = `
      <p>The renderer has no antialias (<code>antialias: false</code>). From the initial camera position:</p>
      <ul>
        <li>Left: <code>LineSegments</code> with <code>LineBasicMaterial</code></li>
        <li>Right: <code>LineSegments2</code> with <code>AnalyticLineMaterial</code></li>
      </ul>
    `;
    document.body.appendChild(description);
  }
}

window.onload = () => {
  new Study();
};
