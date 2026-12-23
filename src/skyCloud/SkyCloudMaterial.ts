import { Color } from "three";
import { clamp, materialOpacity, mix, uv, vec2, vec4 } from "three/tsl";
import type { MeshPhongMaterialParameters } from "three/webgpu";
import { AnimatedPhongMaterial } from "../AnimatedPhongMaterial.js";
import { cloudFBM } from "../tsl/cloudFBM.js";
import { baseColor, materialUniform } from "../tsl/materialInput.js";

/**
 * 平面上に雲模様を描画するマテリアル
 */
export class SkyCloudMaterial extends AnimatedPhongMaterial {
  speed: number = -0.02;

  scale: number = 3.0;
  cloudTransformSpeed: number = 0.15;
  cloudVolume: number = 16.0;

  cloudBottomVolume: number = 0.08;
  cloudBottomSaturation: number = 0.5;

  skyColor: Color = new Color(0.101961, 0.619608, 0.666667);

  constructor(parameters?: MeshPhongMaterialParameters) {
    super(parameters);

    const time = materialUniform("time", "float");
    const transform = time
      .mul(materialUniform("cloudTransformSpeed", "float"))
      .toVar();
    const position = uv()
      .mul(materialUniform("scale", "float"))
      .add(time)
      .toVar();

    const q = vec2(
      cloudFBM(position.add(time)),
      cloudFBM(position.add(vec2(1.0))),
    );
    const warped = position.add(q).toVar();
    const r = vec2(
      cloudFBM(warped.add(vec2(1.7, 9.2)).add(transform.mul(0.15))),
      cloudFBM(warped.add(vec2(8.3, 2.8)).add(transform.mul(0.126))),
    );
    const f = cloudFBM(position.add(r)).toVar();

    const f2 = f.mul(f).toVar();
    const cloudVolume = materialUniform("cloudVolume", "float");
    const volume = f2.mul(f2).mul(f).mul(cloudVolume).toVar();
    const alpha = clamp(f2.mul(cloudVolume).mul(0.03).add(volume), 0.0, 1.0);

    const base = baseColor();
    const cloudBottomColor = materialUniform("skyColor", "color").mul(
      materialUniform("cloudBottomSaturation", "float"),
    );
    const cloudBottomRate = clamp(
      volume.mul(materialUniform("cloudBottomVolume", "float")),
      0.0,
      1.0,
    );
    this.colorNode = vec4(
      mix(base.rgb, cloudBottomColor, cloudBottomRate),
      base.a,
    );
    this.opacityNode = materialOpacity.mul(alpha);
  }
}
