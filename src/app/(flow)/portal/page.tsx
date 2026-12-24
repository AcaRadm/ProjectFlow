import { getPayload } from 'payload'
import config from '@payload-config'
import { headers } from 'next/headers'
import Board, { Login } from './board'
export default async function Page() {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) return <Login />
  const opts = { overrideAccess: false, user, pagination: false, sort: 'deadline' } as const
  const { docs } = await payload.find({ ...opts, collection: 'projects', depth: 1 })
  const files = await payload.find({ ...opts, collection: 'documents', sort: 'title', depth: 0 })
  return (
    <Board
      mode={user.collection}
      name={user.collection === 'clients' ? user.company : user.name || user.email}
      rows={docs.map((p) => ({
        ...p,
        client: typeof p.client === 'number' ? 'Client ' + p.client : p.client.company,
        files: files.docs
          .filter((f) => f.project === p.id)
          .map((f) => ({ title: f.title, url: f.url || '' })),
      }))}
    />
  )
}
