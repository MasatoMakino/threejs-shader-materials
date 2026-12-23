import { Color, DoubleSide } from "three";
import { frontFacing, output, select, vec4 } from "three/tsl";
import type { MeshPhongMaterialParameters } from "three/webgpu";
import { ShaderPhongMaterial } from "../ShaderPhongMaterial.js";
import { insideClippingPlanes } from "../tsl/clipping.js";
import { materialUniform } from "../tsl/materialInput.js";

/**
 * ライトに影響を受けない、ソリッドな切断面をもつマテリアル
 */
export class SolidClippingMaterial extends ShaderPhongMaterial {
  cutSectionColor: Color = new Color(1.0, 1.0, 1.0);

  constructor(parameters?: MeshPhongMaterialParameters) {
    super(parameters);
    this.side = DoubleSide;

    this.maskNode = insideClippingPlanes();
    this.outputNode = select(
      frontFacing,
      output,
      vec4(materialUniform("cutSectionColor", "color"), output.a),
    );
  }

  /**
   * The shader depends on the number of clipping planes and on how they combine.
   */
  customProgramCacheKey(): string {
    const count = this.clippingPlanes?.length ?? 0;
    return `${super.customProgramCacheKey()}_${count}_${this.clipIntersection}`;
  }
}
