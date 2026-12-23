import { Color } from "three";
import { clamp, materialOpacity, smoothstep, uv, vec4 } from "three/tsl";
import type { MeshPhongMaterialParameters } from "three/webgpu";
import type { ITiledFBM } from "../interfaces.js";
import { ShaderPhongMaterial } from "../ShaderPhongMaterial.js";
import { baseColor, materialUniform } from "../tsl/materialInput.js";
import { tilingFBM } from "../tsl/tilingFBM.js";

/**
 * FBMノイズを使ったディゾルブマテリアル
 */
export class FBMDissolveMaterial
  extends ShaderPhongMaterial
  implements ITiledFBM
{
  tiles: number = 2.0;
  hashLoop: number = 8.0;
  amp: number = 0.5;

  progress: number = 0.0;
  edgeWeight: number = 0.1;
  edgeColor: Color = new Color(1.0, 1.0, 1.0);

  constructor(parameters?: MeshPhongMaterialParameters) {
    super(parameters);

    const progress = materialUniform("progress", "float");
    const edgeWeight = materialUniform("edgeWeight", "float");
    const noise = tilingFBM(
      uv().mul(materialUniform("tiles", "float")),
    ).toVar();

    const edge = clamp(
      smoothstep(progress.sub(edgeWeight), progress, noise).sub(
        smoothstep(progress, progress.add(edgeWeight), noise),
      ),
      0.0,
      1.0,
    );

    const base = baseColor();
    this.colorNode = vec4(
      base.rgb.add(materialUniform("edgeColor", "color").mul(edge)),
      base.a,
    );
    this.opacityNode = materialOpacity.mul(
      smoothstep(progress.sub(0.01), progress, noise).oneMinus(),
    );
  }
}
