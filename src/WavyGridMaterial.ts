import {
  RAFTicker,
  type RAFTickerEventContext,
} from "@masatomakino/raf-ticker";
import type { MeshPhongMaterialParameters } from "three/webgpu";
import { GridMaterial } from "./GridMaterial.js";
import { Directions, type IWavyAnimatable } from "./interfaces.js";

/**
 * グリッド状に分割され、Wavyアニメーションを行うマテリアル。
 */
export abstract class WavyGridMaterial
  extends GridMaterial
  implements IWavyAnimatable
{
  /**
   * Elapsed time that the shader reads.
   */
  time: number = 0.0;

  /**
   * 波の速度
   * 0.5にすると1の半分の速度になる。
   * マイナスを指定すると、波の進行方向が反転する。
   */
  speed: number = -0.5;

  /**
   * 波の振幅
   * 1の場合、幅1ヘックス
   * 0.5の場合、幅2ヘックスになる
   */
  waveFrequency: number = 0.2;

  wavePow: number = 4.0;

  /**
   * 明るさの底上げ
   */
  raisedBottom: number = 0.05;

  /**
   * 波が発生する方角
   */
  direction: Directions = Directions.vertical;

  constructor(parameters?: MeshPhongMaterialParameters) {
    super(parameters);
    this.isAnimate = true;
  }

  addTime(delta: number): void {
    this.time += delta * this.speed;
  }

  /**
   * 波アニメーションを行うか否か。
   */
  get isAnimate(): boolean {
    return this._isAnimate;
  }
  set isAnimate(value: boolean) {
    if (value === this._isAnimate) return;
    this._isAnimate = value;
    if (value) {
      RAFTicker.on("onBeforeTick", this._animationListener);
    } else {
      RAFTicker.off("onBeforeTick", this._animationListener);
    }
  }
  private _isAnimate: boolean = false;

  // The "_" prefix keeps NodeMaterial.copy() from copying the listener. A clone
  // with a copied listener would advance the time of its source.
  private _animationListener = (e: RAFTickerEventContext) => {
    this.addTime(e.delta / 1000);
  };
}
