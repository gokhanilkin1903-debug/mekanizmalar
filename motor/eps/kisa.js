// 46 sn'lik bölümlerin ~33 sn'lik kısa sürümü için ortak zaman eşlemesi ve sarmalayıcı.
// Kaynak yapı: kanca 0-4.3, etiketler 4.3-10.9, özet 10.9-15, 4 adım 15-33, bilgi 33-38.3, kullanım 38.3-42.5, kapanış 42.5-46
import { mkWarp } from '../engine.js';
export const WARP = [[0, 0], [4.0, 4.3], [8.6, 10.9], [10.6, 15.0], [24.6, 33.0], [28.0, 38.3], [30.3, 42.5], [33.5, 46.0]];
export const ENDCARD = 30.3;
export const kisa = base => ({ ...base, warp: mkWarp(WARP), endCard: ENDCARD });
