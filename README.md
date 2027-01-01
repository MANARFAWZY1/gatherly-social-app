# Gatherly

A complete social-media app for the Route Academy "Social Media - React" assignment, built on the
**Route Posts API** (`https://route-posts.routemisr.com`).

Vite + React 19 + TypeScript + Tailwind CSS v4, with `react-router-dom`, `axios`,
`react-hook-form` and `zod`.

## What it does

Every item on the assignment brief is implemented and works against the live API:

| Assignment item | Where |
| --- | --- |
| Sign-up page | `/signup` |
| Login page | `/login` |
| Home page with all posts | `/` (feed with Everyone / Following / My posts) |
| Post details with all comments | `/posts/:postId` |
| Profile page | `/profile` |
| Create, update, delete a post | composer on `/`, Edit/Delete on each post card |
| Create, update, delete a comment | comment form + Edit/Delete on each comment |
| Change user password | `/change-password` |

Extras that the same API makes cheap: like/unlike a post and a comment, optional photo on a new
post, pagination on the feed and on the profile, a signed-out landing page, and toast feedback for
every write.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
```

Production build:

```bash
npm run build      # type-checks, then builds to dist/
npm run preview    # serves the production build on http://localhost:4173
```

Node 20+ is enough. The API base URL comes from `VITE_API_BASE_URL` and defaults to
`https://route-posts.routemisr.com`; copy `.env.example` to `.env` to point somewhere else.

## How it talks to the API

- `src/api/client.ts` - one axios instance. It reads the bearer token from `localStorage`
  (`gatherly.token`) on every request, and fires a `gatherly:unauthorized` event when the API
  rejects the token, which signs the user out.
- `src/api/auth.ts` - `POST /users/signup`, `POST /users/signin`, `GET /users/profile-data`,
  `PATCH /users/change-password`.
- `src/api/posts.ts` - `GET /posts`, `GET /posts/feed?only=all|following|me`, `GET /posts/:id`,
  `POST /posts` (JSON or multipart when a photo is attached), `PUT /posts/:id`, `DELETE /posts/:id`,
  `PUT /posts/:id/like`.
- `src/api/comments.ts` - `GET /posts/:postId/comments`, `POST`, `PUT`, `DELETE` on a comment, and
  `PUT /posts/:postId/comments/:commentId/like`.

Notes about the API that shaped the code:

- **Every post and comment route needs a token**, including `GET /posts`. That is why the home page
  shows a welcome screen to a signed-out visitor and only the feed once you are signed in.
- The write endpoints echo the post back with `user` as a bare id, while the read endpoints embed
  the author object. `src/api/posts.ts` re-reads the post after a create/update so the UI always has
  the same shape.
- `PATCH /users/change-password` invalidates the old token and returns a new one; the app stores it,
  so the user stays signed in after changing the password.
- The password rule is the API's own: 8+ characters with an uppercase letter, a lowercase letter, a
  number and a symbol from `# ? ! @ $ % ^ & * -`. The same rule is enforced client-side with zod.
- `POST /users/signup` accepts an optional username and generates one when it is left empty.

## Layout

```
src/
  api/        axios instance, auth, posts, comments
  components/ Layout, Navbar, PostCard, PostComposer, CommentSection, CommentItem,
              ConfirmDialog, Pagination, Avatar, Spinner, EmptyState, ProtectedRoute, icons
  context/    AuthContext (session + profile), ToastContext
  lib/        zod schemas, formatting helpers, shared Tailwind class strings
  pages/      HomePage, PostDetailsPage, LoginPage, SignUpPage, ProfilePage,
              ChangePasswordPage, NotFoundPage
  types/      API types
```

## Not built (out of scope for the brief)

The API also exposes replies to comments, bookmarks, shares, follow suggestions and notifications.
The assignment does not ask for them, so they are not wired up. Comments on a post are read in full
(paginated 20 at a time, up to 10 pages) rather than page-by-page clicking.

## Verified

- Clean `npm install`, `tsc --noEmit` and `npm run build` all pass.
- A browser run against the live API went through the whole journey: create an account, post,
  comment, edit the post, edit the comment, delete the comment, open the profile, change the
  password, sign out, sign back in with the new password, delete the post, and the API then reported
  zero posts for that account.
