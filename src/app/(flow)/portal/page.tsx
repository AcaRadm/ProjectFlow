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
  const comments = await payload.find({
    ...opts,
    collection: 'comments',
    sort: 'createdAt',
    depth: 0,
  })
  return (
    <Board
      mode={user.collection}
      name={user.collection === 'clients' ? user.company : user.name || user.email}
      rows={[...docs]
        .sort((a, b) => Number(a.stage === 'Completed') - Number(b.stage === 'Completed'))
        .map((p) => ({
          ...p,
          client: typeof p.client === 'number' ? 'Client ' + p.client : p.client.company,
          comments: comments.docs
            .filter((c) => c.project === p.id)
            .map(({ id, body, author, createdAt }) => ({ id, body, author, createdAt })),
          files: files.docs
            .filter((f) => f.project === p.id)
            .map((f) => ({ title: f.title, url: f.url || '' })),
        }))}
    />
  )
}
