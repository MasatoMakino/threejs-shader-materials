import { RepeatWrapping, Vector2, type Texture } from "three";
import { cos, length, max, rotateUV, sin, uv, vec2, vec4 } from "three/tsl";
import type { MeshPhongMaterialParameters } from "three/webgpu";
import { AnimatedPhongMaterial } from "../AnimatedPhongMaterial.js";
import { materialTexture, materialUniform } from "../tsl/materialInput.js";

/**
 * リピートモードは強制的にRepeatWrappingに
 */
const setRepeat = (value: Texture | null) => {
  if (value) {
    value.wrapS = RepeatWrapping;
    value.wrapT = RepeatWrapping;
  }
};

/**
 * 渦巻き状にUV座標を変形させるマテリアル
 */
export class SwirlMaterial extends AnimatedPhongMaterial {
  speed: number = -0.02;

  uvRotation: number = 0.0;
  swirlRotation: number = 3.14;
  radius: number = 0.5;
  center: Vector2 = new Vector2(0.5, 0.5);

  // No initializer, for the same reason as _alphaMap of ShaderPhongMaterial.
  declare protected _map: Texture | null;

  constructor(parameters?: MeshPhongMaterialParameters) {
    super(parameters);

    const center = materialUniform("center", "vec2");
    const radius = materialUniform("radius", "float");

    const offset = rotateUV(
      uv(),
      materialUniform("uvRotation", "float").negate(),
      center,
    )
      .sub(center)
      .toVar();
    // 1 at the center, 0 outside the radius
    const percent = max(radius.sub(length(offset)).div(radius), 0.0).toVar();
    const theta = percent
      .mul(percent)
      .mul(materialUniform("swirlRotation", "float"))
      .toVar();
    const swirlUV = vec2(
      offset.x.mul(cos(theta)).sub(offset.y.mul(sin(theta))),
      offset.x.mul(sin(theta)).add(offset.y.mul(cos(theta))),
    )
      .add(center)
      .add(materialUniform("time", "float"))
      .toVar();

    this.colorNode = vec4(materialUniform("color", "color"), 1.0).mul(
      materialTexture("map", swirlUV),
    );
    this.opacityNode = materialUniform("opacity", "float").mul(
      materialTexture("alphaMap", swirlUV).g,
    );
  }

  get map(): Texture | null {
    return this._map;
  }
  set map(value: Texture | null) {
    if ((value == null) !== (this._map == null)) {
      this.needsUpdate = true;
    }
    this._map = value;
    setRepeat(value);
  }

  get alphaMap(): Texture | null {
    return super.alphaMap;
  }
  set alphaMap(value: Texture | null) {
    super.alphaMap = value;
    setRepeat(value);
  }

  addTime(delta: number): void {
    if (this.isAnimate) {
      super.addTime(delta);
    }
  }
}
