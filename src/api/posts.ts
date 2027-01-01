import { api } from './client'
import type { LikeResult, Post, PostsPage } from '../types'

interface Envelope<T> {
  success: boolean
  message: string
  data: T
  meta?: unknown
}

interface RawPagination {
  currentPage?: number
  numberOfPages?: number
  limit?: number
  total?: number
  nextPage?: number | null
}

function toPage(payload: { posts: Post[]; meta?: unknown }): PostsPage {
  const meta = payload.meta as { pagination?: RawPagination } | undefined
  const pagination = meta?.pagination
  return {
    posts: payload.posts ?? [],
    pagination: {
      currentPage: pagination?.currentPage ?? 1,
      numberOfPages: pagination?.numberOfPages ?? 1,
      limit: pagination?.limit ?? payload.posts?.length ?? 0,
      total: pagination?.total ?? payload.posts?.length ?? 0,
      nextPage: pagination?.nextPage ?? null,
    },
  }
}

export interface PageQuery {
  page?: number
  limit?: number
}

/** Every public post, newest first. */
export async function getPosts({ page = 1, limit = 10 }: PageQuery = {}): Promise<PostsPage> {
  const { data } = await api.get<Envelope<{ posts: Post[] }> & { meta?: unknown }>('/posts', {
    params: { page, limit },
  })
  return toPage({ posts: data.data.posts, meta: data.meta })
}

export type FeedMode = 'all' | 'following' | 'me'

/** Timeline endpoint: everyone, people you follow, or your own posts. */
export async function getFeed(
  { only = 'all', page = 1, limit = 10 }: PageQuery & { only?: FeedMode } = {},
): Promise<PostsPage> {
  const { data } = await api.get<Envelope<{ posts: Post[] }> & { meta?: unknown }>('/posts/feed', {
    params: { only, page, limit },
  })
  return toPage({ posts: data.data.posts, meta: data.meta })
}

/** Posts written by one user (used by the profile page). */
export async function getUserPosts(
  userId: string,
  { page = 1, limit = 10 }: PageQuery = {},
): Promise<PostsPage> {
  const { data } = await api.get<Envelope<{ posts: Post[] }> & { meta?: unknown }>('/posts', {
    params: { user: userId, page, limit },
  })
  return toPage({ posts: data.data.posts, meta: data.meta })
}

export async function getPost(postId: string): Promise<Post> {
  const { data } = await api.get<Envelope<{ post: Post }>>(`/posts/${postId}`)
  return data.data.post
}

export interface CreatePostInput {
  body: string
  image?: File | null
}

export async function createPost({ body, image }: CreatePostInput): Promise<Post> {
  if (image) {
    const form = new FormData()
    if (body.trim()) form.append('body', body.trim())
    form.append('privacy', 'public')
    form.append('image', image)
    const { data } = await api.post<Envelope<{ post: Post }>>('/posts', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data.data.post
  }

  const { data } = await api.post<Envelope<{ post: Post }>>('/posts', {
    body: body.trim(),
    privacy: 'public',
  })
  return data.data.post
}

export async function updatePost(postId: string, body: string): Promise<Post> {
  const { data } = await api.put<Envelope<{ post: Post }>>(`/posts/${postId}`, { body: body.trim() })
  return data.data.post
}

export async function deletePost(postId: string): Promise<void> {
  await api.delete(`/posts/${postId}`)
}

export async function togglePostLike(postId: string): Promise<LikeResult> {
  const { data } = await api.put<Envelope<{ liked: boolean; likesCount: number }>>(`/posts/${postId}/like`)
  return { liked: data.data.liked, likesCount: data.data.likesCount }
}
