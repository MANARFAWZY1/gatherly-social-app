import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { changePassword } from '../api/auth'
import { getErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { Spinner } from '../components/Spinner'
import { ArrowLeftIcon } from '../components/icons'
import { changePasswordSchema, passwordRuleText } from '../lib/validation'
import type { ChangePasswordFormValues } from '../lib/validation'
import { btnPrimary, card, errorText, inputClass, labelClass, pageTitle } from '../lib/ui'

export function ChangePasswordPage() {
  const { replaceToken } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { password: '', newPassword: '', confirmPassword: '' },
  })

  const onSubmit = async (values: ChangePasswordFormValues) => {
    setServerError(null)
    try {
      const token = await changePassword({ password: values.password, newPassword: values.newPassword })
      // The API invalidates the old token and hands back a fresh one.
      replaceToken(token)
      reset()
      notify('Password changed. You are still signed in.', 'success')
      navigate('/profile')
    } catch (cause) {
      setServerError(getErrorMessage(cause, 'Could not change the password.'))
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-5">
      <Link to="/profile" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-800">
        <ArrowLeftIcon />
        Back to profile
      </Link>

      <div>
        <h1 className={pageTitle}>Change password</h1>
        <p className="mt-1 text-sm text-slate-500">You stay signed in on this device after the change.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className={`${card} space-y-4 p-6`} noValidate>
        <div>
          <label className={labelClass} htmlFor="password">
            Current password
          </label>
          <input id="password" type="password" autoComplete="current-password" className={inputClass} {...register('password')} />
          {errors.password ? <p className={errorText}>{errors.password.message}</p> : null}
        </div>

        <div>
          <label className={labelClass} htmlFor="newPassword">
            New password
          </label>
          <input id="newPassword" type="password" autoComplete="new-password" className={inputClass} {...register('newPassword')} />
          {errors.newPassword ? <p className={errorText}>{errors.newPassword.message}</p> : <p className="mt-1.5 text-xs text-slate-400">{passwordRuleText}</p>}
        </div>

        <div>
          <label className={labelClass} htmlFor="confirmPassword">
            Confirm new password
          </label>
          <input id="confirmPassword" type="password" autoComplete="new-password" className={inputClass} {...register('confirmPassword')} />
          {errors.confirmPassword ? <p className={errorText}>{errors.confirmPassword.message}</p> : null}
        </div>

        {serverError ? (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">{serverError}</p>
        ) : null}

        <button type="submit" className={`${btnPrimary} w-full`} disabled={isSubmitting}>
          {isSubmitting ? <Spinner className="h-4 w-4" /> : null}
          Save new password
        </button>
      </form>
    </div>
  )
}
