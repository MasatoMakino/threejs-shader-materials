import { clamp, materialOpacity, max, smoothstep, uv, vec4 } from "three/tsl";
import type { MeshPhongMaterialParameters } from "three/webgpu";
import { AnimatedPhongMaterial } from "../AnimatedPhongMaterial.js";
import type { ITiledFBM } from "../interfaces.js";
import { baseColor, materialUniform } from "../tsl/materialInput.js";
import { facingRatio, rimGlow } from "../tsl/rim.js";
import { tilingFBM, tilingFBMWarp } from "../tsl/tilingFBM.js";

/**
 * FBMノイズを使った炎の表現
 */
export class FBMFireMaterial
  extends AnimatedPhongMaterial
  implements ITiledFBM
{
  tiles: number = 2.0;
  hashLoop: number = 8.0;
  amp: number = 0.5;

  strength: number = 0.45;
  bloom: number = 0.1;
  rimStrength: number = 1.0;
  rimPow: number = 1.0;

  constructor(parameters?: MeshPhongMaterialParameters) {
    super(parameters);

    const height = uv().y;
    const noiseUV = uv().mul(materialUniform("tiles", "float")).toVar();
    const rim = clamp(rimGlow(facingRatio()), 0.0, 1.0);
    const fire = tilingFBM(noiseUV.add(tilingFBMWarp(noiseUV)))
      .add(height.oneMinus())
      .mul(height.oneMinus())
      .mul(rim.oneMinus())
      .toVar();

    const strength = materialUniform("strength", "float").oneMinus();
    const bloom = materialUniform("bloom", "float").oneMinus();

    const base = baseColor();
    this.colorNode = vec4(
      base.rgb.add(smoothstep(bloom.sub(0.4), bloom, fire)),
      base.a,
    );
    this.opacityNode = materialOpacity.mul(
      smoothstep(max(strength.sub(0.4), 0.0), strength, fire),
    );
  }
}
