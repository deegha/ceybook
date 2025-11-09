import { Route } from '@/types/app';
import { upload } from '@/api/middlewares/';

import { createJobController } from '@/api/controllers/job/createJobController';

export const routes: Array<Route> = [
  {
    method: 'get',
    path: '/v1/health',
    handler: () => 'Hellow world',
  },
  {
    method: 'post',
    middlewares: [upload.array('invoices')],
    path: '/v1/upload-invoices',
    handler: createJobController,
  },
];
