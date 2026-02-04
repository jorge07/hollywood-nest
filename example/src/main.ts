import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

/**
 * Bootstrap the NestJS application
 */
async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable graceful shutdown
  app.enableShutdownHooks();

  const port = process.env.PORT || 3000;
  await app.listen(port);

  console.log(`Application is running on: http://localhost:${port}`);
  console.log(`API endpoints:`);
  console.log(`  POST   /tasks              - Create a task`);
  console.log(`  GET    /tasks              - List all tasks`);
  console.log(`  GET    /tasks/:id          - Get task by ID`);
  console.log(`  PUT    /tasks/:id/complete - Complete a task`);
}

bootstrap().catch((error) => {
  console.error('Failed to start application:', error);
  process.exit(1);
});
