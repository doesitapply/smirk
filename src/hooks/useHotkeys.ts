import { useEffect } from 'react';

type KeyCombo = string;
type Callback = (e: KeyboardEvent) => void;

export function useHotkeys(keyCombo: KeyCombo, callback: Callback, deps: any[] = []) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Ignore if typing in an input or textarea
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA' ||
        (document.activeElement as HTMLElement)?.isContentEditable
      ) {
        return;
      }

      const key = event.key.toLowerCase();
      const isCtrl = event.ctrlKey || event.metaKey;
      const isShift = event.shiftKey;
      const isAlt = event.altKey;

      const parts = keyCombo.toLowerCase().split('+');
      const targetKey = parts[parts.length - 1];
      const needsCtrl = parts.includes('ctrl') || parts.includes('cmd');
      const needsShift = parts.includes('shift');
      const needsAlt = parts.includes('alt');

      if (
        key === targetKey &&
        isCtrl === needsCtrl &&
        isShift === needsShift &&
        isAlt === needsAlt
      ) {
        if (needsCtrl || needsShift || needsAlt) {
          event.preventDefault();
        }
        callback(event);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, deps);
}
