import { env } from './env';

const isProd = env.isProd;

/** Logger tối giản, không phụ thuộc thư viện ngoài. */
export const logger = {
  info(message: string, meta?: Record<string, unknown>): void {
    console.log(`[${new Date().toISOString()}] INFO  ${message}`, meta ?? '');
  },
  warn(message: string, meta?: Record<string, unknown>): void {
    console.warn(`[${new Date().toISOString()}] WARN  ${message}`, meta ?? '');
  },
  error(message: string, meta?: Record<string, unknown>): void {
    console.error(`[${new Date().toISOString()}] ERROR ${message}`, meta ?? '');
  },
  /** Logger morgan: dùng format gọn khi dev, format "combined" khi production. */
  stream: {
    write(message: string): void {
      if (isProd) {
        logger.info(message.trim());
      } else {
        process.stdout.write(message);
      }
    },
  },
};
