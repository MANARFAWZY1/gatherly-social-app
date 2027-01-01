import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import type { Post } from '../types'
import { getPost } from '../api/posts'
import { getErrorMessage } from '../api/client'
import { PostCard } from '../components/PostCard'
import { CommentSection } from '../components/CommentSection'
import { PageLoader } from '../components/Spinner'
import { ArrowLeftIcon } from '../components/icons'
import { btnSecondary, card, errorText } from '../lib/ui'

export function PostDetailsPage() {
  const { postId } = useParams<{ postId: string }>()
  const navigate = useNavigate()
  const [post, setPost] = useState<Post | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!postId) return
    let active = true
    setLoading(true)
    setError(null)

    getPost(postId)
      .then((result) => {
        if (active) setPost(result)
      })
      .catch((cause: unknown) => {
        if (active) setError(getErrorMessage(cause, 'Could not load this post.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [postId])

  const handleCountChange = useCallback((count: number) => {
    setPost((current) => (current ? { ...current, commentsCount: count } : current))
  }, [])

  if (loading) {
    return <PageLoader label="Loading the post" />
  }

  if (error || !post) {
    return (
      <div className={`${card} p-6 text-center`}>
        <p className={errorText}>{error ?? 'This post could not be found.'}</p>
        <Link to="/" className={`${btnSecondary} mt-4`}>
          Back to the feed
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <button type="button" onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-800">
        <ArrowLeftIcon />
        Back
      </button>

      <PostCard
        post={post}
        showCommentLink={false}
        onUpdated={(updated) => setPost((current) => (current ? { ...current, ...updated } : updated))}
        onDeleted={() => navigate('/', { replace: true })}
      />

      <CommentSection postId={post._id} postOwnerId={post.user?._id ?? ''} onCountChange={handleCountChange} />
    </div>
  )
}
