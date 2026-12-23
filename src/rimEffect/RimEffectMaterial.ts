import { Color } from "three";
import type { MeshPhongMaterialParameters } from "three/webgpu";
import { ShaderPhongMaterial } from "../ShaderPhongMaterial.js";
import { rimEffectColor } from "../tsl/rim.js";

/**
 * 縁を発光させるマテリアル
 */
export class RimEffectMaterial extends ShaderPhongMaterial {
  rimColor: Color = new Color(1.0, 1.0, 1.0);
  rimStrength: number = 1.0;
  rimPow: number = 1.0;

  insideColor: Color = new Color(0.0, 0.0, 0.0);
  insideStrength: number = 1.0;
  insidePow: number = 1.0;

  constructor(parameters?: MeshPhongMaterialParameters) {
    super(parameters);
    this.colorNode = rimEffectColor();
  }
}
