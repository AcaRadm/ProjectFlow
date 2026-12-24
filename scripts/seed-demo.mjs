import { randomBytes } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { parse } from 'dotenv'

const secret = () => randomBytes(24).toString('hex')
const database = 'projectflow-demo.db'
const url = 'file:./' + database

if (process.env.NODE_ENV === 'production' || (process.env.DATABASE_URL && process.env.DATABASE_URL !== url)) {
  throw new Error('Use a fresh local checkout without a DATABASE_URL override.')
}
if (['.env.local', '.env.development', '.env.development.local'].some(existsSync)) {
  throw new Error('Use a fresh checkout without Next.js environment overrides.')
}
if (!existsSync('.env')) {
  const env = [
    'DATABASE_URL=' + url,
    'PAYLOAD_SECRET=' + secret(),
    'CRON_SECRET=' + secret(),
    'PREVIEW_SECRET=' + secret(),
    'NEXT_PUBLIC_SERVER_URL=http://localhost:3000',
    '',
  ].join('\n')
  writeFileSync('.env', env, { flag: 'wx', mode: 0o600 })
}
const env = parse(readFileSync('.env'))
if (env.DATABASE_URL !== url || !env.PAYLOAD_SECRET) {
  throw new Error('Existing .env left unchanged. Run setup in a fresh checkout.')
}
if (existsSync(database)) {
  throw new Error('Demo database already exists. Keep using the original logins or use a fresh checkout.')
}
Object.assign(process.env, env, { NODE_ENV: 'development' })

const { getPayload } = await import('payload')
const { default: config } = await import('../src/payload.config.ts')
const payload = await getPayload({ config })
try {
  const staff = { email: 'admin@example.test', password: secret() }
  const client = { email: 'client@example.test', password: secret() }
  await payload.create({ collection: 'users', data: { ...staff, name: 'Demo Admin' } })
  const customer = await payload.create({
    collection: 'clients',
    data: { ...client, company: 'North Studio', contact: 'Alex Lee' },
  })
  await payload.create({
    collection: 'projects',
    data: {
      title: 'North Studio website',
      client: customer.id,
      description: 'Launch a portfolio site with a gallery and contact form.',
      stage: 'In progress',
      deadline: new Date(Date.now() + 14 * 86400000).toISOString(),
      budget: 3200,
      tasks: [
        { title: 'Approve wireframes', stage: 'Done' },
        { title: 'Build gallery', stage: 'In progress' },
        { title: 'Test contact form', stage: 'To do' },
      ],
    },
  })
  console.log('Save these local logins now. Passwords are printed only once.')
  console.log('/admin ', staff.email, staff.password)
  console.log('/portal', client.email, client.password)
  console.log('Start ProjectFlow with npm run dev -- --hostname 127.0.0.1')
} finally {
  await payload.destroy()
}
