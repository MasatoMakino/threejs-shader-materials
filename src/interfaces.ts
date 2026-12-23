import type { Texture } from "three";

/**
 * 時間経過によりアニメーションするマテリアルのインターフェース。
 *
 * - アニメーションスピードspeed
 * - アニメーション再生/停止フラグisAnimate
 *
 * のそれぞれの変数にアクセスできることを保証する。
 */
export interface IAnimatable {
  /**
   * 経過時間を追加する。timeにはdelta * speedの値が加算される。speedに負の値を設定すると、アニメーションの進行方向は反転する。
   * @param delta 前回アニメーション実行時からの差分時間 単位 : 秒
   */
  addTime(delta: number): void;
  speed: number;
  isAnimate: boolean;
}

/**
 * Wavyアニメーションの波及方向を示すenum。
 */
export enum Directions {
  vertical = 4,
  horizontal = 3,
  /**
   * id値(0,0)を中心に同心円状に波及する。
   */
  radial = 5,
}

/**
 * Wavyアニメーションマテリアルのインターフェース。
 * - アニメーションの波長
 * - アニメーションの変化の深さ
 * - 波及する方向
 *
 * にアクセスできることを保証する。
 */
export interface IWavyAnimatable extends IAnimatable {
  raisedBottom: number;
  waveFrequency: number;
  wavePow: number;
  direction: Directions;
}

export interface IExpandable {
  expansionStrength: number;
}

/**
 * リピートするグリッドマテリアル用のインターフェース
 * - グリッドの分割数
 *
 * にアクセス可能なことを保証する。
 */
export interface IRepeatablePattern {
  division: number;
  divisionScaleX: number;
}

/**
 * Maskテクスチャを設定可能なマテリアル用のインターフェース
 * - maskTexture変数
 *
 * にアクセス可能なことを保証する。
 */
export interface IMaskable extends IRepeatablePattern {
  maskTexture: Texture | null;
}

/**
 * 反転可能なマテリアル用のインターフェース。
 * 反転フラグにアクセス可能なことを保証する。
 */
export interface IReversible {
  isReversed: boolean;
}

export interface ITiledFBM {
  tiles: number;
  hashLoop: number;
  amp: number;
}
