import { clamp, materialOpacity, smoothstep } from "three/tsl";
import type { MeshPhongMaterialParameters, Node } from "three/webgpu";
import { wavyAnimation } from "../tsl/animation.js";
import { gridMask, gridUV, reversible, squareCell } from "../tsl/grid.js";
import { materialUniform } from "../tsl/materialInput.js";
import { WavyGridMaterial } from "../WavyGridMaterial.js";

/**
 * 四角形グリッドマテリアル
 */
export class SquareGridMaterial extends WavyGridMaterial {
  /**
   * グリッド線の太さ
   * 0.0で線なし、0.5でグリッド面なしになる。
   */
  gridWeight: number = 0.03;

  constructor(parameters?: MeshPhongMaterialParameters) {
    super(parameters);

    const { local, id } = squareCell(gridUV());
    const weight = clamp(
      materialUniform("gridWeight", "float").add(gridMask(id).oneMinus()),
      0.0,
      1.0,
    ).toVar();
    const margin = clamp(weight.mul(0.33), 0.03, 0.1);
    const edge = weight.oneMinus().sub(0.5).toVar();
    const inner = edge.sub(margin).toVar();

    const insideOf = (position: Node<"float">) =>
      smoothstep(edge, inner, position).mul(
        smoothstep(edge.negate(), inner.negate(), position),
      );
    const gridLine = insideOf(local.x).mul(insideOf(local.y));

    this.opacityNode = materialOpacity
      .mul(wavyAnimation(id))
      .mul(reversible(gridLine));
  }
}
