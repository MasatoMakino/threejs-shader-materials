import {
  LineDashedNodeMaterial,
  type LineDashedMaterialParameters,
} from "three/webgpu";
import { materialUniform } from "./tsl/materialInput.js";

/**
 * LineDashedMaterialに準じたNodeMaterial
 */
export class ShaderLineMaterial extends LineDashedNodeMaterial {
  /**
   * Period of the dash pattern: the length of a dash plus the length of a gap.
   */
  totalSize: number = 1.0;

  constructor(parameters?: LineDashedMaterialParameters) {
    super();
    this.fog = false;
    this.forceSinglePass = true;
    this.dashSize = 1.0;
    this.setValues(parameters ?? {});

    this.gapSizeNode = materialUniform("totalSize", "float").sub(
      materialUniform("dashSize", "float"),
    );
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
