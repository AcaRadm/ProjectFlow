import type { AccessArgs } from 'payload'

import type { User, Client } from '@/payload-types'

type isAuthenticated = (args: AccessArgs<User | Client>) => boolean

export const authenticated: isAuthenticated = ({ req: { user } }) => {
  return user?.collection === 'users'
}
