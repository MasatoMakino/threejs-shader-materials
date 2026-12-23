import { materialOpacity, uv, vec2, vec4 } from "three/tsl";
import type { MeshPhongMaterialParameters } from "three/webgpu";
import { AnimatedPhongMaterial } from "../AnimatedPhongMaterial.js";
import { cellularNoise } from "../tsl/cellularNoise.js";
import { baseColor, materialUniform } from "../tsl/materialInput.js";

export class CellularNoiseMaterial extends AnimatedPhongMaterial {
  speed: number = -0.02;

  grid: number = 3.0;
  divisionScaleX: number = 1.0;

  constructor(parameters?: MeshPhongMaterialParameters) {
    super(parameters);

    const grid = materialUniform("grid", "float");
    const cells = vec2(
      grid.mul(materialUniform("divisionScaleX", "float")),
      grid,
    );
    const distance = cellularNoise(
      uv(),
      cells,
      materialUniform("time", "float"),
    ).toVar();

    const base = baseColor();
    this.colorNode = vec4(base.rgb.mul(distance), base.a);
    this.opacityNode = materialOpacity.mul(distance);
  }

  addTime(delta: number): void {
    if (this.isAnimate) {
      super.addTime(delta);
    }
  }
}
