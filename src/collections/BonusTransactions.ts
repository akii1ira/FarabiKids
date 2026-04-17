import { CollectionConfig } from 'payload/types';

export const BonusTransactions: CollectionConfig = {
  slug: 'bonus-transactions',
  admin: {
    useAsTitle: 'reason',
  },
  access: {
    read: ({ req: { user } }) => {
      if (!user) return false;
      if (user.role === 'admin') return true;
      return { user: { equals: user.id } };
    },
    create: () => false, // Only created via hooks
    update: () => false,
    delete: () => false,
  },
  fields: [
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      required: true,
    },
    {
      name: 'amount',
      type: 'number',
      required: true,
    },
    {
      name: 'reason',
      type: 'text',
      required: true,
    },
    {
      name: 'submission',
      type: 'relationship',
      relationTo: 'submissions',
    },
  ],
};
