import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { FeedMode } from '../api/posts'
import { getFeed, getPosts } from '../api/posts'
import { getErrorMessage } from '../api/client'
import type { Pagination, Post } from '../types'
import { useAuth } from '../context/AuthContext'
import { PostComposer } from '../components/PostComposer'
import { PostCard } from '../components/PostCard'
import { Pagination as Pager } from '../components/Pagination'
import { PageLoader } from '../components/Spinner'
import { EmptyState } from '../components/EmptyState'
import { SparkIcon } from '../components/icons'
import { btnPrimary, btnSecondary, card, errorText, pageTitle } from '../lib/ui'

const PAGE_SIZE = 10

const MODES: { id: FeedMode; label: string }[] = [
  { id: 'all', label: 'Everyone' },
  { id: 'following', label: 'Following' },
  { id: 'me', label: 'My posts' },
]

export function HomePage() {
  const { user, status } = useAuth()

  if (status === 'loading') {
    return <PageLoader label="Loading your feed" />
  }

  if (!user) {
    return <GuestHome />
  }

  return <FeedHome />
}

function GuestHome() {
  return (
    <div className="space-y-6">
      <section className={`${card} overflow-hidden`}>
        <div className="bg-gradient-to-br from-brand-600 to-brand-800 px-6 py-12 text-white sm:px-10">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide">
            <SparkIcon className="h-4 w-4" />
            Gatherly
          </span>
          <h1 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">A calmer place to share.</h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-brand-50">
            Post what you are working on, follow the conversation in the comments, and keep your community in one
            place. Sign in to see the feed.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/signup" className="inline-flex items-center justify-center rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-brand-700 hover:bg-brand-50">
              Create an account
            </Link>
            <Link to="/login" className="inline-flex items-center justify-center rounded-xl border border-white/40 px-5 py-2.5 text-sm font-bold text-white hover:bg-white/10">
              Log in
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        {[
          { title: 'Share posts', body: 'Write a post, add a photo, edit or delete it whenever you like.' },
          { title: 'Talk it through', body: 'Open any post to read all its comments, and reply with your own.' },
          { title: 'Keep your profile', body: 'Your posts, your details and your password live on one page.' },
        ].map((item) => (
          <div key={item.title} className={`${card} p-4`}>
            <h2 className="text-sm font-bold text-slate-900">{item.title}</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">{item.body}</p>
          </div>
        ))}
      </section>
    </div>
  )
}

function FeedHome() {
  const { user } = useAuth()
  const [mode, setMode] = useState<FeedMode>('all')
  const [page, setPage] = useState(1)
  const [posts, setPosts] = useState<Post[]>([])
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)

    const request = mode === 'all' ? getPosts({ page, limit: PAGE_SIZE }) : getFeed({ only: mode, page, limit: PAGE_SIZE })

    request
      .then((result) => {
        if (!active) return
        setPosts(result.posts)
        setPagination(result.pagination)
      })
      .catch((cause: unknown) => {
        if (active) setError(getErrorMessage(cause, 'Could not load the posts.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [mode, page, reloadToken])

  const switchMode = (nextMode: FeedMode) => {
    setMode(nextMode)
    setPage(1)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className={pageTitle}>Home</h1>
        <span className="text-xs font-medium text-slate-400">
          {pagination ? `${pagination.total.toLocaleString()} posts` : ''}
        </span>
      </div>

      <PostComposer
        onCreated={(post) => {
          setPosts((current) => [post, ...current])
          setPage(1)
        }}
      />

      <div className="flex gap-1 rounded-xl border border-slate-200 bg-white p-1">
        {MODES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => switchMode(item.id)}
            className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
              mode === item.id ? 'bg-brand-50 text-brand-700' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
            }`}
            aria-pressed={mode === item.id}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[0, 1, 2].map((index) => (
            <div key={index} className={`${card} animate-pulse p-5`}>
              <div className="flex gap-3">
                <div className="h-11 w-11 rounded-full bg-slate-100" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-32 rounded bg-slate-100" />
                  <div className="h-3 w-20 rounded bg-slate-100" />
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="h-3 w-full rounded bg-slate-100" />
                <div className="h-3 w-3/4 rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className={`${card} p-6 text-center`}>
          <p className={errorText}>{error}</p>
          <button type="button" className={`${btnSecondary} mt-3`} onClick={() => setReloadToken((value) => value + 1)}>
            Try again
          </button>
        </div>
      ) : posts.length === 0 ? (
        <EmptyState
          title={mode === 'me' ? 'You have not posted yet' : mode === 'following' ? 'Nothing from people you follow yet' : 'No posts yet'}
          description={
            mode === 'me'
              ? 'Write your first post above and it will show up here.'
              : 'Check back soon, or start the conversation yourself.'
          }
          icon={<SparkIcon className="h-7 w-7" />}
          action={
            <button type="button" className={btnPrimary} onClick={() => switchMode('all')}>
              Browse everyone
            </button>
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

      {pagination ? (
        <Pager
          page={page}
          numberOfPages={pagination.numberOfPages}
          onChange={(nextPage) => {
            setPage(nextPage)
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
          disabled={loading}
        />
      ) : null}

      {user ? (
        <p className="pt-2 text-center text-xs text-slate-400">
          Signed in as <span className="font-semibold text-slate-500">@{user.username}</span>
        </p>
      ) : null}
    </div>
  )
}
