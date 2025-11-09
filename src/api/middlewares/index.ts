import parser from 'body-parser';
import cors from 'cors';
import { Router } from 'express';
import cookieParser from 'cookie-parser';
import multer from 'multer';

export const handleCors = (router: Router) =>
  router.use(cors({ credentials: true, origin: true }));

export const handleBodyRequestParsing = (router: Router) => {
  router.use(parser.urlencoded({ extended: true }));
  router.use(parser.json());
};

export const handleCookies = (router: Router) => router.use(cookieParser());

export default [handleCors, handleBodyRequestParsing, handleCookies];

export const upload = multer({ dest: 'uploads/' });
