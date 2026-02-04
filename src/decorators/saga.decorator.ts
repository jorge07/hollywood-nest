import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { SAGA_METADATA } from '../constants';
import type { SagaMetadata } from '../interfaces';

/**
 * Decorator that marks a class as a Saga for Hollywood.js.
 *
 * Sagas are long-running processes that coordinate domain events
 * and issue commands to achieve a specific business workflow.
 *
 * The decorated class should extend Saga from Hollywood.js.
 * This decorator automatically makes the class injectable in NestJS DI.
 *
 * @example
 * ```typescript
 * @Saga()
 * export class OrderFulfillmentSaga extends Saga<OrderFulfillmentState> {
 *   constructor(
 *     private readonly sagaRepo: SagaRepository<OrderFulfillmentState>,
 *     private readonly hollywood: HollywoodService
 *   ) {
 *     super();
 *   }
 *
 *   async onOrderCreated(event: OrderCreated): Promise<void> {
 *     // Start the saga
 *     const state = { orderId: event.orderId, status: 'pending' };
 *     await this.sagaRepo.save(event.orderId, state);
 *     await this.hollywood.handle(new ReserveInventoryCommand(event.orderId));
 *   }
 *
 *   async onInventoryReserved(event: InventoryReserved): Promise<void> {
 *     // Continue the saga
 *     await this.hollywood.handle(new ProcessPaymentCommand(event.orderId));
 *   }
 * }
 * ```
 */
export function Saga(): ClassDecorator {
  return (target: object) => {
    // Make injectable in NestJS DI
    Injectable()(target as new (...args: unknown[]) => unknown);

    // Store metadata for NestJS discovery
    const metadata: SagaMetadata = {
      id: randomUUID(),
    };
    Reflect.defineMetadata(SAGA_METADATA, metadata, target);
  };
}
