import { useEffect, useState } from 'react'
import type { Comment } from '../types'
import { deleteComment, toggleCommentLike, updateComment } from '../api/comments'
import { getErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { Avatar } from './Avatar'
import { ConfirmDialog } from './ConfirmDialog'
import { Spinner } from './Spinner'
import { EditIcon, HeartIcon, TrashIcon } from './icons'
import { btnGhost, btnPrimary, btnSecondary, errorText, inputClass } from '../lib/ui'
import { formatRelativeTime } from '../lib/format'
import { MAX_COMMENT_LENGTH } from '../lib/validation'

interface CommentItemProps {
  comment: Comment
  postId: string
  postOwnerId: string
  onUpdated: (comment: Comment) => void
  onDeleted: (commentId: string) => void
}

export function CommentItem({ comment, postId, postOwnerId, onUpdated, onDeleted }: CommentItemProps) {
  const { user } = useAuth()
  const { notify } = useToast()

  const [content, setContent] = useState(comment.content)
  const [draft, setDraft] = useState(comment.content)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [liked, setLiked] = useState(() => Boolean(user && comment.likes?.includes(user._id)))
  const [likesCount, setLikesCount] = useState(comment.likesCount ?? comment.likes?.length ?? 0)

  useEffect(() => {
    setContent(comment.content)
    setDraft(comment.content)
    setLiked(Boolean(user && comment.likes?.includes(user._id)))
    setLikesCount(comment.likesCount ?? comment.likes?.length ?? 0)
  }, [comment, user])

  const isAuthor = Boolean(user && comment.commentCreator?._id === user._id)
  const canDelete = Boolean(user && (isAuthor || user._id === postOwnerId))

  const handleSave = async () => {
    const trimmed = draft.trim()
    if (!trimmed) {
      setError('Write something before saving.')
      return
    }
    if (trimmed === content.trim()) {
      setEditing(false)
      return
    }
    setSaving(true)
    setError(null)
    try {
      const updated = await updateComment(postId, comment._id, trimmed)
      setContent(updated.content ?? trimmed)
      setEditing(false)
      onUpdated(updated)
      notify('Comment updated.', 'success')
    } catch (cause) {
      setError(getErrorMessage(cause, 'Could not update the comment.'))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await deleteComment(postId, comment._id)
      setConfirmOpen(false)
      onDeleted(comment._id)
      notify('Comment deleted.', 'success')
    } catch (cause) {
      setConfirmOpen(false)
      notify(getErrorMessage(cause, 'Could not delete the comment.'), 'error')
    } finally {
      setDeleting(false)
    }
  }

  const handleLike = async () => {
    if (!user) return
    try {
      const result = await toggleCommentLike(postId, comment._id)
      setLiked(result.liked)
      setLikesCount(result.likesCount)
    } catch (cause) {
      notify(getErrorMessage(cause, 'Could not update the like.'), 'error')
    }
  }

  return (
    <li className="flex gap-3 py-3">
      <Avatar name={comment.commentCreator?.name} src={comment.commentCreator?.photo} size="sm" />
      <div className="min-w-0 flex-1">
        <div className="rounded-2xl bg-slate-50 px-3.5 py-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <p className="truncate text-sm font-bold text-slate-900">{comment.commentCreator?.name ?? 'Unknown user'}</p>
            <span className="shrink-0 text-[11px] text-slate-400">{formatRelativeTime(comment.createdAt)}</span>
          </div>

          {editing ? (
            <div className="mt-2">
              <textarea
                className={`${inputClass} min-h-16 bg-white`}
                value={draft}
                maxLength={MAX_COMMENT_LENGTH}
                onChange={(event) => setDraft(event.target.value)}
                aria-label="Edit comment"
              />
              {error ? <p className={errorText}>{error}</p> : null}
              <div className="mt-2 flex justify-end gap-2">
                <button
                  type="button"
                  className={`${btnSecondary} px-3 py-1.5`}
                  onClick={() => {
                    setDraft(content)
                    setError(null)
                    setEditing(false)
                  }}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button type="button" className={`${btnPrimary} px-3 py-1.5`} onClick={handleSave} disabled={saving}>
                  {saving ? <Spinner className="h-4 w-4" /> : null}
                  Save
                </button>
              </div>
            </div>
          ) : (
            <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">{content}</p>
          )}
        </div>

        {!editing ? (
          <div className="mt-1 flex items-center gap-1 pl-1">
            <button
              type="button"
              onClick={handleLike}
              disabled={!user}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold transition-colors ${
                liked ? 'text-rose-600 hover:bg-rose-50' : 'text-slate-500 hover:bg-slate-100'
              }`}
              aria-pressed={liked}
              aria-label={liked ? 'Unlike this comment' : 'Like this comment'}
            >
              <HeartIcon className="h-4 w-4" filled={liked} />
              {likesCount > 0 ? likesCount : 'Like'}
            </button>

            {isAuthor ? (
              <button
                type="button"
                onClick={() => {
                  setDraft(content)
                  setError(null)
                  setEditing(true)
                }}
                className={`${btnGhost} gap-1.5 px-2 py-1 text-xs`}
              >
                <EditIcon className="h-3.5 w-3.5" />
                Edit
              </button>
            ) : null}

            {canDelete ? (
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className={`${btnGhost} gap-1.5 px-2 py-1 text-xs hover:bg-rose-50 hover:text-rose-600`}
              >
                <TrashIcon className="h-3.5 w-3.5" />
                Delete
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this comment?"
        description="This cannot be undone."
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </li>
  )
}
