import { randomBytes } from 'node:crypto'
import { existsSync, writeFileSync } from 'node:fs'

const database = 'projectflow-demo.db'
const localEnv = '.env.development.local'
const existing = ['.env', '.env.local', '.env.development', localEnv, 'payload-app.db']

// Never add public demo accounts to a configured application.
if (
  (process.env.NODE_ENV && process.env.NODE_ENV !== 'development') ||
  process.env.DATABASE_URL ||
  process.env.PAYLOAD_SECRET ||
  existing.some(existsSync)
) {
  console.log('Skipping demo setup. Using existing configuration.')
  process.exit(0)
}

const secret = () => randomBytes(24).toString('hex')
const env = {
  DATABASE_URL: 'file:./' + database,
  PAYLOAD_SECRET: secret(),
  CRON_SECRET: secret(),
  PREVIEW_SECRET: secret(),
  NEXT_PUBLIC_SERVER_URL: 'http://127.0.0.1:3000',
}
Object.assign(process.env, env, { NODE_ENV: 'development' })

// Reserve a new database exclusively, even if two dev commands start together.
writeFileSync(database, '', { flag: 'wx', mode: 0o600 })
const { getPayload } = await import('payload')
const { default: config } = await import('../src/payload.config.ts')
const payload = await getPayload({ config })
try {
  const staff = { email: 'admin@example.test', password: 'DemoAdmin123!' }
  const client = { email: 'client@example.test', password: 'DemoClient123!' }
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
  const settings = Object.entries(env).map(([key, value]) => key + '=' + value)
  writeFileSync(localEnv, settings.join('\n') + '\n', { flag: 'wx', mode: 0o600 })
  console.log('Local demo created. Use only with sample data on this computer.')
  console.log('/admin ', staff.email, staff.password)
  console.log('/portal', client.email, client.password)
} finally {
  await payload.destroy()
}
