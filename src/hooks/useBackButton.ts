import { useEffect, useRef } from "react";
import { App } from "@capacitor/app";
import type { PluginListenerHandle } from "@capacitor/core";
import { isNative } from "../lib/capacitor";

/**
 * Перехватывает системную кнопку Back на Android.
 * Если `handler` возвращает true — считаем, что событие обработано
 * (что-то закрыли); если false — приложение свернётся/закроется системой.
 */
export function useBackButton(handler: () => boolean): void {
  const handlerRef = useRef(handler);
  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  useEffect(() => {
    if (!isNative()) return;
    let sub: PluginListenerHandle | null = null;
    let cancelled = false;

    void App.addListener("backButton", () => {
      const handled = handlerRef.current();
      if (!handled) void App.exitApp();
    }).then((s) => {
      if (cancelled) void s.remove();
      else sub = s;
    });

    return () => {
      cancelled = true;
      sub?.remove();
    };
  }, []);
}
