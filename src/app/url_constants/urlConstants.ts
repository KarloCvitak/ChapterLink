import { environment } from '../../environments/environment';

export const API_BASE_URL = environment.apiBaseUrl;

export const AUTH_ENDPOINTS = {
  LOGIN: `${API_BASE_URL}/authenticate/login`,
  REGISTER: `${API_BASE_URL}/authenticate/register`,
  CHECK_USERNAME_EMAIL: `${API_BASE_URL}/authenticate/check-username-email`,
};

export const BOOK_ENDPOINTS = {
  BOOK: `${API_BASE_URL}/books`,
  GOOGLE: `${API_BASE_URL}/books/google/`,
};

export const COMMENTS_ENDPOINTS = {
  COMMENT: `${API_BASE_URL}/comments/`,
  /** Returns comments for a given critic_id: GET /api/comments/critics/:id */
  COMMENT_FOR_REVIEW: `${API_BASE_URL}/comments/critics/`,
};

export const FOLLOWING_ENDPOINTS = {
  /** Append user_id for GET (feed), or POST/DELETE body for follow/unfollow */
  FOLLOWINGS: `${API_BASE_URL}/followings/`,
  CHECK: `${API_BASE_URL}/followings/check/`,
  FOLLOWERS: `${API_BASE_URL}/followings/followers/`,
  FOLLOWING: `${API_BASE_URL}/followings/following/`,
};

export const REVIEW_ENDPOINTS = {
  BASE: `${API_BASE_URL}/reviews`,
};

export const USER_ENDPOINTS = {
  BASE: `${API_BASE_URL}/users`,
  ROLES: `${API_BASE_URL}/user_roles`,
  SEARCH: `${API_BASE_URL}/search/users`,
};

export const LIST_ENDPOINTS = {
  BASE: `${API_BASE_URL}/lists`,
};

export const LIST_BOOK_ENDPOINTS = {
  BASE: `${API_BASE_URL}/lists_book`,
};

export const USER_BOOK_ENDPOINTS = {
  BASE: `${API_BASE_URL}/user_book`,
};

export const LIKE_ENDPOINTS = {
  BASE: `${API_BASE_URL}/likes`,
};
