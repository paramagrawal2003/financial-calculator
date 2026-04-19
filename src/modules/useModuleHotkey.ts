import { useEffect } from 'react';

export function useModuleHotkey(onCalculate: () => void) {
  useEffect(() => {
    const handler = () => onCalculate();
    window.addEventListener('calculator:calculate', handler as EventListener);
    return () => window.removeEventListener('calculator:calculate', handler as EventListener);
  }, [onCalculate]);
}
