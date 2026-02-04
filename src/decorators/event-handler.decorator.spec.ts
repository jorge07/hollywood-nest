import 'reflect-metadata';
import { EventHandler } from './event-handler.decorator';
import { EVENT_HANDLER_METADATA, SERVICES_ALIAS } from '../constants';
import type { EventHandlerMetadata } from '../interfaces';
import type { Domain } from 'hollywood-js';

type DomainEvent = Domain.DomainEvent;

// Test events implementing the interface
class TestEvent implements DomainEvent {
  constructor(
    public readonly aggregateId: string = 'test-id',
    public readonly occurredAt: Date = new Date(),
  ) {}
}

class AnotherTestEvent implements DomainEvent {
  constructor(
    public readonly aggregateId: string = 'test-id',
    public readonly occurredAt: Date = new Date(),
  ) {}
}

// Simple subscriber for tests (not extending EventSubscriber since it's complex)
class TestSubscriberBase {
  async on(_message: unknown): Promise<void> {
    // no-op
  }
}

describe('EventHandler Decorator', () => {
  it('should set event metadata on the class', () => {
    @EventHandler([TestEvent])
    class TestSubscriber extends TestSubscriberBase {}

    const metadata = Reflect.getMetadata(
      EVENT_HANDLER_METADATA,
      TestSubscriber,
    ) as EventHandlerMetadata;

    expect(metadata).toBeDefined();
    expect(metadata.events).toEqual([TestEvent]);
    expect(metadata.eventNames).toEqual(['TestEvent']);
    expect(metadata.listener).toBe(false);
    expect(metadata.bus).toBe(SERVICES_ALIAS.DEFAULT_EVENT_BUS);
    expect(metadata.id).toBeDefined();
  });

  it('should support multiple events', () => {
    @EventHandler([TestEvent, AnotherTestEvent])
    class MultiEventSubscriber extends TestSubscriberBase {}

    const metadata = Reflect.getMetadata(
      EVENT_HANDLER_METADATA,
      MultiEventSubscriber,
    ) as EventHandlerMetadata;

    expect(metadata.events).toHaveLength(2);
    expect(metadata.eventNames).toEqual(['TestEvent', 'AnotherTestEvent']);
  });

  it('should support listener mode', () => {
    @EventHandler([], { listener: true })
    class ListenerSubscriber extends TestSubscriberBase {}

    const metadata = Reflect.getMetadata(
      EVENT_HANDLER_METADATA,
      ListenerSubscriber,
    ) as EventHandlerMetadata;

    expect(metadata.listener).toBe(true);
    expect(metadata.events).toEqual([]);
  });

  it('should support custom event bus', () => {
    @EventHandler([TestEvent], { bus: 'custom.event.bus' })
    class CustomBusSubscriber extends TestSubscriberBase {}

    const metadata = Reflect.getMetadata(
      EVENT_HANDLER_METADATA,
      CustomBusSubscriber,
    ) as EventHandlerMetadata;

    expect(metadata.bus).toBe('custom.event.bus');
  });

  it('should make the class injectable', () => {
    @EventHandler([TestEvent])
    class TestSubscriber extends TestSubscriberBase {}

    expect(typeof TestSubscriber).toBe('function');
  });

  it('should generate unique IDs for each handler', () => {
    @EventHandler([TestEvent])
    class Subscriber1 extends TestSubscriberBase {}

    @EventHandler([TestEvent])
    class Subscriber2 extends TestSubscriberBase {}

    const metadata1 = Reflect.getMetadata(
      EVENT_HANDLER_METADATA,
      Subscriber1,
    ) as EventHandlerMetadata;
    const metadata2 = Reflect.getMetadata(
      EVENT_HANDLER_METADATA,
      Subscriber2,
    ) as EventHandlerMetadata;

    expect(metadata1.id).not.toBe(metadata2.id);
  });
});
