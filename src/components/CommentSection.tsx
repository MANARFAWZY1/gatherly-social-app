import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Comment } from '../types'
import { createComment, getComments } from '../api/comments'
import { getErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { Avatar } from './Avatar'
import { CommentItem } from './CommentItem'
import { EmptyState } from './EmptyState'
import { Spinner } from './Spinner'
import { CommentIcon } from './icons'
import { btnPrimary, card, errorText, inputClass } from '../lib/ui'
import { MAX_COMMENT_LENGTH } from '../lib/validation'

interface CommentSectionProps {
  postId: string
  postOwnerId: string
  onCountChange: (count: number) => void
}

const PAGE_SIZE = 20
const MAX_PAGES = 10

export function CommentSection({ postId, postOwnerId, onCountChange }: CommentSectionProps) {
  const { user } = useAuth()
  const { notify } = useToast()

  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const [posting, setPosting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  // The assignment asks for all comments on a post, so page through the endpoint.
  const loadAll = useCallback(async () => {
    setLoading(true)
    setLoadError(null)
    try {
      const collected: Comment[] = []
      let page = 1
      let numberOfPages = 1
      do {
        const result = await getComments(postId, { page, limit: PAGE_SIZE })
        collected.push(...result.comments)
        numberOfPages = result.pagination.numberOfPages || 1
        page += 1
      } while (page <= numberOfPages && page <= MAX_PAGES)
      setComments(collected)
      onCountChange(collected.length)
    } catch (cause) {
      setLoadError(getErrorMessage(cause, 'Could not load the comments.'))
    } finally {
      setLoading(false)
    }
  }, [postId, onCountChange])

  useEffect(() => {
    void loadAll()
  }, [loadAll])

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    const trimmed = draft.trim()
    if (!trimmed) {
      setFormError('Write a comment first.')
      return
    }
    setPosting(true)
    setFormError(null)
    try {
      const created = await createComment(postId, trimmed)
      setComments((current) => {
        const next = [...current, created]
        onCountChange(next.length)
        return next
      })
      setDraft('')
      notify('Comment added.', 'success')
    } catch (cause) {
      setFormError(getErrorMessage(cause, 'Could not add the comment.'))
    } finally {
      setPosting(false)
    }
  }

  return (
    <section className={`${card} p-4 sm:p-5`} aria-label="Comments">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900">Comments</h2>
        <span className="text-sm font-medium text-slate-500">{comments.length}</span>
      </div>

      {user ? (
        <form onSubmit={handleSubmit} className="mt-4 flex gap-3">
          <Avatar name={user.name} src={user.photo} size="sm" />
          <div className="min-w-0 flex-1">
            <textarea
              className={`${inputClass} min-h-14 resize-y`}
              placeholder="Write a comment…"
              value={draft}
              maxLength={MAX_COMMENT_LENGTH}
              onChange={(event) => setDraft(event.target.value)}
              aria-label="Write a comment"
            />
            {formError ? <p className={errorText}>{formError}</p> : null}
            <div className="mt-2 flex justify-end">
              <button type="submit" className={btnPrimary} disabled={posting || !draft.trim()}>
                {posting ? <Spinner className="h-4 w-4" /> : null}
                Comment
              </button>
            </div>
          </div>
        </form>
      ) : (
        <p className="mt-3 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
          <Link to="/login" className="font-semibold text-brand-600 hover:underline">
            Log in
          </Link>{' '}
          to join the conversation.
        </p>
      )}

      <div className="mt-4 border-t border-slate-100 pt-2">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-8 text-sm text-slate-500">
            <Spinner className="h-4 w-4" />
            Loading comments…
          </div>
        ) : loadError ? (
          <div className="py-4">
            <p className={errorText}>{loadError}</p>
            <button type="button" className="mt-2 text-sm font-semibold text-brand-600 hover:underline" onClick={() => void loadAll()}>
              Try again
            </button>
          </div>
        ) : comments.length === 0 ? (
          <EmptyState title="No comments yet" description="Be the first to comment on this post." icon={<CommentIcon className="h-7 w-7" />} />
        ) : (
          <ul className="divide-y divide-slate-100">
            {comments.map((comment) => (
              <CommentItem
                key={comment._id}
                comment={comment}
                postId={postId}
                postOwnerId={postOwnerId}
                onUpdated={(updated) =>
                  setComments((current) => current.map((item) => (item._id === updated._id ? { ...item, ...updated } : item)))
                }
                onDeleted={(commentId) => {
                  setComments((current) => {
                    const next = current.filter((item) => item._id !== commentId)
                    onCountChange(next.length)
                    return next
                  })
                }}
              />
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
