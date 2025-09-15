export interface Koma {
  id: string;
  imagePath: string;
  pageNumber: number;
  komaNumber: number;
  isClickable?: boolean;
}

export interface Page {
  pageNumber: number;
  komas: Koma[];
  layout: 'single' | 'grid-6' | 'grid-4' | 'custom';
}

export interface Spread {
  id: number;
  leftPage?: Page | 'cover' | 'empty';
  rightPage?: Page | 'cover' | 'empty';
}

export interface MangaData {
  title: string;
  coverFront: string;
  coverBack?: string;
  spreads: Spread[];
}