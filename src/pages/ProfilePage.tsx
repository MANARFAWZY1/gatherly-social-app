import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Pagination, Post } from '../types'
import { getUserPosts } from '../api/posts'
import { getErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { PostCard } from '../components/PostCard'
import { Pagination as Pager } from '../components/Pagination'
import { EmptyState } from '../components/EmptyState'
import { Spinner } from '../components/Spinner'
import { LockIcon, SparkIcon } from '../components/icons'
import { Avatar } from '../components/Avatar'
import { btnPrimary, btnSecondary, card, errorText, pageTitle } from '../lib/ui'
import { formatCount, formatMonthYear, formatShortDate } from '../lib/format'

const PAGE_SIZE = 10

export function ProfilePage() {
  const { user, refreshUser } = useAuth()
  const [posts, setPosts] = useState<Post[]>([])
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void refreshUser().catch(() => undefined)
  }, [refreshUser])

  useEffect(() => {
    if (!user?._id) return
    let active = true
    setLoading(true)
    setError(null)

    getUserPosts(user._id, { page, limit: PAGE_SIZE })
      .then((result) => {
        if (!active) return
        setPosts(result.posts)
        setPagination(result.pagination)
      })
      .catch((cause: unknown) => {
        if (active) setError(getErrorMessage(cause, 'Could not load your posts.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [user?._id, page])

  if (!user) return null

  return (
    <div className="space-y-4">
      <h1 className={pageTitle}>Profile</h1>

      <section className={`${card} overflow-hidden`}>
        <div className="h-24 bg-gradient-to-r from-brand-500 to-brand-700" />
        <div className="px-5 pb-5">
          <div className="-mt-10 flex items-end justify-between gap-3">
            <Avatar name={user.name} src={user.photo} size="xl" className="ring-4 ring-white" />
            <div className="mb-1 flex gap-2">
              <Link to="/change-password" className={btnSecondary}>
                <LockIcon className="h-4 w-4" />
                Change password
              </Link>
            </div>
          </div>

          <h2 className="mt-3 text-xl font-bold text-slate-900">{user.name}</h2>
          <p className="text-sm text-slate-500">@{user.username}</p>

          <dl className="mt-4 grid grid-cols-3 gap-3 rounded-xl bg-slate-50 p-3 text-center">
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Posts</dt>
              <dd className="text-lg font-bold text-slate-900">{pagination ? formatCount(pagination.total) : '—'}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Followers</dt>
              <dd className="text-lg font-bold text-slate-900">{formatCount(user.followersCount ?? 0)}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Following</dt>
              <dd className="text-lg font-bold text-slate-900">{formatCount(user.followingCount ?? 0)}</dd>
            </div>
          </dl>

          <dl className="mt-4 space-y-2 text-sm">
            {user.email ? (
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2">
                <dt className="font-semibold text-slate-500">Email</dt>
                <dd className="truncate text-slate-800">{user.email}</dd>
              </div>
            ) : null}
            {user.dateOfBirth ? (
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2">
                <dt className="font-semibold text-slate-500">Date of birth</dt>
                <dd className="text-slate-800">{formatShortDate(user.dateOfBirth)}</dd>
              </div>
            ) : null}
            {user.gender ? (
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2">
                <dt className="font-semibold text-slate-500">Gender</dt>
                <dd className="capitalize text-slate-800">{user.gender}</dd>
              </div>
            ) : null}
            {user.createdAt ? (
              <div className="flex items-center justify-between gap-3">
                <dt className="font-semibold text-slate-500">Joined</dt>
                <dd className="text-slate-800">{formatMonthYear(user.createdAt)}</dd>
              </div>
            ) : null}
          </dl>
        </div>
      </section>

      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900">My posts</h2>
        <Link to="/" className="text-sm font-semibold text-brand-600 hover:underline">
          Write a new post
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500">
          <Spinner className="h-4 w-4" />
          Loading your posts…
        </div>
      ) : error ? (
        <div className={`${card} p-6 text-center`}>
          <p className={errorText}>{error}</p>
          <button type="button" className={`${btnSecondary} mt-3`} onClick={() => setPage(1)}>
            Try again
          </button>
        </div>
      ) : posts.length === 0 ? (
        <EmptyState
          title="No posts yet"
          description="Everything you post will be listed here."
          icon={<SparkIcon className="h-7 w-7" />}
          action={
            <Link to="/" className={btnPrimary}>
              Go to the feed
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              onUpdated={(updated) => setPosts((current) => current.map((item) => (item._id === updated._id ? updated : item)))}
              onDeleted={(postId) => {
                setPosts((current) => current.filter((item) => item._id !== postId))
                setPagination((current) => (current ? { ...current, total: Math.max(0, current.total - 1) } : current))
              }}
            />
          ))}
        </div>
      )}

      {pagination ? <Pager page={page} numberOfPages={pagination.numberOfPages} onChange={setPage} disabled={loading} /> : null}
    </div>
  )
}
