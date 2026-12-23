import {
  clamp,
  float,
  length,
  materialOpacity,
  normalize,
  smoothstep,
  vec2,
} from "three/tsl";
import type { MeshPhongMaterialParameters } from "three/webgpu";
import { wavyAnimation } from "../tsl/animation.js";
import { gridMask, gridUV, reversible, staggeredCell } from "../tsl/grid.js";
import { materialUniform } from "../tsl/materialInput.js";
import { WavyGridMaterial } from "../WavyGridMaterial.js";

/**
 * MaskMapをハーフトーン分解するマテリアル
 */
export class HalftoneGridMaterial extends WavyGridMaterial {
  radius: number = 0.75;

  constructor(parameters?: MeshPhongMaterialParameters) {
    super(parameters);

    const { local, id } = staggeredCell(gridUV(), normalize(vec2(1.0, 1.73)));
    const distance = length(local)
      .mul(4.0)
      .div(materialUniform("radius", "float"))
      .div(gridMask(id));
    const halftoneDot = smoothstep(
      0.0,
      0.1,
      clamp(float(1.0).sub(distance), 0.0, 1.0),
    );

    this.opacityNode = materialOpacity
      .mul(wavyAnimation(id))
      .mul(reversible(halftoneDot));
  }
}
