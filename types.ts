export interface Scenario {
  id: string;
  category: string;
  title: string;
  titleJa: string;
  initialQuestion: string;
  prompt: string;
  icon: string;
}

export enum AppState {
  LANDING = 'LANDING',
  SELECT_SCENARIO = 'SELECT_SCENARIO',
  CONVERSATION = 'CONVERSATION',
}

export interface AudioVisualizerProps {
  analyser: AnalyserNode | null;
}