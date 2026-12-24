import Board, { type Row } from '../board'
export const dynamic = 'force-dynamic'
const data = [
  [
    'Identity guidelines',
    'Forma Studio',
    4200,
    3,
    'Brand audit|Logo system|Typography|Usage guidelines|Final handoff',
  ],
  [
    'Booking platform',
    'Hotel Vela',
    8600,
    4,
    'User flows|Wireframes|Room selection|Checkout|Mobile QA',
  ],
  [
    'Winter catalogue',
    'Kota Objects',
    2400,
    1,
    'Art direction|Product selection|Page layouts|Print proofs',
  ],
  [
    'Editorial website',
    'Forma Studio',
    5600,
    2,
    'Sitemap|Content audit|Article template|Development|Accessibility review|Launch',
  ],
  ['Guest directory', 'Hotel Vela', 1800, 0, 'Copywriting|Illustrations|Layout'],
  ['Packaging series', 'Kota Objects', 3200, 4, 'Dielines|Label design|Proofs|Production files'],
] as const
export default function Demo() {
  const rows: Row[] = data.map(([title, client, budget, n, list], i) => {
    const date = new Date()
    date.setUTCDate(date.getUTCDate() + [3, 6, 10, 16, 25, -4][i])
    return {
      id: i + 1,
      title,
      client,
      description: [
        'Define how the studio uses its new identity across print and digital work.',
        'Let guests compare rooms and reserve a stay directly from their phone.',
        'Prepare the winter furniture collection for a 48-page print run.',
        'Build a journal for studio interviews, essays and project notes.',
        'Give guests a pocket guide to the hotel and its neighbourhood.',
        'Adapt the packaging system to three sizes of ceramic tableware.',
      ][i],
      budget,
      deadline: date.toISOString(),
      stage: i === 5 ? 'Completed' : i === 1 ? 'Review' : n ? 'In progress' : 'Planned',
      tasks: list.split('|').map((title, j) => ({
        title,
        stage: j < n ? 'Done' : j === n && n ? 'In progress' : 'To do',
      })),
      files: [],
    }
  })
  return <Board rows={rows} name="StudioK" mode="demo" />
}
