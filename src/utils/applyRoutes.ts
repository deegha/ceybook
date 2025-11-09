import { Route } from '@/types/app';

import { Router } from 'express';

export const applyRoutes = (routes: Route[], router: Router): void => {
  routes.forEach(({ method, path, handler, middlewares = [] }) => {
    router[method](path, ...middlewares, handler);
  });
};
