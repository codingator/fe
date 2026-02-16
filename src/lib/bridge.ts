/**
 * WebView Bridge — 네이티브 앱 연동 유틸리티
 *
 * 네이티브 앱(Android/iOS)과의 통신을 위한 브릿지.
 * 브라우저 환경에서는 fallback 동작 수행.
 */

interface DarakBridge {
  requestOAuth: (provider: string) => Promise<string>;
  pickImage: (options?: { maxCount?: number }) => Promise<string[]>;
  shareText: (text: string) => void;
  shareUrl: (url: string) => void;
  getDeviceInfo: () => Promise<{ platform: string; version: string; model: string }>;
  setStatusBarColor: (color: string) => void;
  hapticFeedback: (type: "light" | "medium" | "heavy") => void;
}

declare global {
  interface Window {
    DarakBridge?: DarakBridge;
  }
}

export function isNativeApp(): boolean {
  return typeof window !== "undefined" && !!window.DarakBridge;
}

export async function pickImage(maxCount = 10): Promise<string[]> {
  if (window.DarakBridge?.pickImage) {
    return window.DarakBridge.pickImage({ maxCount });
  }
  // Fallback: file input
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.multiple = maxCount > 1;
    input.onchange = () => {
      const files = Array.from(input.files || []);
      const urls = files.map((f) => URL.createObjectURL(f));
      resolve(urls);
    };
    input.click();
  });
}

export function shareText(text: string): void {
  if (window.DarakBridge?.shareText) {
    window.DarakBridge.shareText(text);
    return;
  }
  if (navigator.share) {
    navigator.share({ text }).catch(() => {});
  } else {
    navigator.clipboard.writeText(text).catch(() => {});
  }
}

export function shareUrl(url: string): void {
  if (window.DarakBridge?.shareUrl) {
    window.DarakBridge.shareUrl(url);
    return;
  }
  if (navigator.share) {
    navigator.share({ url }).catch(() => {});
  } else {
    navigator.clipboard.writeText(url).catch(() => {});
  }
}

export async function getDeviceInfo(): Promise<{ platform: string; version: string; model: string }> {
  if (window.DarakBridge?.getDeviceInfo) {
    return window.DarakBridge.getDeviceInfo();
  }
  return {
    platform: "web",
    version: navigator.userAgent,
    model: "browser",
  };
}

export function hapticFeedback(type: "light" | "medium" | "heavy" = "light"): void {
  if (window.DarakBridge?.hapticFeedback) {
    window.DarakBridge.hapticFeedback(type);
  }
}
