import { Capacitor } from "@capacitor/core";

export const isNative = (): boolean => Capacitor.isNativePlatform();
export const platform = (): string => Capacitor.getPlatform();
export const isAndroid = (): boolean => platform() === "android";
export const isIOS = (): boolean => platform() === "ios";

/**
 * Стабильный 31-битный положительный integer ID из строки —
 * нужен для @capacitor/local-notifications (которая ждёт integer).
 */
export function stableIntId(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 31 + input.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) || 1;
}
