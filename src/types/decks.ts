export interface SlideStat {
  label: string;
  value: string;
  subtext?: string;
}

export interface SlideCard {
  title: string;
  badge?: string;
  items: string[];
}

export interface SlideTable {
  headers: string[];
  rows: string[][];
}

export interface SlideData {
  id: number;
  slideNumber: number;
  title: string;
  subtitle?: string;
  category: string;
  stats?: SlideStat[];
  cards?: SlideCard[];
  table?: SlideTable;
  bulletPoints?: string[];
  callout?: {
    type: 'info' | 'success' | 'warning' | 'quote';
    text: string;
  };
  speakerNotes: string;
  interactiveWidget?: 'phased-array' | 'link-budget' | 'antenna-studio';
}

export interface DeckData {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  audience: string;
  slideCount: number;
  filename: string;
  themeColor: string;
  slides: SlideData[];
}
