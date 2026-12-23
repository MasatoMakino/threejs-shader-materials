import { clamp, materialOpacity, smoothstep } from "three/tsl";
import type { MeshPhongMaterialParameters, Node } from "three/webgpu";
import { wavyAnimation } from "../tsl/animation.js";
import { gridMask, gridUV, reversible, squareCell } from "../tsl/grid.js";
import { materialUniform } from "../tsl/materialInput.js";
import { WavyGridMaterial } from "../WavyGridMaterial.js";

/**
 * 十字線を正方形グリッドの中心に描画するマテリアル。
 */
export class CrossGridMaterial extends WavyGridMaterial {
  /**
   * グリッド線の太さ
   * 0.0で線なし、0.5でグリッド面なしになる。
   */
  gridWeight: number = 0.03;
  radius: number = 0.15;

  constructor(parameters?: MeshPhongMaterialParameters) {
    super(parameters);

    const { local, id } = squareCell(gridUV());
    const weight = clamp(
      materialUniform("gridWeight", "float"),
      0.0,
      1.0,
    ).toVar();
    const margin = clamp(weight.mul(0.33), 0.0, 0.05).toVar();

    const line = (position: Node<"float">) =>
      smoothstep(weight.add(margin).negate(), weight.negate(), position).sub(
        smoothstep(weight, weight.add(margin), position),
      );
    const cross = clamp(line(local.x).add(line(local.y)), 0.0, 1.0);

    // 半径でマスク
    const radius = materialUniform("radius", "float")
      .sub(gridMask(id).oneMinus())
      .toVar();
    const outsideOf = (position: Node<"float">) =>
      smoothstep(radius, radius.add(margin), position).add(
        smoothstep(radius.negate(), radius.add(margin).negate(), position),
      );
    const gridLine = clamp(
      cross.sub(outsideOf(local.x)).sub(outsideOf(local.y)),
      0.0,
      1.0,
    );

    this.opacityNode = materialOpacity
      .mul(wavyAnimation(id))
      .mul(reversible(gridLine));
  }
}
