// ===== API Response =====
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error: ApiError | null;
}

export interface ApiError {
  code: string;
  message: string;
}

// ===== Auth =====
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  isNewUser: boolean;
}

// ===== User =====
export interface User {
  id: number;
  email: string;
  nickname: string;
  profileUrl?: string;
  provider: ProviderType;
  role: RoleType;
  subscriptionTier: SubscriptionTier;
  defaultSpaceId?: number;
  lastLoginAt?: string;
}

export type ProviderType = "KAKAO" | "GOOGLE" | "APPLE" | "EMAIL";
export type RoleType = "USER" | "ADMIN";
export type SubscriptionTier = "FREE" | "PREMIUM";
export type SpaceRole = "OWNER" | "ADMIN" | "EDITOR" | "MEMBER" | "GUEST";

// ===== Space =====
export interface Space {
  id: number;
  name: string;
  themeColor: string;
  coverUrl?: string;
  inviteCode: string;
  role: SpaceRole;
  memberCount: number;
}

export interface SpaceDetail extends Space {
  members: SpaceMember[];
}

export interface SpaceMember {
  id: number;
  nickname: string;
  profileUrl?: string;
  role: SpaceRole;
}

// ===== Feed =====
export interface Feed {
  id: number;
  writer: WriterInfo;
  title?: string;
  content?: string;
  metadata?: string;
  createdAt: string;
  images: ImageInfo[];
  videos: VideoInfo[];
  commentCount: number;
  likeCount: number;
  isPinned: boolean;
}

export interface WriterInfo {
  id: number;
  nickname: string;
  profileUrl?: string;
}

export interface ImageInfo {
  url: string;
  thumbnailUrl?: string;
}

export interface VideoInfo {
  url: string;
  thumbnailUrl?: string;
  duration: number;
}

export interface FeedListResponse {
  feeds: Feed[];
  nextCursor: number | null;
  hasNext: boolean;
}

// ===== Comment =====
export interface Comment {
  id: number;
  user: WriterInfo;
  content: string;
  createdAt: string;
  parentId?: number;
  depth: number;
  replies?: Comment[];
}

// ===== Schedule =====
export interface Schedule {
  id: number;
  title: string;
  startAt: string;
  endAt: string;
  isAllDay: boolean;
  spaceColor: string;
  feedId?: number;
  alerts?: string;
}

// ===== Notice =====
export interface Notice {
  id: number;
  category: NoticeCategory;
  title: string;
  content: string;
  isPinned: boolean;
  isUrgent: boolean;
  publishedAt?: string;
  createdAt: string;
}

export type NoticeCategory = "NOTICE" | "UPDATE" | "EVENT";

// ===== Feedback =====
export interface Feedback {
  id: number;
  category: FeedbackCategory;
  title: string;
  content: string;
  status: FeedbackStatus;
  screenshotUrl?: string;
  createdAt: string;
}

export type FeedbackCategory = "BUG" | "FEATURE" | "GENERAL";
export type FeedbackStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";

export interface FeedbackReply {
  id: number;
  content: string;
  adminNickname: string;
  createdAt: string;
}

// ===== Notification =====
export interface Notification {
  id: number;
  message: string;
  isRead: boolean;
  createdAt: string;
}

// ===== Subscription =====
export interface Product {
  id: number;
  name: string;
  price: number;
  durationMonths: number;
}

export interface Subscription {
  id: number;
  tier: SubscriptionTier;
  startDate: string;
  endDate: string;
  status: string;
}

// ===== Theme =====
export type ThemeMode = "light" | "dark" | "system";
export type FeedViewMode = "card" | "simple";
