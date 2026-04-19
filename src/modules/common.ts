import { CalculatorRecord } from '../types';

export interface ModuleProps {
  savedState: Record<string, string>;
  onStateChange: (state: Record<string, string>) => void;
  onRecord: (record: CalculatorRecord) => void;
  studyMode: boolean;
}
