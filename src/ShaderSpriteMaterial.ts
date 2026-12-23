import { Vector2 } from "three";
import {
  float,
  materialRotation,
  modelViewMatrix,
  modelWorldMatrix,
  rotate,
  vec2,
  vec4,
} from "three/tsl";
import {
  SpriteNodeMaterial,
  type Node,
  type NodeBuilder,
  type SpriteMaterialParameters,
} from "three/webgpu";
import { materialUniform } from "./tsl/materialInput.js";

/**
 * SpriteMaterialに準じたNodeMaterial
 */
export class ShaderSpriteMaterial extends SpriteNodeMaterial {
  /**
   * Anchor point of the sprite. The offset adds to the offset of `Sprite.center`.
   */
  center: Vector2 = new Vector2(0.5, 0.5);

  constructor(parameters?: SpriteMaterialParameters) {
    super();
    this.fog = false;
    this.forceSinglePass = true;
    this.transparent = false;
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

  setupPositionView(builder: NodeBuilder) {
    const position = vec4(
      super.setupPositionView(builder) as unknown as Node<"vec4">,
    );
    const isPerspective = (
      builder.camera as { isPerspectiveCamera?: boolean } | null
    )?.isPerspectiveCamera;

    let scale: Node<"vec2"> = vec2(
      modelWorldMatrix.mul(vec4(1.0, 0.0, 0.0, 0.0)).xyz.length(),
      modelWorldMatrix.mul(vec4(0.0, 1.0, 0.0, 0.0)).xyz.length(),
    );
    if (isPerspective && !this.sizeAttenuation) {
      scale = scale.mul(
        modelViewMatrix.mul(vec4(0.0, 0.0, 0.0, 1.0)).z.negate(),
      );
    }

    const offset = materialUniform("center", "vec2").sub(0.5).mul(scale);
    return vec4(
      position.xy.sub(rotate(offset, float(materialRotation))),
      position.zw,
    );
  }
}
