export type PageId =
  | 'opening'
  | 'panda'
  | 'flowers'
  | 'surprise'
  | 'balloons'
  | 'lock'
  | 'songs'
  | 'letter'
  | 'wishes'
  | 'finale';

export interface PageMeta {
  id: PageId;
  chapterNumber: string;
  navLabel: string;
  title: string;
}

export interface GreetingConfig {
  recipientName: string;
  milestoneLabel: string;
  senderName: string;
  dateLabel: string;
  dedicationQuote: string;
  postscriptNote: string;
}

export interface MultilingualName {
  index: number;
  name: string;
  scriptLabel: string;
}

export interface MemoryPlate {
  id: string;
  chapter: string;
  category: 'Gatherings' | 'Travels' | 'Quiet Mornings';
  title: string;
  date: string;
  location: string;
  imageUrl?: string;
  imageAlt: string;
  caption: string;
  story: string;
  accentTone: string;
}

export interface WishEntry {
  id: string;
  author: string;
  relation: string;
  city: string;
  message: string;
  date: string;
}

export interface GiftVoucher {
  id: string;
  edition: string;
  title: string;
  subtitle: string;
  description: string;
  validity: string;
}
