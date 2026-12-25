'use client'
// Shared with the standalone HTML build, which has no Next.js router.
/* eslint-disable @next/next/no-html-link-for-pages */
import { useState } from 'react'
import {
  RotateCcw,
  ArrowDownUp,
  Download,
  Search,
  LogOut,
  CheckCircle2,
  Circle,
  CircleDot,
  ArrowUpRight,
  Plus,
  FileText,
} from 'lucide-react'
import type { Project, Comment } from '@/payload-types'
type Note = Pick<Comment, 'id' | 'author' | 'body' | 'createdAt'>
export type Row = Omit<Project, 'client' | 'createdAt' | 'updatedAt'> & {
  client: string
  comments?: Note[]
  files: { title: string; url: string }[]
}
export function Login() {
  const [error, set] = useState('')
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault()
        set('Signing in…')
        try {
          const res = await fetch('/api/clients/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))),
          })
          if (res.ok) location.reload()
          else set('Check your email and password.')
        } catch {
          set('Connection failed. Try again.')
        }
      }}
    >
      <h1>Client sign in</h1>
      <label>
        Email
        <input required type="email" name="email" />
      </label>
      <label>
        Password
        <input required type="password" name="password" />
      </label>
      <button className="solid">Sign in</button>
      <small role="status">{error}</small>
      <a href="/portal/demo">Explore demo →</a>
      <a href="/admin">Admin login ↗</a>
    </form>
  )
}
const date = (s: string) =>
  new Date(s).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
const done = (r: Row) => r.tasks?.filter((t) => t.stage === 'Done').length || 0
const progress = (r: Row) =>
  r.tasks?.length ? Math.round((done(r) * 100) / r.tasks.length) : r.stage === 'Completed' ? 100 : 0
