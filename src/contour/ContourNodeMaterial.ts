import { DoubleSide } from "three";
import { cos, materialOpacity, positionWorld, smoothstep } from "three/tsl";
import type { MeshPhongMaterialParameters } from "three/webgpu";
import { ShaderPhongMaterial } from "../ShaderPhongMaterial.js";
import { materialUniform } from "../tsl/materialInput.js";

/**
 * Draws stripes from the world height, without a texture.
 */
export class ContourNodeMaterial extends ShaderPhongMaterial {
  /**
   * Density of the stripes.
   */
  scaleY: number = 2.0;
  smoothMin: number = 0.93;
  smoothMax: number = 1.0;

  constructor(parameters?: MeshPhongMaterialParameters) {
    super(parameters);

    this.side = DoubleSide;
    this.depthTest = false;

    this.opacityNode = materialOpacity.mul(
      smoothstep(
        materialUniform("smoothMin", "float"),
        materialUniform("smoothMax", "float"),
        cos(positionWorld.y.mul(materialUniform("scaleY", "float"))),
      ),
    );
  }
}
