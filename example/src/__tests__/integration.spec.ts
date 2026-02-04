import 'reflect-metadata';
import { HollywoodModule, HollywoodService } from '../../../dist';

/**
 * Integration smoke tests
 *
 * These tests verify that the library exports are accessible and properly typed.
 * Full integration tests with NestJS module system are in the main library.
 *
 * NOTE: Full end-to-end NestJS integration tests require a single node_modules
 * tree (e.g., using npm workspaces) to avoid NestJS DI resolution issues.
 * These are structural/smoke tests that verify the API shape.
 */

describe('Hollywood + NestJS Integration', () => {
  describe('Library Exports', () => {
    it('should export HollywoodModule', () => {
      expect(HollywoodModule).toBeDefined();
      expect(typeof HollywoodModule.forRoot).toBe('function');
      expect(typeof HollywoodModule.forRootAsync).toBe('function');
      expect(typeof HollywoodModule.forFeature).toBe('function');
    });

    it('should export HollywoodService', () => {
      expect(HollywoodService).toBeDefined();
    });
  });

  describe('HollywoodModule.forRoot', () => {
    it('should return a DynamicModule with default options', () => {
      const result = HollywoodModule.forRoot();

      expect(result).toBeDefined();
      expect(result.module).toBe(HollywoodModule);
      expect(result.global).toBe(true);
      expect(result.providers).toBeDefined();
      expect(result.exports).toBeDefined();
    });

    it('should accept custom environment', () => {
      const result = HollywoodModule.forRoot({ env: 'production' });

      expect(result).toBeDefined();
      expect(result.module).toBe(HollywoodModule);
    });

    it('should accept global: false option', () => {
      const result = HollywoodModule.forRoot({ global: false });

      expect(result).toBeDefined();
      expect(result.global).toBeUndefined();
    });

    it('should include DiscoveryModule in imports', () => {
      const result = HollywoodModule.forRoot();

      expect(result.imports).toBeDefined();
      expect(result.imports?.length).toBeGreaterThan(0);
    });
  });

  describe('HollywoodModule.forRootAsync', () => {
    it('should return a DynamicModule with useFactory', () => {
      const result = HollywoodModule.forRootAsync({
        useFactory: () => ({ env: 'test' }),
      });

      expect(result).toBeDefined();
      expect(result.module).toBe(HollywoodModule);
      expect(result.providers).toBeDefined();
    });

    it('should support inject array', () => {
      const TOKEN = Symbol('TOKEN');
      const result = HollywoodModule.forRootAsync({
        useFactory: (config: unknown) => ({ env: 'test' }),
        inject: [TOKEN],
      });

      expect(result).toBeDefined();
      expect(result.providers).toBeDefined();
    });

    it('should support extra providers', () => {
      const extraProvider = { provide: 'EXTRA', useValue: 'extra' };
      const result = HollywoodModule.forRootAsync({
        useFactory: () => ({ env: 'test' }),
        extraProviders: [extraProvider],
      });

      expect(result.providers).toContain(extraProvider);
    });
  });

  describe('HollywoodModule.forFeature', () => {
    it('should return a DynamicModule with handlers as providers', () => {
      class MockHandler {}

      const result = HollywoodModule.forFeature({
        commands: [MockHandler as any],
      });

      expect(result).toBeDefined();
      expect(result.module).toBe(HollywoodModule);
      expect(result.providers).toContain(MockHandler);
      expect(result.exports).toContain(MockHandler);
    });

    it('should accept custom providers', () => {
      const customProvider = { provide: 'TOKEN', useValue: 'value' };

      const result = HollywoodModule.forFeature({
        providers: [customProvider],
      });

      expect(result.providers).toContain(customProvider);
    });

    it('should accept query handlers', () => {
      class MockQueryHandler {}

      const result = HollywoodModule.forFeature({
        queries: [MockQueryHandler as any],
      });

      expect(result.providers).toContain(MockQueryHandler);
      expect(result.exports).toContain(MockQueryHandler);
    });

    it('should accept event handlers', () => {
      class MockEventHandler {}

      const result = HollywoodModule.forFeature({
        events: [MockEventHandler as any],
      });

      expect(result.providers).toContain(MockEventHandler);
      expect(result.exports).toContain(MockEventHandler);
    });

    it('should accept sagas', () => {
      class MockSaga {}

      const result = HollywoodModule.forFeature({
        sagas: [MockSaga as any],
      });

      expect(result.providers).toContain(MockSaga);
      expect(result.exports).toContain(MockSaga);
    });

    it('should combine all handler types', () => {
      class CmdHandler {}
      class QryHandler {}
      class EvtHandler {}
      class SagaHandler {}

      const result = HollywoodModule.forFeature({
        commands: [CmdHandler as any],
        queries: [QryHandler as any],
        events: [EvtHandler as any],
        sagas: [SagaHandler as any],
      });

      expect(result.providers).toContain(CmdHandler);
      expect(result.providers).toContain(QryHandler);
      expect(result.providers).toContain(EvtHandler);
      expect(result.providers).toContain(SagaHandler);
    });
  });
});
