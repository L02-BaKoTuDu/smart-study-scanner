import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

/**
 * Đọc & kiểm tra biến môi trường.
 * Fail-fast: thiếu MONGODB_URI khi chạy production → báo lỗi ngay lúc khởi động.
 */
function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined || value === '') {
    throw new Error(`Thiếu biến môi trường bắt buộc: ${name}`);
  }
  return value;
}

const NODE_ENV = process.env.NODE_ENV ?? 'development';

export const env = {
  NODE_ENV,
  isProd: NODE_ENV === 'production',
  PORT: Number(process.env.PORT ?? 3000),
  MONGODB_URI: required('MONGODB_URI', 'mongodb://127.0.0.1:27017/smart-study-scanner'),
  API_KEY: process.env.API_KEY ?? '',
  CORS_ORIGIN: process.env.CORS_ORIGIN ?? '*',
  LOG_LEVEL: process.env.LOG_LEVEL ?? (NODE_ENV === 'production' ? 'prod' : 'dev'),
  SERVER_URL: process.env.SERVER_URL ?? '',
};

export type Env = typeof env;
