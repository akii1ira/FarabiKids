import { CollectionConfig } from 'payload/types';

export const Submissions: CollectionConfig = {
  slug: 'submissions',
  admin: {
    useAsTitle: 'status',
  },
  access: {
    read: async ({ req: { user, payload } }): Promise<any> => {
      if (!user) return false;
      if (user.role === 'admin') return true;
      if (user.role === 'student') return { student: { equals: user.id } };
      
      // Teachers only see submissions for tasks they created.
      if (user.role === 'teacher') {
        const tasks = await payload.find({
          collection: 'tasks',
          where: { createdBy: { equals: user.id } },
          limit: 1000,
        });
        const taskIds = tasks.docs.map((t: any) => t.id);
        return { task: { in: taskIds } };
      }
      return false;
    },
    create: ({ req: { user } }) => user?.role === 'student',
    update: ({ req: { user } }) => user?.role === 'admin' || user?.role === 'teacher',
    delete: ({ req: { user } }) => user?.role === 'admin',
  },
  hooks: {
    beforeValidate: [
      async ({ data, req, operation }) => {
        if (operation === 'create' && req.user?.role === 'student') {
          // If the student passes their own ID, rely on the fact we overwrite it anyway for security
          if (data) data.student = req.user.id;
          
          if (data && data.task) {
            // Students can only submit once per task
            const existing = await req.payload.find({
              collection: 'submissions',
              where: {
                and: [
                  { task: { equals: data.task } },
                  { student: { equals: req.user.id } },
                ]
              }
            });
            if (existing.totalDocs > 0) {
              throw new Error('You have already submitted an answer for this task.');
            }
          }
        }
        return data;
      }
    ],
    beforeChange: [
      ({ req, operation, data }) => {
        if (operation === 'update' && req.user?.role === 'teacher') {
          if (data) data.reviewedBy = req.user.id;
        }
        return data;
      }
    ],
    afterChange: [
      async ({ doc, previousDoc, req, operation }) => {
        if (operation === 'update') {
          if (doc.status === 'approved' && previousDoc.status !== 'approved') {
            const task: any = await req.payload.findByID({
              collection: 'tasks',
              id: typeof doc.task === 'object' ? doc.task.id : doc.task,
            });

            const studentId = typeof doc.student === 'object' ? doc.student.id : doc.student;
            const student: any = await req.payload.findByID({
              collection: 'users',
              id: studentId,
            });

            const reward = (task.rewardPoints as number) || 0;

            if (reward > 0) {
              await req.payload.update({
                collection: 'users',
                id: studentId,
                data: {
                  points: ((student.points as number) || 0) + reward,
                },
                overrideAccess: true,
              });

              await req.payload.create({
                collection: 'bonus-transactions',
                data: {
                  user: studentId,
                  amount: reward,
                  reason: `Reward for task: ${task.title}`,
                  submission: doc.id,
                },
                overrideAccess: true,
              });
            }
          }
        }
      }
    ],
  },
  fields: [
    {
      name: 'task',
      type: 'relationship',
      relationTo: 'tasks',
      required: true,
    },
    {
      name: 'student',
      type: 'relationship',
      relationTo: 'users',
      admin: { readOnly: true },
    },
    {
      name: 'answer',
      type: 'richText',
      required: true,
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'pending',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Approved', value: 'approved' },
        { label: 'Rejected', value: 'rejected' },
      ],
      access: {
        update: ({ req: { user } }) => user?.role === 'admin' || user?.role === 'teacher',
      },
    },
    {
      name: 'reviewedBy',
      type: 'relationship',
      relationTo: 'users',
      admin: { readOnly: true },
    },
    {
      name: 'feedback',
      type: 'textarea',
      access: {
        update: ({ req: { user } }) => user?.role === 'admin' || user?.role === 'teacher',
      },
    },
  ],
};
