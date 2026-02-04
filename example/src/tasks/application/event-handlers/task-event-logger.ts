import { EventSourcing } from 'hollywood-js';
import { EventHandler } from '../../../../../dist/decorators';
import { TaskCreated } from '../../domain/events/task-created.event';
import { TaskCompleted } from '../../domain/events/task-completed.event';

/**
 * TaskEventLogger - Event Handler/Subscriber
 *
 * Demonstrates event subscription pattern.
 * In a real application, this might update a read model or trigger side effects.
 *
 * Event handlers enable eventual consistency across aggregates.
 */
@EventHandler([TaskCreated, TaskCompleted])
export class TaskEventLogger extends EventSourcing.EventSubscriber {
  constructor() {
    super();
    this.registerHandler(TaskCreated, this.onTaskCreated.bind(this));
    this.registerHandler(TaskCompleted, this.onTaskCompleted.bind(this));
  }

  private async onTaskCreated(event: TaskCreated): Promise<void> {
    console.log('[TaskEventLogger] Task created:', {
      taskId: event.taskId,
      title: event.title,
      occurredOn: event.occurredOn,
    });
  }

  private async onTaskCompleted(event: TaskCompleted): Promise<void> {
    console.log('[TaskEventLogger] Task completed:', {
      taskId: event.taskId,
      completedAt: event.completedAt,
    });
  }
}
