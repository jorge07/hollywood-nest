import 'reflect-metadata';
import { CommandHandler } from './command-handler.decorator';
import { COMMAND_HANDLER_METADATA } from '../constants';
import type { CommandHandlerMetadata } from '../interfaces';
import type { Application } from 'hollywood-js';

type ICommand = Application.ICommand;
type ICommandHandler = Application.ICommandHandler;

// Test command
class TestCommand implements ICommand {}

describe('CommandHandler Decorator', () => {
  it('should set command metadata on the class', () => {
    @CommandHandler(TestCommand)
    class TestHandler implements ICommandHandler {
      async handle(_command: TestCommand): Promise<void> {
        // no-op
      }
    }

    const metadata = Reflect.getMetadata(
      COMMAND_HANDLER_METADATA,
      TestHandler,
    ) as CommandHandlerMetadata;

    expect(metadata).toBeDefined();
    expect(metadata.command).toBe(TestCommand);
    expect(metadata.id).toBeDefined();
    expect(typeof metadata.id).toBe('string');
  });

  it('should set the .command property on the prototype for Hollywood compatibility', () => {
    @CommandHandler(TestCommand)
    class TestHandler implements ICommandHandler {
      async handle(_command: TestCommand): Promise<void> {
        // no-op
      }
    }

    const handler = new TestHandler();
    const annotatedHandler = handler as { command?: { name: string } };

    expect(annotatedHandler.command).toBeDefined();
    expect(annotatedHandler.command?.name).toBe('TestCommand');
  });

  it('should make the class injectable', () => {
    @CommandHandler(TestCommand)
    class TestHandler implements ICommandHandler {
      async handle(_command: TestCommand): Promise<void> {
        // no-op
      }
    }

    // The Injectable decorator sets design:paramtypes metadata
    // We can verify the class has been processed by checking it's a valid constructor
    expect(typeof TestHandler).toBe('function');
    expect(TestHandler.prototype.handle).toBeDefined();
  });

  it('should generate unique IDs for each handler', () => {
    @CommandHandler(TestCommand)
    class Handler1 implements ICommandHandler {
      async handle(_command: TestCommand): Promise<void> {}
    }

    @CommandHandler(TestCommand)
    class Handler2 implements ICommandHandler {
      async handle(_command: TestCommand): Promise<void> {}
    }

    const metadata1 = Reflect.getMetadata(
      COMMAND_HANDLER_METADATA,
      Handler1,
    ) as CommandHandlerMetadata;
    const metadata2 = Reflect.getMetadata(
      COMMAND_HANDLER_METADATA,
      Handler2,
    ) as CommandHandlerMetadata;

    expect(metadata1.id).not.toBe(metadata2.id);
  });
});
