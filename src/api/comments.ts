import { api } from './client'
import type { Comment, CommentsPage, LikeResult } from '../types'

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

export async function getComments(
  postId: string,
  { page = 1, limit = 20 }: { page?: number; limit?: number } = {},
): Promise<CommentsPage> {
  const { data } = await api.get<Envelope<{ comments: Comment[] }> & { meta?: unknown }>(
    `/posts/${postId}/comments`,
    { params: { page, limit } },
  )
  const meta = data.meta as { pagination?: RawPagination } | undefined
  const pagination = meta?.pagination
  const comments = data.data.comments ?? []
  return {
    comments,
    pagination: {
      currentPage: pagination?.currentPage ?? 1,
      numberOfPages: pagination?.numberOfPages ?? 1,
      limit: pagination?.limit ?? limit,
      total: pagination?.total ?? comments.length,
      nextPage: pagination?.nextPage ?? null,
    },
  }
}

export async function createComment(postId: string, content: string): Promise<Comment> {
  const { data } = await api.post<Envelope<{ comment: Comment }>>(`/posts/${postId}/comments`, {
    content: content.trim(),
  })
  return data.data.comment
}

export async function updateComment(
  postId: string,
  commentId: string,
  content: string,
): Promise<Comment> {
  const { data } = await api.put<Envelope<{ comment: Comment }>>(
    `/posts/${postId}/comments/${commentId}`,
    { content: content.trim() },
  )
  return data.data.comment
}

export async function deleteComment(postId: string, commentId: string): Promise<void> {
  await api.delete(`/posts/${postId}/comments/${commentId}`)
}

export async function toggleCommentLike(postId: string, commentId: string): Promise<LikeResult> {
  const { data } = await api.put<Envelope<{ liked: boolean; likesCount: number }>>(
    `/posts/${postId}/comments/${commentId}/like`,
  )
  return { liked: data.data.liked, likesCount: data.data.likesCount }
}
