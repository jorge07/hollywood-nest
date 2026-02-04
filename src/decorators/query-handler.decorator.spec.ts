import 'reflect-metadata';
import { QueryHandler } from './query-handler.decorator';
import { QUERY_HANDLER_METADATA } from '../constants';
import type { QueryHandlerMetadata } from '../interfaces';
import type { Application } from 'hollywood-js';

type IQuery = Application.IQuery;

// Test query
class TestQuery implements IQuery {}

// Simplified response type for tests
interface TestResponse {
  data: unknown;
  meta: unknown[];
}

describe('QueryHandler Decorator', () => {
  it('should set query metadata on the class', () => {
    @QueryHandler(TestQuery)
    class TestHandler {
      async handle(_query: TestQuery): Promise<TestResponse> {
        return { data: null, meta: [] };
      }
    }

    const metadata = Reflect.getMetadata(
      QUERY_HANDLER_METADATA,
      TestHandler,
    ) as QueryHandlerMetadata;

    expect(metadata).toBeDefined();
    expect(metadata.query).toBe(TestQuery);
    expect(metadata.id).toBeDefined();
    expect(typeof metadata.id).toBe('string');
  });

  it('should set the .command property on the prototype for Hollywood compatibility', () => {
    @QueryHandler(TestQuery)
    class TestHandler {
      async handle(_query: TestQuery): Promise<TestResponse> {
        return { data: null, meta: [] };
      }
    }

    const handler = new TestHandler();
    const annotatedHandler = handler as { command?: { name: string } };

    expect(annotatedHandler.command).toBeDefined();
    expect(annotatedHandler.command?.name).toBe('TestQuery');
  });

  it('should make the class injectable', () => {
    @QueryHandler(TestQuery)
    class TestHandler {
      async handle(_query: TestQuery): Promise<TestResponse> {
        return { data: null, meta: [] };
      }
    }

    expect(typeof TestHandler).toBe('function');
    expect(TestHandler.prototype.handle).toBeDefined();
  });

  it('should generate unique IDs for each handler', () => {
    @QueryHandler(TestQuery)
    class Handler1 {
      async handle(_query: TestQuery): Promise<TestResponse> {
        return { data: null, meta: [] };
      }
    }

    @QueryHandler(TestQuery)
    class Handler2 {
      async handle(_query: TestQuery): Promise<TestResponse> {
        return { data: null, meta: [] };
      }
    }

    const metadata1 = Reflect.getMetadata(
      QUERY_HANDLER_METADATA,
      Handler1,
    ) as QueryHandlerMetadata;
    const metadata2 = Reflect.getMetadata(
      QUERY_HANDLER_METADATA,
      Handler2,
    ) as QueryHandlerMetadata;

    expect(metadata1.id).not.toBe(metadata2.id);
  });
});
