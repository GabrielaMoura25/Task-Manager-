import { DomainError } from './domain-error';

export class TaskNotFoundError extends DomainError {
  constructor(taskId: string) {
    super(404, 'TASK_NOT_FOUND', `Task ${taskId} não encontrada.`);
    this.name = 'TaskNotFoundError';
  }
}

export class ForbiddenTaskAccessError extends DomainError {
  constructor(taskId: string) {
    super(403, 'FORBIDDEN_TASK_ACCESS', `Você não tem acesso à task ${taskId}.`);
    this.name = 'ForbiddenTaskAccessError';
  }
}

export class BulkLimitExceededError extends DomainError {
  constructor(limit: number) {
    super(400, 'BULK_LIMIT_EXCEEDED', `O limite de criação em lote é ${limit} registros.`);
    this.name = 'BulkLimitExceededError';
  }
}