export default function Board({
  rows,
  name,
  mode,
}: {
  rows: Row[]
  name: string
  mode: 'demo' | 'users' | 'clients'
}) {
  const [items, update] = useState(rows),
    [q, search] = useState(''),
    [filter, set] = useState('All statuses'),
    [id, select] = useState(rows[0]?.id)
  const admin = mode === 'users',
    demo = mode === 'demo'
  const [sorted, sort] = useState(false)
  const visible = items.filter(
    (r) =>
      (filter === 'All statuses' || r.stage === filter) &&
      (r.title + ' ' + r.client).toLowerCase().includes(q.trim().toLowerCase()),
  )
  if (sorted) visible.sort((a, b) => a.deadline.localeCompare(b.deadline))
  const current = visible.find((r) => r.id === id) || visible[0]
  const base = '/admin/collections/projects/'
  const active = items.filter((r) => r.stage !== 'Completed')
  function toggle(i: number) {
    if (!demo) return
    select(current.id)
    if (filter !== 'All statuses') set('All statuses')
    update(
      items.map((r) => {
        if (r !== current) return r
        const tasks = r.tasks?.map((t, j) =>
          j !== i
            ? t
            : { ...t, stage: t.stage === 'Done' ? ('To do' as const) : ('Done' as const) },
        )
        return {
          ...r,
          tasks,
          stage: tasks?.every((t) => t.stage === 'Done')
            ? 'Completed'
            : tasks?.every((t) => t.stage === 'To do')
              ? 'Planned'
              : 'In progress',
        }
      }),
    )
  }
  return (
    <>
      <header>
        <nav>
          <b>{name}</b>
          <span>/</span> <span>ProjectFlow</span>
          <div style={{ flex: 1 }} />
          {demo ? (
            <>
              <small>Interactive demo</small>
              <button
                onClick={() => {
                  update(rows)
                  select(rows[0]?.id)
                  search('')
                  set('All statuses')
                  sort(false)
                }}
              >
                <RotateCcw size={15} />
                Reset demo
              </button>
            </>
          ) : (
            <>
              {admin && <a href="/admin">Admin ↗</a>}
              <button
                aria-label="Sign out"
                onClick={async () => {
                  if ((await fetch('/api/' + mode + '/logout', { method: 'POST' })).ok)
                    location.reload()
                }}
              >
                <LogOut size={17} />
              </button>
            </>
          )}
        </nav>
      </header>
      <main id="projects">
        <section>
          <div>
            <h1>Projects</h1>
            <em>
              {active.length} active ·{' '}
              {items.reduce((a, r) => a + (r.tasks?.length || 0) - done(r), 0)} open tasks
            </em>
          </div>
          {demo && (
            <div className="next">
              <small>Next deadline</small>
              {[...active]
                .sort((a, b) => a.deadline.localeCompare(b.deadline))
                .slice(0, 1)
                .map((r) => (
                  <button
                    key={r.id}
                    onClick={() => {
                      search('')
                      set('All statuses')
                      select(r.id)
                      requestAnimationFrame(() =>
                        document.querySelector('aside')?.scrollIntoView?.({ block: 'nearest' }),
                      )
                    }}
                  >
                    {r.title} · {date(r.deadline)} <ArrowUpRight size={15} />
                  </button>
                ))}
              {!active.length && <em>All projects complete</em>}
            </div>
          )}
          {admin && (
            <a className="solid" href={base + 'create'}>
              <Plus size={16} />
              New project
            </a>
          )}
        </section>
        <article>
          <div>
            <div className="tabs">
              {['All statuses', 'In progress', 'Review', 'Planned', 'Completed'].map((status) => (
                <button key={status} aria-pressed={status === filter} onClick={() => set(status)}>
                  {status === 'All statuses' ? 'All projects' : status}{' '}
                  <span>
                    {items.filter((r) => status === 'All statuses' || r.stage === status).length}
                  </span>
                </button>
              ))}
            </div>
            <section className="tools">
              <label>
                <Search size={17} />
                <input
                  type="search"
                  aria-label="Search projects or clients"
                  placeholder="Search…"
                  value={q}
                  onChange={(e) => search(e.target.value)}
                />
              </label>
              <button aria-pressed={sorted} onClick={() => sort(!sorted)}>
                <ArrowDownUp size={15} />
                {sorted ? 'Earliest first' : 'Sort by deadline'}
              </button>{' '}
            </section>
            <div className="list">
              <div className="row">
                <small>Project / Client</small>
                <small>Status</small>
                <small>Deadline</small>
                <small>Progress</small>
              </div>
              {visible.map((r) => (
                <button
                  className="row"
                  key={r.id}
                  aria-pressed={r === current}
                  onClick={() => {
                    select(r.id)
                    if (innerWidth <= 1050)
                      document.querySelector('aside')?.scrollIntoView?.({ behavior: 'smooth' })
                  }}
                >
                  <span>
                    <b>{r.title}</b>
                    <em>{r.client}</em>
                  </span>
                  <span data-stage={r.stage}>{r.stage}</span>
                  <span>{date(r.deadline)}</span>
                  <span>
                    <progress value={progress(r)} max="100" />
                    {progress(r)}%
                  </span>
                </button>
              ))}
              {!visible.length && (
                <p>
                  {items.length ? 'No matching projects.' : 'No projects assigned yet.'}
                  {!!items.length && (
                    <button
                      className="clear"
                      onClick={() => {
                        search('')
                        set('All statuses')
                      }}
                    >
                      Clear filters
                    </button>
                  )}
                </p>
              )}
            </div>
          </div>
          {current && (
            <aside>
              <section>
                <small>Project details / {String(current.id).padStart(2, '0')}</small>
                {admin && (
                  <a href={base + current.id}>
                    Edit <ArrowUpRight size={15} />
                  </a>
                )}
              </section>
              <h2>{current.title}</h2>
              <em>{current.client}</em>
              <p className="brief">{current.description}</p>
              <section>
                <em>Deadline</em>
                {date(current.deadline)}
              </section>
              {current.budget != null && (
                <section>
                  <em>Budget</em>€{current.budget.toLocaleString('en-US')}
                </section>
              )}
              <section className="line">
                <b>Tasks</b>
                {done(current)} / {current.tasks?.length || 0}
              </section>
              <progress
                className="completion"
                aria-label="Tasks completed"
                max={100}
                value={progress(current)}
              />
              {current.tasks?.map((t, i) => (
                <button
                  key={i}
                  disabled={!demo}
                  aria-pressed={t.stage === 'Done'}
                  onClick={() => toggle(i)}
                  title={t.stage}
                  className={'task ' + t.stage}
                >
                  {t.stage === 'Done' ? (
                    <CheckCircle2 />
                  ) : t.stage === 'To do' ? (
                    <Circle />
                  ) : (
                    <CircleDot />
                  )}
                  {t.title}
                </button>
              ))}
              {demo && <em>Check off tasks to update progress. Reload to reset.</em>}
              <section className="line">
                <b>Documents</b>
                {admin && <a href="/admin/collections/documents/create">Upload ↗</a>}
              </section>
              {current.files.map((f) => (
                <a className="task" key={f.url} href={f.url} target="_blank" rel="noreferrer">
                  <FileText />
                  {f.title}
                </a>
              ))}
              {demo ? (
                <a
                  className="task"
                  download={current.title + '.txt'}
                  href={
                    'data:text/plain;charset=utf-8,' +
                    encodeURIComponent(
                      [
                        current.title,
                        current.client,
                        'Deadline: ' + date(current.deadline),
                        current.description || '',
                        'Budget: €' + current.budget,
                        'Progress: ' + progress(current) + '%',
                        '',
                        ...(current.tasks?.map((t) => t.stage + ' — ' + t.title) || []),
                      ].join('\n'),
                    )
                  }
                >
                  <FileText />
                  Project summary.txt <Download size={16} />
                </a>
              ) : (
                !current.files.length && <em>No files yet</em>
              )}
              {!demo && (
                <Discussion
                  key={current.id}
                  project={current}
                  onPost={(note) => {
                    update((prev) =>
                      prev.map((r) =>
                        r.id === current.id ? { ...r, comments: [...(r.comments || []), note] } : r,
                      ),
                    )
                  }}
                />
              )}
              <a className="back" href="#projects">
                ↑ Back to projects
              </a>
            </aside>
          )}
        </article>
      </main>
    </>
  )
}

