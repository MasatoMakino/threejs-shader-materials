import { clamp, materialOpacity, smoothstep } from "three/tsl";
import type { MeshPhongMaterialParameters } from "three/webgpu";
import { wavyAnimation } from "../tsl/animation.js";
import { gridMask, gridUV, hexCell, reversible } from "../tsl/grid.js";
import { materialUniform } from "../tsl/materialInput.js";
import { WavyGridMaterial } from "../WavyGridMaterial.js";

/**
 * 六角形グリッドマテリアル
 */
export class HexGridMaterial extends WavyGridMaterial {
  /**
   * グリッド線の太さ
   * 0.0で線なし、0.5でグリッド面なしになる。
   */
  gridWeight: number = 0.03;

  constructor(parameters?: MeshPhongMaterialParameters) {
    super(parameters);

    const { edgeDistance, id } = hexCell(gridUV());
    const weight = clamp(
      materialUniform("gridWeight", "float").add(gridMask(id).oneMinus()),
      0.0,
      1.0,
    ).toVar();
    const margin = clamp(weight.mul(0.33), 0.0, 0.02);
    const gridLine = smoothstep(weight, weight.add(margin), edgeDistance);

    this.opacityNode = materialOpacity
      .mul(wavyAnimation(id))
      .mul(reversible(gridLine));
  }
}
