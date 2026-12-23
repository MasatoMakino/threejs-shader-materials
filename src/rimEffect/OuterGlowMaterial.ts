import { vec3 } from "three/tsl";
import type { MeshPhongMaterialParameters } from "three/webgpu";
import type { IExpandable } from "../interfaces.js";
import { expandedPosition } from "../tsl/expansion.js";
import { RimEffectMaterial } from "./RimEffectMaterial.js";

/**
 * モデルの外周を発光させるマテリアル。
 * 縁の発光と膨張を掛け合わせて、元のモデルの周辺を発光させる。
 * Lights and `emissive` do not affect this material.
 */
export class OuterGlowMaterial
  extends RimEffectMaterial
  implements IExpandable
{
  expansionStrength: number = 0.0;

  constructor(parameters?: MeshPhongMaterialParameters) {
    super(parameters);
    this.lights = false;
    this.emissiveNode = vec3(0.0);
    this.positionNode = expandedPosition();
  }
}
