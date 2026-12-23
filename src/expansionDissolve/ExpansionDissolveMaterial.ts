import { Color } from "three";
import {
  clamp,
  mix,
  normalLocal,
  positionLocal,
  select,
  sin,
  uv,
  varying,
  vec2,
  vec4,
} from "three/tsl";
import type { MeshPhongMaterialParameters } from "three/webgpu";
import { AnimatedPhongMaterial } from "../AnimatedPhongMaterial.js";
import type { ITiledFBM } from "../interfaces.js";
import {
  baseColor,
  materialTexture,
  materialUniform,
} from "../tsl/materialInput.js";
import { tilingFBM, tilingFBMWarp } from "../tsl/tilingFBM.js";

/**
 * FBMノイズによるジオメトリの膨張でディゾルブを行うマテリアル。
 * 爆発しながら消滅するような表現になる。
 * 膨張の進行度合いはprogressで制御する。
 */
export class ExpansionDissolveMaterial
  extends AnimatedPhongMaterial
  implements ITiledFBM
{
  tiles: number = 2.0;
  hashLoop: number = 8.0;
  amp: number = 0.5;

  scaleMax: number = 20.0;
  progress: number = 0.0;
  dissolveColor: Color = new Color(1.0, 1.0, 1.0);
  dissolveOutColor: Color = new Color(0.0, 0.0, 0.0);

  constructor(parameters?: MeshPhongMaterialParameters) {
    super(parameters);

    const progress = materialUniform("progress", "float");

    // The vertices at a pole of a sphere differ in uv.x. One shared value keeps
    // the pole closed.
    const isPole = uv().y.greaterThan(0.99).or(uv().y.lessThan(0.01));
    const noiseUV = vec2(select(isPole, 0.5, uv().x), uv().y);
    const noise = tilingFBM(
      noiseUV
        .mul(materialUniform("tiles", "float"))
        .add(tilingFBMWarp(noiseUV)),
    ).mul(progress);
    const bottom = clamp(progress.sub(0.5), 0.0, 0.5).mul(2.0);
    const dissolve = varying(clamp(noise.add(bottom), 0.0, 1.0));

    this.positionNode = positionLocal.add(
      normalLocal.mul(dissolve).mul(materialUniform("scaleMax", "float")),
    );

    const base = baseColor();
    const glow = materialUniform("dissolveColor", "color").mul(
      sin(progress.mul(Math.PI)),
    );
    this.colorNode = vec4(
      mix(
        base.rgb.add(glow),
        materialUniform("dissolveOutColor", "color"),
        dissolve,
      ),
      base.a.mul(materialUniform("opacity", "float")).sub(dissolve),
    );
    // colorNode already includes the opacity, which applies before the subtraction.
    this.opacityNode = materialTexture("alphaMap", uv()).g;
  }

  addTime(delta: number): void {
    if (this.isAnimate) {
      super.addTime(delta);
    }
  }
}
