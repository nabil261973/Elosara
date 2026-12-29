import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import { apiRouter } from './apiRouter';

const app = express();

// Parse JSON request bodies with clear 400 JSON response on malformed payloads
app.use(express.json({ limit: '10mb' }));
app.use((err: any, _req: Request, res: Response, next: NextFunction) => {
  if (err && (err instanceof SyntaxError || err.type === 'entity.parse.failed')) {
    return res.status(400).json({
      ok: false,
      error: 'تنسيق بيانات الطلب (JSON) غير صالح',
    });
  }
  return next(err);
});

// Mount PostgreSQL API router
app.use('/api', apiRouter);

// Catch-all JSON 404 for unmatched API endpoints
app.use('/api', (_req: Request, res: Response) => {
  res.status(404).json({
    ok: false,
    error: 'المسار المطلوب غير موجود',
  });
});

// Global error-handling middleware to return clean JSON instead of FUNCTION_INVOCATION_FAILED
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled Vercel API error:', err);
  if (res.headersSent) {
    return;
  }
  const status =
    typeof err?.status === 'number' && err.status >= 400 && err.status < 600
      ? err.status
      : typeof err?.statusCode === 'number' && err.statusCode >= 400 && err.statusCode < 600
        ? err.statusCode
        : 500;

  res.status(status).json({
    ok: false,
    error: status === 500 ? 'حدث خطأ داخلي في الخادم' : err?.message || 'خطأ في الطلب',
  });
});

export default app;
