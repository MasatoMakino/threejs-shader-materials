import type { Texture } from "three";
import type { IMaskable, IReversible } from "./interfaces.js";
import { ShaderPhongMaterial } from "./ShaderPhongMaterial.js";

/**
 * グリッド状に分割されたマテリアル。
 */
export abstract class GridMaterial
  extends ShaderPhongMaterial
  implements IReversible, IMaskable
{
  division: number = 32.0;
  divisionScaleX: number = 1.0;

  // NodeMaterial.copy() copies an "is" property only when it has a setter.
  get isReversed(): boolean {
    return this._isReversed;
  }
  set isReversed(value: boolean) {
    this._isReversed = value;
  }
  private _isReversed: boolean = false;

  get maskTexture(): Texture | null {
    return this._maskTexture;
  }
  set maskTexture(value: Texture | null) {
    if ((value == null) !== (this._maskTexture == null)) {
      this.needsUpdate = true;
    }
    this._maskTexture = value;
  }
  private _maskTexture: Texture | null = null;

  /**
   * The shader depends on the presence of `maskTexture`, which three.js does not track.
   */
  customProgramCacheKey(): string {
    return `${super.customProgramCacheKey()}_${this.maskTexture != null}`;
  }
}
