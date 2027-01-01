import { useEffect, useRef, useState } from 'react'
import type { Post } from '../types'
import { createPost } from '../api/posts'
import { getErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { Avatar } from './Avatar'
import { Spinner } from './Spinner'
import { CloseIcon, ImageIcon } from './icons'
import { btnGhost, btnPrimary, card, errorText, inputClass } from '../lib/ui'
import { MAX_POST_LENGTH } from '../lib/validation'

interface PostComposerProps {
  onCreated: (post: Post) => void
}

export function PostComposer({ onCreated }: PostComposerProps) {
  const { user } = useAuth()
  const { notify } = useToast()
  const [body, setBody] = useState('')
  const [image, setImage] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!image) {
      setPreview(null)
      return
    }
    const url = URL.createObjectURL(image)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [image])

  const handlePickImage = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null
    if (file && !file.type.startsWith('image/')) {
      setError('Choose an image file.')
      return
    }
    setError(null)
    setImage(file)
  }

  const removeImage = () => {
    setImage(null)
    if (fileInput.current) fileInput.current.value = ''
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    const trimmed = body.trim()
    if (!trimmed && !image) {
      setError('Write something or add an image first.')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      const post = await createPost({ body: trimmed, image })
      setBody('')
      removeImage()
      onCreated(post)
      notify('Post published.', 'success')
    } catch (cause) {
      setError(getErrorMessage(cause, 'Could not publish the post.'))
    } finally {
      setSubmitting(false)
    }
  }

  if (!user) return null

  return (
    <form onSubmit={handleSubmit} className={`${card} p-4 sm:p-5`}>
      <div className="flex gap-3">
        <Avatar name={user.name} src={user.photo} />
        <div className="min-w-0 flex-1">
          <textarea
            className={`${inputClass} min-h-20 resize-y border-slate-100 bg-slate-50 focus:bg-white`}
            placeholder={`What's on your mind, ${user.name.split(' ')[0]}?`}
            value={body}
            maxLength={MAX_POST_LENGTH}
            onChange={(event) => setBody(event.target.value)}
            aria-label="Write a post"
          />

          {preview ? (
            <div className="relative mt-3">
              <img src={preview} alt="Selected attachment preview" className="max-h-64 w-full rounded-xl border border-slate-200 object-cover" />
              <button
                type="button"
                onClick={removeImage}
                className="absolute right-2 top-2 rounded-full bg-slate-900/70 p-1.5 text-white hover:bg-slate-900"
                aria-label="Remove image"
              >
                <CloseIcon />
              </button>
            </div>
          ) : null}

          {error ? <p className={errorText}>{error}</p> : null}

          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-1">
              <input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={handlePickImage} id="post-image" />
              <label
                htmlFor="post-image"
                className={`${btnGhost} cursor-pointer text-brand-600 hover:bg-brand-50 hover:text-brand-700`}
                title="Add a photo"
              >
                <ImageIcon />
                <span className="hidden sm:inline">Photo</span>
              </label>
              <span className="ml-1 text-xs text-slate-400">
                {body.length}/{MAX_POST_LENGTH}
              </span>
            </div>
            <button type="submit" className={btnPrimary} disabled={submitting || (!body.trim() && !image)}>
              {submitting ? <Spinner className="h-4 w-4" /> : null}
              Post
            </button>
          </div>
        </div>
      </div>
    </form>
  )
}
