import { createApp } from './app';
import { env } from './config/env';
import { logger } from './config/logger';
import { connectDatabase, disconnectDatabase } from './config/db';

async function bootstrap(): Promise<void> {
  try {
    await connectDatabase();
  } catch (error) {
    logger.error('Không kết nối được MongoDB — server sẽ không khởi động', {
      message: (error as Error).message,
    });
    process.exit(1);
  }

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    logger.info(`Smart Study Scanner API đang chạy tại http://localhost:${env.PORT}`);
    logger.info(`Swagger UI: http://localhost:${env.PORT}/api-docs`);
  });

  const shutdown = async (signal: string) => {
    logger.info(`Nhận ${signal} — đang tắt server...`);
    server.close(async () => {
      await disconnectDatabase();
      logger.info('Đã đóng kết nối & thoát.');
      process.exit(0);
    });
    // Ép thoát sau 10s nếu còn kết nối treo.
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));
}

void bootstrap();
