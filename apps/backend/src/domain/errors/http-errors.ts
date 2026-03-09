import { DomainError } from './domain-error';

export class UnauthorizedError extends DomainError {
  constructor(message = 'Token JWT inválido ou ausente.') {
    super(401, 'UNAUTHORIZED', message);
    this.name = 'UnauthorizedError';
  }
}

export class RequestValidationError extends DomainError {
  constructor(details: unknown, message = 'Dados da requisição inválidos.') {
    super(400, 'REQUEST_VALIDATION_ERROR', message, details);
    this.name = 'RequestValidationError';
  }
}
