/**
 * Metadata keys for handler discovery
 */
export const COMMAND_HANDLER_METADATA = Symbol('__hollywood_command_handler__');
export const QUERY_HANDLER_METADATA = Symbol('__hollywood_query_handler__');
export const EVENT_HANDLER_METADATA = Symbol('__hollywood_event_handler__');
export const SAGA_METADATA = Symbol('__hollywood_saga__');

/**
 * Injection tokens for Hollywood services
 */
export const HOLLYWOOD_OPTIONS = Symbol('HOLLYWOOD_OPTIONS');
export const HOLLYWOOD_KERNEL = Symbol('HOLLYWOOD_KERNEL');
export const HOLLYWOOD_APP = Symbol('HOLLYWOOD_APP');
export const HOLLYWOOD_CONTAINER = Symbol('HOLLYWOOD_CONTAINER');

/**
 * Re-export Hollywood service aliases for convenience
 */
import { Framework } from 'hollywood-js';
export { Framework };
export const SERVICES_ALIAS = Framework.SERVICES_ALIAS;
