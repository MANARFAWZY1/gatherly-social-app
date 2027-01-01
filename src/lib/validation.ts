import { z } from 'zod'

/** The password rule enforced by the Route Posts API. */
export const PASSWORD_REGEX = /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/

export const passwordRuleText =
  'At least 8 characters, with an uppercase letter, a lowercase letter, a number and a symbol (# ? ! @ $ % ^ & * -).'

export const signUpSchema = z
  .object({
    name: z.string().trim().min(2, 'Please enter your full name.').max(50, 'Name is too long.'),
    username: z
      .string()
      .trim()
      .max(30, 'Username is too long.')
      .refine((value) => value === '' || /^[a-zA-Z0-9._]+$/.test(value), {
        message: 'Use letters, numbers, dots or underscores only.',
      }),
    email: z.string().trim().min(1, 'Email is required.').email('Enter a valid email address.'),
    dateOfBirth: z
      .string()
      .min(1, 'Date of birth is required.')
      .refine((value) => !Number.isNaN(new Date(value).getTime()), 'Enter a valid date.')
      .refine((value) => new Date(value).getTime() <= Date.now(), 'Date of birth cannot be in the future.'),
    gender: z.enum(['male', 'female'], { message: 'Please select a gender.' }),
    password: z
      .string()
      .min(1, 'Password is required.')
      .regex(PASSWORD_REGEX, `Password is too weak. ${passwordRuleText}`),
    rePassword: z.string().min(1, 'Please confirm your password.'),
  })
  .refine((values) => values.password === values.rePassword, {
    path: ['rePassword'],
    message: 'Passwords do not match.',
  })

export type SignUpFormValues = z.infer<typeof signUpSchema>

export const signInSchema = z.object({
  login: z.string().trim().min(1, 'Enter your email or username.'),
  password: z.string().min(1, 'Enter your password.'),
})

export type SignInFormValues = z.infer<typeof signInSchema>

export const changePasswordSchema = z
  .object({
    password: z.string().min(1, 'Enter your current password.'),
    newPassword: z
      .string()
      .min(1, 'Enter a new password.')
      .regex(PASSWORD_REGEX, `New password is too weak. ${passwordRuleText}`),
    confirmPassword: z.string().min(1, 'Confirm the new password.'),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
  })
  .refine((values) => values.newPassword !== values.password, {
    path: ['newPassword'],
    message: 'Choose a password different from your current one.',
  })

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>

export const MAX_POST_LENGTH = 2000
export const MAX_COMMENT_LENGTH = 1000
