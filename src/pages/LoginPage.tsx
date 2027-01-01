import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { getErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { Spinner } from '../components/Spinner'
import { signInSchema } from '../lib/validation'
import type { SignInFormValues } from '../lib/validation'
import { btnPrimary, card, errorText, inputClass, labelClass, pageTitle } from '../lib/ui'

interface LocationState {
  from?: string
}

export function LoginPage() {
  const { user, signIn } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { login: '', password: '' },
  })

  if (user) {
    return <Navigate to="/" replace />
  }

  const onSubmit = async (values: SignInFormValues) => {
    setServerError(null)
    try {
      await signIn(values)
      notify('Welcome back.', 'success')
      const state = location.state as LocationState | null
      navigate(state?.from ?? '/', { replace: true })
    } catch (cause) {
      setServerError(getErrorMessage(cause, 'Could not sign in.'))
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-5">
      <div className="text-center">
        <h1 className={pageTitle}>Welcome back</h1>
        <p className="mt-1 text-sm text-slate-500">Sign in to see the feed and your posts.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className={`${card} space-y-4 p-6`} noValidate>
        <div>
          <label className={labelClass} htmlFor="login">
            Email or username
          </label>
          <input id="login" type="text" autoComplete="username" className={inputClass} placeholder="you@example.com" {...register('login')} />
          {errors.login ? <p className={errorText}>{errors.login.message}</p> : null}
        </div>

        <div>
          <label className={labelClass} htmlFor="password">
            Password
          </label>
          <input id="password" type="password" autoComplete="current-password" className={inputClass} placeholder="Your password" {...register('password')} />
          {errors.password ? <p className={errorText}>{errors.password.message}</p> : null}
        </div>

        {serverError ? (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">{serverError}</p>
        ) : null}

        <button type="submit" className={`${btnPrimary} w-full`} disabled={isSubmitting}>
          {isSubmitting ? <Spinner className="h-4 w-4" /> : null}
          Log in
        </button>

        <p className="text-center text-sm text-slate-500">
          New here?{' '}
          <Link to="/signup" className="font-semibold text-brand-600 hover:underline">
            Create an account
          </Link>
        </p>
      </form>
    </div>
  )
}
