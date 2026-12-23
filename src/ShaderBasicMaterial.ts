import {
  MeshBasicNodeMaterial,
  type MeshBasicMaterialParameters,
} from "three/webgpu";

/**
 * MeshBasicMaterialに準じたNodeMaterial
 */
export class ShaderBasicMaterial extends MeshBasicNodeMaterial {
  constructor(parameters?: MeshBasicMaterialParameters) {
    super();
    this.fog = false;
    this.forceSinglePass = true;
    this.setValues(parameters ?? {});
  }

  /**
   * Alias of `opacity`.
   */
  get uniformOpacity(): number {
    return this.opacity;
  }
  set uniformOpacity(value: number) {
    this.opacity = value;
  }
}
