import { api } from './client'
import type { AuthSession, Gender, User } from '../types'

interface Envelope<T> {
  success: boolean
  message: string
  data: T
}

export interface SignUpInput {
  name: string
  username?: string
  email: string
  password: string
  rePassword: string
  dateOfBirth: string
  gender: Gender
}

export interface SignInInput {
  login: string
  password: string
}

export async function signUp(input: SignUpInput): Promise<AuthSession> {
  const { data } = await api.post<Envelope<AuthSession>>('/users/signup', input)
  return data.data
}

export async function signIn(input: SignInInput): Promise<AuthSession> {
  // The API accepts an email or a username in the `email` / `login` field.
  const { data } = await api.post<Envelope<AuthSession>>('/users/signin', {
    email: input.login,
    password: input.password,
  })
  return data.data
}

export async function fetchProfile(): Promise<User> {
  const { data } = await api.get<Envelope<{ user: User }>>('/users/profile-data')
  return data.data.user
}

export interface ChangePasswordInput {
  password: string
  newPassword: string
}

/** Changing the password invalidates the old token; the API returns a fresh one. */
export async function changePassword(input: ChangePasswordInput): Promise<string> {
  const { data } = await api.patch<Envelope<{ token: string }>>('/users/change-password', input)
  return data.data.token
}
