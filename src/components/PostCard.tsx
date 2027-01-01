import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Post } from '../types'
import { deletePost, togglePostLike, updatePost } from '../api/posts'
import { getErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { Avatar } from './Avatar'
import { ConfirmDialog } from './ConfirmDialog'
import { Spinner } from './Spinner'
import { CommentIcon, EditIcon, HeartIcon, TrashIcon } from './icons'
import { btnGhost, btnPrimary, btnSecondary, card, errorText, inputClass } from '../lib/ui'
import { formatCount, formatRelativeTime } from '../lib/format'
import { MAX_POST_LENGTH } from '../lib/validation'

interface PostCardProps {
  post: Post
  onUpdated?: (post: Post) => void
  onDeleted?: (postId: string) => void
  /** Show the "open post" comment link (hidden on the details page). */
  showCommentLink?: boolean
}

export function PostCard({ post, onUpdated, onDeleted, showCommentLink = true }: PostCardProps) {
  const { user } = useAuth()
  const { notify } = useToast()

  const [body, setBody] = useState(post.body ?? '')
  const [draft, setDraft] = useState(post.body ?? '')
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [liked, setLiked] = useState(() => Boolean(user && post.likes?.includes(user._id)))
  const [likesCount, setLikesCount] = useState(post.likesCount ?? post.likes?.length ?? 0)
  const [liking, setLiking] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setBody(post.body ?? '')
    setDraft(post.body ?? '')
    setLiked(Boolean(user && post.likes?.includes(user._id)))
    setLikesCount(post.likesCount ?? post.likes?.length ?? 0)
  }, [post, user])

  const isOwner = Boolean(user && post.user?._id === user._id)

  const handleLike = async () => {
    if (!user || liking) return
    setLiking(true)
    try {
      const result = await togglePostLike(post._id)
      setLiked(result.liked)
      setLikesCount(result.likesCount)
    } catch (cause) {
      notify(getErrorMessage(cause, 'Could not update the like.'), 'error')
    } finally {
      setLiking(false)
    }
  }

  const startEditing = () => {
    setDraft(body)
    setError(null)
    setEditing(true)
  }

  const cancelEditing = () => {
    setDraft(body)
    setError(null)
    setEditing(false)
  }

  const handleSave = async () => {
    const trimmed = draft.trim()
    if (!trimmed) {
      setError('Write something before saving.')
      return
    }
    if (trimmed === body.trim()) {
      setEditing(false)
      return
    }
    setSaving(true)
    setError(null)
    try {
      const updated = await updatePost(post._id, trimmed)
      setBody(updated.body ?? trimmed)
      setEditing(false)
      onUpdated?.({ ...post, ...updated })
      notify('Post updated.', 'success')
    } catch (cause) {
      setError(getErrorMessage(cause, 'Could not update the post.'))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await deletePost(post._id)
      setConfirmOpen(false)
      notify('Post deleted.', 'success')
      onDeleted?.(post._id)
    } catch (cause) {
      setError(getErrorMessage(cause, 'Could not delete the post.'))
      setConfirmOpen(false)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <article className={`${card} overflow-hidden`}>
      <div className="flex items-start gap-3 p-4 sm:p-5">
        <Avatar name={post.user?.name} src={post.user?.photo} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900">{post.user?.name ?? 'Unknown user'}</p>
              <p className="truncate text-xs text-slate-500">
                @{post.user?.username ?? 'unknown'} · {formatRelativeTime(post.createdAt)}
              </p>
            </div>
            {isOwner && !editing ? (
              <div className="flex shrink-0 items-center gap-1">
                <button type="button" className={`${btnGhost} px-2 py-1.5`} onClick={startEditing} title="Edit post">
                  <EditIcon />
                  <span className="sr-only sm:not-sr-only">Edit</span>
                </button>
                <button
                  type="button"
                  className={`${btnGhost} px-2 py-1.5 hover:bg-rose-50 hover:text-rose-600`}
                  onClick={() => setConfirmOpen(true)}
                  title="Delete post"
                >
                  <TrashIcon />
                  <span className="sr-only sm:not-sr-only">Delete</span>
                </button>
              </div>
            ) : null}
          </div>

          {editing ? (
            <div className="mt-3">
              <textarea
                className={`${inputClass} min-h-24 resize-y`}
                value={draft}
                maxLength={MAX_POST_LENGTH}
                onChange={(event) => setDraft(event.target.value)}
                aria-label="Edit post text"
              />
              <div className="mt-2 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-400">
                  {draft.length}/{MAX_POST_LENGTH}
                </span>
                <div className="flex gap-2">
                  <button type="button" className={btnSecondary} onClick={cancelEditing} disabled={saving}>
                    Cancel
                  </button>
                  <button type="button" className={btnPrimary} onClick={handleSave} disabled={saving}>
                    {saving ? <Spinner className="h-4 w-4" /> : null}
                    Save
                  </button>
                </div>
              </div>
              {error ? <p className={errorText}>{error}</p> : null}
            </div>
          ) : (
            body.trim() ? (
              <p className="mt-2 whitespace-pre-wrap break-words text-[15px] leading-relaxed text-slate-700">{body}</p>
            ) : null
          )}

          {post.image && !editing ? (
            <img
              src={post.image}
              alt={body ? `Image attached to a post by ${post.user?.name}` : `Post image by ${post.user?.name}`}
              className="mt-3 max-h-[26rem] w-full rounded-xl border border-slate-200 object-cover"
              loading="lazy"
            />
          ) : null}

          {!editing && error ? <p className={errorText}>{error}</p> : null}
        </div>
      </div>

      <div className="flex items-center gap-1 border-t border-slate-100 px-2 py-1.5 sm:px-3">
        <button
          type="button"
          onClick={handleLike}
          disabled={!user || liking}
          className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
            liked ? 'text-rose-600 hover:bg-rose-50' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'
          }`}
          aria-pressed={liked}
          aria-label={liked ? 'Unlike this post' : 'Like this post'}
        >
          <HeartIcon filled={liked} />
          {likesCount > 0 ? formatCount(likesCount) : 'Like'}
        </button>

        {showCommentLink ? (
          <Link
            to={`/posts/${post._id}`}
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <CommentIcon />
            {post.commentsCount > 0 ? formatCount(post.commentsCount) : 'Comment'}
          </Link>
        ) : (
          <span className="inline-flex items-center gap-2 px-3 py-2 text-sm font-semibold text-slate-500">
            <CommentIcon />
            {post.commentsCount > 0 ? formatCount(post.commentsCount) : 'No comments yet'}
          </span>
        )}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this post?"
        description="The post and its comments will be removed. This cannot be undone."
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </article>
  )
}
