import type { MeshPhongMaterialParameters } from "three/webgpu";
import type { IExpandable } from "../interfaces.js";
import { ShaderPhongMaterial } from "../ShaderPhongMaterial.js";
import { expandedPosition } from "../tsl/expansion.js";

export class ExpansionMaterial
  extends ShaderPhongMaterial
  implements IExpandable
{
  expansionStrength: number = 0.0;

  constructor(parameters?: MeshPhongMaterialParameters) {
    super(parameters);
    this.positionNode = expandedPosition();
  }
}
