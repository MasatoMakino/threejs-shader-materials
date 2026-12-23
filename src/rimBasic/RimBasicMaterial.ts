import { Color } from "three";
import type { MeshBasicMaterialParameters } from "three/webgpu";
import { ShaderBasicMaterial } from "../ShaderBasicMaterial.js";
import { rimEffectColor } from "../tsl/rim.js";

/**
 * ジオメトリの縁を強調するマテリアル
 */
export class RimBasicMaterial extends ShaderBasicMaterial {
  rimColor: Color = new Color(1.0, 1.0, 1.0);
  rimStrength: number = 1.0;
  rimPow: number = 1.0;

  insideColor: Color = new Color(0.0, 0.0, 0.0);
  insideStrength: number = 1.0;
  insidePow: number = 1.0;

  constructor(parameters?: MeshBasicMaterialParameters) {
    super(parameters);
    this.colorNode = rimEffectColor();
  }
}
