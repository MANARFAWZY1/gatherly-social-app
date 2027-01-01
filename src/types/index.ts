/** Shared API types for the Route Posts API (https://route-posts.routemisr.com). */

export type Gender = 'male' | 'female'

export interface User {
  _id: string
  name: string
  username: string
  email?: string
  photo?: string
  cover?: string
  dateOfBirth?: string
  gender?: Gender
  createdAt?: string
  followersCount?: number
  followingCount?: number
  bookmarksCount?: number
  followers?: string[]
  following?: string[]
  bookmarks?: string[]
}

/** The trimmed author object embedded in posts and comments. */
export interface Author {
  _id: string
  name: string
  username: string
  photo?: string
}

export interface Post {
  _id: string
  body?: string
  image?: string
  privacy?: string
  user: Author
  sharedPost?: Post | null
  likes: string[]
  createdAt: string
  commentsCount: number
  topComment?: Comment | null
  sharesCount?: number
  likesCount: number
  isShare?: boolean
  bookmarked?: boolean
}

export interface Comment {
  _id: string
  content: string
  commentCreator: Author
  post: string
  parentComment: string | null
  likes: string[]
  createdAt: string
  likesCount?: number
  repliesCount?: number
  isReply?: boolean
}

export interface Pagination {
  currentPage: number
  numberOfPages: number
  limit: number
  total: number
  nextPage?: number | null
}

export interface AuthSession {
  token: string
  tokenType?: string
  expiresIn?: string
  user: User
}

export interface PostsPage {
  posts: Post[]
  pagination: Pagination
}

export interface CommentsPage {
  comments: Comment[]
  pagination: Pagination
}

export interface LikeResult {
  liked: boolean
  likesCount: number
}
