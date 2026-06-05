import { useEffect } from "react";
import { StatusBar, Style } from "@capacitor/status-bar";
import { isAndroid, isNative } from "../lib/capacitor";

/** Подстраивает цвет/стиль системного статус-бара под тему приложения. */
export function useNativeStatusBar(isDark: boolean): void {
  useEffect(() => {
    if (!isNative()) return;
    (async () => {
      try {
        await StatusBar.setStyle({ style: isDark ? Style.Dark : Style.Light });
        if (isAndroid()) {
          await StatusBar.setBackgroundColor({
            color: isDark ? "#1a1820" : "#f7f4f0",
          });
        }
      } catch (err) {
        console.warn("[statusBar] failed", err);
      }
    })();
  }, [isDark]);
}
