import { CollectionConfig } from 'payload/types';

export const Tasks: CollectionConfig = {
  slug: 'tasks',
  admin: {
    useAsTitle: 'title',
  },
  access: {
    read: ({ req: { user } }) => {
      if (!user) return false;
      if (user.role === 'admin' || user.role === 'student') return true;
      // Teachers only see tasks they created
      if (user.role === 'teacher') return { createdBy: { equals: user.id } };
      return false;
    },
    create: ({ req: { user } }) => user?.role === 'admin' || user?.role === 'teacher',
    update: ({ req: { user } }) => {
      if (user?.role === 'admin') return true;
      if (user?.role === 'teacher') return { createdBy: { equals: user.id } };
      return false;
    },
    delete: ({ req: { user } }) => {
      if (user?.role === 'admin') return true;
      if (user?.role === 'teacher') return { createdBy: { equals: user.id } };
      return false;
    },
  },
  hooks: {
    beforeChange: [
      ({ req, operation, data }) => {
        if (operation === 'create') {
          if (req.user) {
            data.createdBy = req.user.id;
          }
        }
        return data;
      },
    ],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'description',
      type: 'textarea',
      required: true,
    },
    {
      name: 'rewardPoints',
      type: 'number',
      required: true,
      min: 0,
    },
    {
      name: 'deadline',
      type: 'date',
      required: true,
    },
    {
      name: 'createdBy',
      type: 'relationship',
      relationTo: 'users',
      admin: {
        readOnly: true,
        position: 'sidebar',
      },
      access: {
        update: () => false,
      },
    },
  ],
};
