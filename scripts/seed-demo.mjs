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
  const second = { email: 'vela@example.test', password: 'DemoVela123!' }
  const admin = await payload.create({
    collection: 'users',
    data: { ...staff, name: 'Demo Admin' },
  })
  const north = await payload.create({
    collection: 'clients',
    data: { ...client, company: 'North Studio', contact: 'Alex Lee' },
  })
  const vela = await payload.create({
    collection: 'clients',
    data: { ...second, company: 'Hotel Vela', contact: 'Sara Park' },
  })
  const { default: sharp } = await import('sharp')
  async function sample(owner, title, description, stage, days, budget, tasks, colors, note) {
    const project = await payload.create({
      collection: 'projects',
      data: {
        title,
        description,
        stage,
        budget,
        client: owner.id,
        deadline: new Date(Date.now() + days * 86400000).toISOString(),
        tasks: tasks.map(([title, stage]) => ({ title, stage })),
      },
    })
    const swatches = colors
      .map(
        (color, i) => `<g transform="translate(${52 + i * 226},175)">
    <rect width="210" height="265" rx="10" fill="${color}"/>
    <text y="307" font-size="22">${color}</text></g>`,
      )
      .join('')
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="550">
    <rect width="1000" height="550" fill="#f4f6fa"/>
    <g font-family="sans-serif" fill="#18243a"><text x="52" y="64" font-size="20">${owner.company}   /   COLOR PALETTE</text>
    <text x="52" y="125" font-size="42" font-weight="bold">${title}</text>${swatches}</g></svg>`
    const data = await sharp(Buffer.from(svg)).png().toBuffer()
    await payload.create({
      collection: 'documents',
      data: { project: project.id, title: 'Color palette · PNG' },
      file: {
        data,
        size: data.length,
        mimetype: 'image/png',
        name: title.toLowerCase().replaceAll(' ', '-') + '-palette.png',
      },
    })
    await payload.create({
      collection: 'comments',
      user: { ...admin, collection: 'users' },
      data: { project: project.id, body: note },
    })
  }
  await sample(
    north,
    'North Studio website',
    'Launch a portfolio site with a gallery and contact form.',
    'In progress',
    14,
    3200,
    [
      ['Approve wireframes', 'Done'],
      ['Build gallery', 'In progress'],
      ['Test contact form', 'To do'],
    ],
    ['#172440', '#2558DC', '#96B5FF', '#E1E9FB'],
    'The gallery layout is ready. Which three projects should we feature first?',
  )
  await sample(
    north,
    'Spring campaign',
    'Prepare a set of launch banners for social and email.',
    'Review',
    20,
    1450,
    [
      ['Select photos', 'Done'],
      ['Design banners', 'Done'],
      ['Approve final artwork', 'In progress'],
    ],
    ['#40273F', '#DE6852', '#F3B079', '#F9EADA'],
    'Please review the warmer colors in the attached palette.',
  )
  await sample(
    north,
    'Studio identity',
    'Create a visual identity for the new studio.',
    'Completed',
    -7,
    2100,
    [
      ['Logo design', 'Done'],
      ['Brand guidelines', 'Done'],
    ],
    ['#152E2A', '#417766', '#AAC9AC', '#EBE6D4'],
    'The final studio palette is ready for your team.',
  )
  await sample(
    vela,
    'Hotel booking',
    'Let guests compare rooms and book a stay.',
    'Planned',
    35,
    6800,
    [
      ['Map booking flow', 'To do'],
      ['Design room cards', 'To do'],
      ['Test checkout', 'To do'],
    ],
    ['#12304A', '#137D86', '#F0C681', '#F7EAD3'],
    'Please confirm which room categories should appear in the booking flow.',
  )
  console.log('/portal', second.email, second.password)
  const settings = Object.entries(env).map(([key, value]) => key + '=' + value)
  writeFileSync(localEnv, settings.join('\n') + '\n', { flag: 'wx', mode: 0o600 })
  console.log('Local demo created. Use only with sample data on this computer.')
  console.log('/admin ', staff.email, staff.password)
  console.log('/portal', client.email, client.password)
} finally {
  await payload.destroy()
}
