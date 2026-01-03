import { frontendURL } from 'dashboard/helper/URLHelper';

export const routes = [
  {
    path: frontendURL('accounts/:accountId/kanban'),
    name: 'kanban_view',
    meta: {
      permissions: ['administrator', 'agent', 'custom_role'],
    },
    component: () => import('./KanbanView.vue'),
  },
];
