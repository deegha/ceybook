import express from 'express';
import { applyMiddleware, applyRoutes, getEnvVariable } from '@/utils';
import middleware from '@/api/middlewares';
import { routes } from '@/api/routes';
import dotenv from 'dotenv';

import { startWorkers } from '@/workers/workers';

dotenv.config();

const app = express();
const port = getEnvVariable('PORT', '3000');

applyMiddleware(middleware, app);
applyRoutes(routes, app);

startWorkers();

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
