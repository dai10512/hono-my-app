import { OpenAPIHono } from '@hono/zod-openapi';
import { cors } from 'hono/cors';
import { authMiddleware } from './middleware/auth';
import { memosRoute } from './routes/memos';
import type { Env } from './types';
import { swaggerUI } from '@hono/swagger-ui';
import { chatRoute } from './routes/chat';

const app = new OpenAPIHono<Env>();

app.use(
  '*',
  cors({
    origin: 'http://localhost:5173',
    allowHeaders: ['Content-Type', 'Authorization'],
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  }),
);

app.use('/memos/*', authMiddleware);
app.use('/chat/*', authMiddleware);
app.route('/', memosRoute);
app.route('/', chatRoute);

app.doc('/doc', {
  openapi: '3.0.0',
  info: {
    title: 'Hono + Supabase + Zod OpenAPI Example',
    version: '1.0.0',
  },
  servers: [{ url: 'http://localhost:8787' }],
});
app.get('/ui', swaggerUI({ url: '/doc' }));

export default app;
