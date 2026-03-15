/** All shared domain interfaces for ChapterLink */

export interface UserBook {
  google_books_id: string;
  title: string;
  authors: string;
  cover_image: string;
  published_date: string;
}

/** Builds a UserBook payload from a raw Google Books API volume item */
export function toUserBook(googleBooksItem: GoogleBooksVolume): UserBook {
  return {
    google_books_id: googleBooksItem.id,
    title: googleBooksItem.volumeInfo.title,
    authors: googleBooksItem.volumeInfo.authors?.join(', ') ?? '',
    cover_image: googleBooksItem.volumeInfo.imageLinks?.thumbnail ?? '',
    published_date: googleBooksItem.volumeInfo.publishedDate ?? '',
  };
}

export interface GoogleBooksVolumeInfo {
  title: string;
  authors?: string[];
  publishedDate?: string;
  description?: string;
  imageLinks?: { thumbnail?: string; smallThumbnail?: string };
  categories?: string[];
  averageRating?: number;
}

export interface GoogleBooksVolume {
  id: string;
  volumeInfo: GoogleBooksVolumeInfo;
}

export interface GoogleBooksResponse {
  totalItems: number;
  items: GoogleBooksVolume[];
}

export interface AppUser {
  user_id: number;
  username: string;
  email: string;
}

export interface Role {
  role_id: number;
  role_name: string;
}

export interface Review {
  critic_id: number;
  user_id: number;
  google_books_id: string;
  rating: number;
  review_text: string;
  created_at: string;
  User: Pick<AppUser, 'username'>;
  Book: {
    book_id: number;
    google_books_id: string;
    title: string;
    cover_image?: string;
  };
}

export interface Like {
  like_id: number;
  critic_id: number;
  user_id: number;
  created_at: string;
  User: Pick<AppUser, 'username'>;
}

export interface LikeUser {
  user_id: number;
  username: string;
}

export interface Comment {
  comment_id: number;
  critic_id: number;
  user_id: number;
  comment_text: string;
  created_at: string;
  parent_comment_id?: number | null;
  upvote_count?: number;
  hasVoted?: boolean;
  replies?: Comment[];
  User: Pick<AppUser, 'username'>;
}

export interface CustomList {
  list_id: number;
  user_id: number;
  title: string;
  description?: string;
}

export interface CustomListBook {
  list_book_id: number;
  list_id: number;
  google_books_id: string;
  description?: string;
  Book: UserBook;
}

/** Centralised like-state for a single review, used by multiple components */
export interface ReviewLikeState {
  count: number;
  hasLiked: boolean;
  users: LikeUser[];
}
