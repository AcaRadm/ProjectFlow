import { APIError } from 'payload'
import type { Access, CollectionConfig } from 'payload'
import { authenticated as staff } from '@/access/authenticated'

const writes = { create: staff, update: staff, delete: staff }
const read: Access = ({ req: { user } }) =>
  user?.collection === 'users' ||
  (user?.collection === 'clients' ? { client: { equals: user.id } } : false)
export const Clients: CollectionConfig = {
  slug: 'clients',
  hooks: {
    beforeDelete: [
      async ({ req, id }) => {
        const { totalDocs } = await req.payload.count({
          collection: 'projects',
          where: { client: { equals: id } },
          req,
        })
        if (totalDocs) {
          throw new APIError(
            'Move or delete linked projects before deleting this client.',
            409,
            undefined,
            true,
          )
        }
      },
    ],
  },
  auth: true,
  admin: { group: 'ProjectFlow', useAsTitle: 'company' },
  access: {
    ...writes,
    admin: staff,
    read: ({ req: { user } }) =>
      user?.collection === 'users' ||
      (user?.collection === 'clients' ? { id: { equals: user.id } } : false),
  },
  fields: [
    { name: 'company', type: 'text', required: true },
    { name: 'contact', type: 'text' },
  ],
}
export const Projects: CollectionConfig = {
  slug: 'projects',
  hooks: {
    beforeDelete: [
      async ({ req, id }) => {
        const { totalDocs } = await req.payload.count({
          collection: 'documents',
          where: { project: { equals: id } },
          req,
        })
        const comments = await req.payload.count({
          collection: 'comments',
          where: { project: { equals: id } },
          req,
        })
        if (totalDocs || comments.totalDocs) {
          throw new APIError(
            'Remove linked documents and comments before deleting this project.',
            409,
            undefined,
            true,
          )
        }
      },
    ],
  },
  admin: {
    group: 'ProjectFlow',
    useAsTitle: 'title',
    defaultColumns: ['title', 'client', 'stage', 'deadline'],
  },
  access: { ...writes, read },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'client', type: 'relationship', relationTo: 'clients', required: true },
    { name: 'description', type: 'textarea' },
    {
      name: 'stage',
      type: 'select',
      options: ['Planned', 'In progress', 'Review', 'Completed'],
      required: true,
      defaultValue: 'Planned',
    },
    { name: 'deadline', type: 'date', required: true },
    { name: 'budget', label: 'Budget (EUR)', type: 'number', min: 0 },
    {
      name: 'tasks',
      type: 'array',
      fields: [
        { name: 'title', type: 'text', required: true },
        {
          name: 'stage',
          type: 'select',
          options: ['To do', 'In progress', 'Done'],
          required: true,
          defaultValue: 'To do',
        },
      ],
    },
  ],
}
export const Documents: CollectionConfig = {
  slug: 'documents',
  admin: { group: 'ProjectFlow', useAsTitle: 'title' },
  upload: { staticDir: 'private-files', mimeTypes: ['application/pdf', 'image/jpeg', 'image/png'] },
  access: {
    ...writes,
    read: ({ req: { user } }) =>
      user?.collection === 'users' ||
      (user?.collection === 'clients' ? { 'project.client': { equals: user.id } } : false),
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'project', type: 'relationship', relationTo: 'projects', required: true },
  ],
}

export const Comments: CollectionConfig = {
  slug: 'comments',
  admin: {
    group: 'ProjectFlow',
    useAsTitle: 'body',
    defaultColumns: ['project', 'author', 'body', 'createdAt'],
  },
  access: {
    create: ({ req }) => req.user?.collection === 'users' || req.user?.collection === 'clients',
    read: ({ req: { user } }) =>
      user?.collection === 'users' ||
      (user?.collection === 'clients' ? { 'project.client': { equals: user.id } } : false),
    update: () => false,
    delete: staff,
  },
  hooks: {
    beforeValidate: [
      async ({ data, req, operation }) => {
        if (operation !== 'create') return data
        const user = req.user
        const project = Number(data?.project)
        const body = typeof data?.body === 'string' ? data.body.trim() : ''
        if (!user || !Number.isSafeInteger(project) || !body || body.length > 1000) {
          throw new APIError('Choose a project and enter 1–1000 characters.', 400, undefined, true)
        }
        const visible = await req.payload.findByID({
          collection: 'projects',
          id: project,
          req,
          overrideAccess: false,
          depth: 0,
          disableErrors: true,
        })
        if (!visible) throw new APIError('Project unavailable.', 403, undefined, true)
        const author =
          user.collection === 'clients' ? user.company : 'Staff · ' + (user.name || 'Team')
        return { project, body, author }
      },
    ],
  },
  fields: [
    { name: 'project', type: 'relationship', relationTo: 'projects', required: true, index: true },
    { name: 'body', type: 'textarea', required: true, maxLength: 1000 },
    { name: 'author', type: 'text', admin: { readOnly: true }, required: true },
  ],
}
