import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { getErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { Spinner } from '../components/Spinner'
import { passwordRuleText, signUpSchema } from '../lib/validation'
import type { SignUpFormValues } from '../lib/validation'
import { btnPrimary, card, errorText, inputClass, labelClass, pageTitle } from '../lib/ui'

export function SignUpPage() {
  const { user, signUp } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: '',
      username: '',
      email: '',
      dateOfBirth: '',
      password: '',
      rePassword: '',
    },
  })

  if (user) {
    return <Navigate to="/" replace />
  }

  const onSubmit = async (values: SignUpFormValues) => {
    setServerError(null)
    try {
      await signUp({
        name: values.name.trim(),
        username: values.username.trim() || undefined,
        email: values.email.trim(),
        password: values.password,
        rePassword: values.rePassword,
        dateOfBirth: values.dateOfBirth,
        gender: values.gender,
      })
      notify('Account created. Welcome to Gatherly.', 'success')
      navigate('/', { replace: true })
    } catch (cause) {
      setServerError(getErrorMessage(cause, 'Could not create the account.'))
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-5">
      <div className="text-center">
        <h1 className={pageTitle}>Create your account</h1>
        <p className="mt-1 text-sm text-slate-500">It takes a minute, then you can post and comment.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className={`${card} space-y-4 p-6`} noValidate>
        <div>
          <label className={labelClass} htmlFor="name">
            Full name
          </label>
          <input id="name" type="text" autoComplete="name" className={inputClass} placeholder="Manar Fawzy" {...register('name')} />
          {errors.name ? <p className={errorText}>{errors.name.message}</p> : null}
        </div>

        <div>
          <label className={labelClass} htmlFor="username">
            Username <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <input id="username" type="text" autoComplete="username" className={inputClass} placeholder="manar" {...register('username')} />
          {errors.username ? <p className={errorText}>{errors.username.message}</p> : null}
        </div>

        <div>
          <label className={labelClass} htmlFor="email">
            Email
          </label>
          <input id="email" type="email" autoComplete="email" className={inputClass} placeholder="you@example.com" {...register('email')} />
          {errors.email ? <p className={errorText}>{errors.email.message}</p> : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass} htmlFor="dateOfBirth">
              Date of birth
            </label>
            <input id="dateOfBirth" type="date" className={inputClass} {...register('dateOfBirth')} />
            {errors.dateOfBirth ? <p className={errorText}>{errors.dateOfBirth.message}</p> : null}
          </div>

          <div>
            <label className={labelClass} htmlFor="gender">
              Gender
            </label>
            <select id="gender" className={inputClass} defaultValue="" {...register('gender')}>
              <option value="" disabled>
                Select gender
              </option>
              <option value="female">Female</option>
              <option value="male">Male</option>
            </select>
            {errors.gender ? <p className={errorText}>{errors.gender.message}</p> : null}
          </div>
        </div>

        <div>
          <label className={labelClass} htmlFor="password">
            Password
          </label>
          <input id="password" type="password" autoComplete="new-password" className={inputClass} placeholder="At least 8 characters" {...register('password')} />
          {errors.password ? <p className={errorText}>{errors.password.message}</p> : <p className="mt-1.5 text-xs text-slate-400">{passwordRuleText}</p>}
        </div>

        <div>
          <label className={labelClass} htmlFor="rePassword">
            Confirm password
          </label>
          <input id="rePassword" type="password" autoComplete="new-password" className={inputClass} placeholder="Repeat your password" {...register('rePassword')} />
          {errors.rePassword ? <p className={errorText}>{errors.rePassword.message}</p> : null}
        </div>

        {serverError ? (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">{serverError}</p>
        ) : null}

        <button type="submit" className={`${btnPrimary} w-full`} disabled={isSubmitting}>
          {isSubmitting ? <Spinner className="h-4 w-4" /> : null}
          Create account
        </button>

        <p className="text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:underline">
            Log in
          </Link>
        </p>
      </form>
    </div>
  )
}
