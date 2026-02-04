import 'reflect-metadata';
import { CommandHandler, QueryHandler, EventHandler } from '../../../dist';
import { Application, Domain } from 'hollywood-js';
import {
  COMMAND_HANDLER_METADATA,
  QUERY_HANDLER_METADATA,
  EVENT_HANDLER_METADATA,
} from '../../../dist/constants';

/**
 * Module decorator tests
 *
 * These tests verify that decorators properly set metadata on handler classes.
 * Full module integration tests are in the main library's test suite.
 */

// Test Command and Handler
class TestCommand implements Application.ICommand {
  constructor(public readonly value: string) {}
}

@CommandHandler(TestCommand)
class TestCommandHandler implements Application.ICommandHandler {
  async handle(command: TestCommand): Promise<void> {
    // Handler implementation
  }
}

// Test Query and Handler
class TestQuery implements Application.IQuery {
  constructor(public readonly id: string) {}
}

interface QueryResponse {
  data: unknown;
  meta: unknown[];
}

@QueryHandler(TestQuery)
class TestQueryHandler {
  async handle(query: TestQuery): Promise<QueryResponse> {
    return {
      data: { id: query.id, found: true },
      meta: [],
    };
  }
}

// Test Event and Handler
class TestEvent implements Domain.DomainEvent {
  aggregateId = 'test';
  occurredAt = new Date();
  toPrimitives() {
    return {};
  }
}

@EventHandler([TestEvent])
class TestEventHandler {
  async on(event: TestEvent): Promise<void> {
    // Handler implementation
  }
}

describe('Hollywood Decorators', () => {
  describe('@CommandHandler', () => {
    it('should set command metadata on the class', () => {
      const metadata = Reflect.getMetadata(COMMAND_HANDLER_METADATA, TestCommandHandler);

      expect(metadata).toBeDefined();
      expect(metadata.command).toBe(TestCommand);
      expect(metadata.id).toBeDefined();
    });

    it('should set .command property on prototype for Hollywood compatibility', () => {
      const proto = TestCommandHandler.prototype as { command?: { name: string } };

      expect(proto.command).toBeDefined();
      expect(proto.command?.name).toBe('TestCommand');
    });
  });

  describe('@QueryHandler', () => {
    it('should set query metadata on the class', () => {
      const metadata = Reflect.getMetadata(QUERY_HANDLER_METADATA, TestQueryHandler);

      expect(metadata).toBeDefined();
      expect(metadata.query).toBe(TestQuery);
      expect(metadata.id).toBeDefined();
    });

    it('should set .command property on prototype for Hollywood compatibility', () => {
      const proto = TestQueryHandler.prototype as { command?: { name: string } };

      expect(proto.command).toBeDefined();
      expect(proto.command?.name).toBe('TestQuery');
    });
  });

  describe('@EventHandler', () => {
    it('should set event metadata on the class', () => {
      const metadata = Reflect.getMetadata(EVENT_HANDLER_METADATA, TestEventHandler);

      expect(metadata).toBeDefined();
      expect(metadata.events).toContain(TestEvent);
      expect(metadata.eventNames).toContain('TestEvent');
      expect(metadata.listener).toBe(false);
    });
  });
});
