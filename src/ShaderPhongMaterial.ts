import { AdditiveBlending, type Texture } from "three";
import {
  MeshPhongNodeMaterial,
  type MeshPhongMaterialParameters,
} from "three/webgpu";

/**
 * MeshPhongMaterialに準じるNodeMaterialクラス。
 */
export class ShaderPhongMaterial extends MeshPhongNodeMaterial {
  // The base constructor calls the setter of alphaMap. An initializer here would
  // overwrite the value that the setter stored.
  declare protected _alphaMap: Texture | null;

  /**
   * @param parameters `transparent` defaults to true, because the shaders draw their patterns with alpha.
   */
  constructor(parameters?: MeshPhongMaterialParameters) {
    super();
    this.fog = false;
    this.forceSinglePass = true;
    this.transparent = true;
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

  get alphaMap(): Texture | null {
    return this._alphaMap;
  }
  set alphaMap(value: Texture | null) {
    if ((value == null) !== (this._alphaMap == null)) {
      this.needsUpdate = true;
    }
    this._alphaMap = value;
  }

  /**
   * 発光状態のために、マテリアルの設定をまとめて変更する。
   * {@link https://stackoverflow.com/questions/37647853/three-js-depthwrite-vs-depthtest-for-transparent-canvas-texture-map-on-three-p}
   */
  public startGlow(): void {
    this.alphaTest = 0.0;
    this.depthWrite = false;
    this.blending = AdditiveBlending;
  }
}