function Discussion({ project, onPost }: { project: Row; onPost: (note: Note) => void }) {
  const [body, setBody] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  return (
    <>
      <section className="line">
        <b>Comments</b>
        {project.comments?.length || 0}
      </section>
      {project.comments?.map((note) => (
        <div className="note" key={note.id}>
          <section>
            <b>{note.author}</b>
            <time dateTime={note.createdAt}>{date(note.createdAt)}</time>
          </section>
          <p>{note.body}</p>
        </div>
      ))}
      <form
        className="reply"
        onSubmit={async (e) => {
          e.preventDefault()
          if (pending || !body.trim()) return
          setPending(true)
          setError('')
          try {
            const res = await fetch('/api/comments?depth=0', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ project: project.id, body: body.trim() }),
            })
            if (!res.ok) throw new Error()
            const { doc } = await res.json()
            onPost(doc)
            setBody('')
          } catch {
            setError('Could not post. Check your connection and sign-in, then try again.')
          } finally {
            setPending(false)
          }
        }}
      >
        <textarea
          aria-label="Add a comment"
          placeholder="Add a comment…"
          maxLength={1000}
          rows={3}
          required
          value={body}
          disabled={pending}
          onChange={(e) => setBody(e.target.value)}
        />
        <section>
          <em>{body.length}/1000</em>
          <button className="solid" disabled={pending || !body.trim()}>
            {pending ? 'Posting…' : 'Post comment'}
          </button>
        </section>
        {error && <span role="alert">{error}</span>}
      </form>
    </>
  )
}
