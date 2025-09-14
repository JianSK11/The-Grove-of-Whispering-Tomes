// Fix: Created this file to define shared types and resolve import errors.
export interface Book {
  id: string;
  title: string;
  author: string;
  description: string;
  price: number;
  coverImageUrl: string;
  pdfUrl: string;
  payPalLink: string;
  category: 'fiction' | 'non-fiction';
}

export interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export interface User {
  name: string;
  email: string;
  picture: string;
}

export interface Goal {
  quantity: number;
  timeframe: 'month' | 'year';
}

export interface LibraryItem {
  bookId: string;
  addedDate: number; // UTC timestamp
}

export interface ReaderProfileData {
  library: LibraryItem[];
  goal?: Goal;
  generatedFanPhoto?: boolean;
  generatedVideo?: boolean;
}

export type ReactionType = 'like' | 'love' | 'cry' | 'mad';

export interface Reaction {
  userId: string; // user.email can be the unique ID
  type: ReactionType;
}

export interface Comment {
  id: string;
  user: User;
  text: string;
  timestamp: number;
}

export interface Rating {
  userId: string;
  value: number; // 1-5
}

// Book Club Types
export interface DiscussionPost {
  id: string;
  user: User;
  title: string;
  content: string;
  timestamp: number;
  replies: Comment[];
}

export interface BookClubMember {
  userId: string; // user.email
  name: string;
  picture: string;
  joinedDate: number;
}

export interface BookClub {
  bookId: string;
  members: BookClubMember[];
  discussionPosts: DiscussionPost[];
}
