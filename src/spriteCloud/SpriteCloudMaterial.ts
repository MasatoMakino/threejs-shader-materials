import { Color } from "three";
import { mix, smoothstep, uv, vec4 } from "three/tsl";
import type { SpriteMaterialParameters } from "three/webgpu";
import { ShaderSpriteMaterial } from "../ShaderSpriteMaterial.js";
import { materialTexture, materialUniform } from "../tsl/materialInput.js";

/**
 * スプライトで雲を描画するマテリアル
 */
export class SpriteCloudMaterial extends ShaderSpriteMaterial {
  rimStrength: number = 0.2;
  bottomStrength: number = 0.75;
  rimColor: Color = new Color(0xffffff);
  skyColor: Color = new Color(0xcccccc);
  rimCenter: number = 0.6;
  rimRange: number = 0.15;

  constructor(parameters?: SpriteMaterialParameters) {
    super(parameters);

    const texel = materialTexture("map", uv()).toVar();
    const rimCenter = materialUniform("rimCenter", "float");
    const rimRange = materialUniform("rimRange", "float");

    const bottom = texel.g
      .oneMinus()
      .mul(materialUniform("bottomStrength", "float"));
    const edge = smoothstep(rimCenter.sub(rimRange), rimCenter, texel.a).sub(
      smoothstep(rimCenter, rimCenter.add(rimRange), texel.a),
    );

    const cloudColor = mix(
      materialUniform("color", "color"),
      materialUniform("skyColor", "color"),
      bottom,
    );
    const rim = materialUniform("rimColor", "color")
      .mul(edge)
      .mul(materialUniform("rimStrength", "float"));

    this.colorNode = vec4(cloudColor.add(rim), texel.a);
  }
}
