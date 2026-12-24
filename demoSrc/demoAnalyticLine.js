import { AnalyticLineMaterial } from "../esm/index.js";
import { Common } from "./Common.js";
import { RAFTicker } from "@masatomakino/raf-ticker";
import GUI from "lil-gui";
import { IcosahedronGeometry, WireframeGeometry } from "three";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { LineSegments2 as WebGLLineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { LineSegments2 } from "three/examples/jsm/lines/webgpu/LineSegments2.js";

/**
 * Compares LineMaterial (left) and AnalyticLineMaterial (right) in a renderer
 * without antialias. Both materials take `linewidth` in CSS pixels, so one set of
 * controls changes both sides.
 */
export class Study {
  constructor() {
    const W = 640;
    const H = 480;

    const scene = Common.initScene();
    const camera = Common.initCamera(scene, W, H);
    const renderer = Common.initRenderer(W, H, 0x000000, false);
    Common.initControl(camera, renderer);

    const { lines, mats } = this.initObject(scene);
    RAFTicker.on("tick", () => {
      lines.forEach((line) => {
        line.rotation.y += 0.001;
      });
      renderer.render(scene, camera);
    });
    this.initGUI(mats);
    this.initDescription(W);
  }

  initObject(scene) {
    const geometry = new LineSegmentsGeometry().fromWireframeGeometry(
      new WireframeGeometry(new IcosahedronGeometry(20, 3)),
    );

    const standardMat = new LineMaterial({
      transparent: true,
      depthWrite: false,
    });
    const standard = new WebGLLineSegments2(geometry, standardMat);
    standard.position.x = -25;
    scene.add(standard);

    const analyticMat = new AnalyticLineMaterial();
    const analytic = new LineSegments2(geometry, analyticMat);
    analytic.position.x = 25;
    scene.add(analytic);

    return { lines: [standard, analytic], mats: [standardMat, analyticMat] };
  }

  initGUI(mats) {
    const prop = { color: 0xffffff, opacity: 1, linewidth: 1 };
    const folder = new GUI().addFolder("Both materials");
    folder.addColor(prop, "color").onChange((val) => {
      mats.forEach((mat) => mat.color.setHex(val));
    });
    folder.add(prop, "opacity", 0.0, 1.0).onChange((val) => {
      mats.forEach((mat) => (mat.opacity = val));
    });
    folder.add(prop, "linewidth", 0.25, 8.0, 0.25).onChange((val) => {
      mats.forEach((mat) => (mat.linewidth = val));
    });
  }

  initDescription(width) {
    const description = document.createElement("div");
    description.style.width = `${width}px`;
    description.innerHTML = `
      <p>The renderer has no antialias (<code>antialias: false</code>). From the initial camera position:</p>
      <ul>
        <li>Left: <code>LineSegments2</code> with <code>LineMaterial</code> of three.js</li>
        <li>Right: <code>LineSegments2</code> with <code>AnalyticLineMaterial</code></li>
      </ul>
    `;
    document.body.appendChild(description);
  }
}

window.onload = () => {
  new Study();
};
