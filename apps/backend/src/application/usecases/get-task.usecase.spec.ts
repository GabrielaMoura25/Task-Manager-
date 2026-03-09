import { TaskRepository } from '../ports/task-repository.port';
import { ForbiddenTaskAccessError, TaskNotFoundError } from '../../domain/errors/task-errors';
import { GetTaskUseCase } from './get-task.usecase';

function makeRepositoryMock(): jest.Mocked<TaskRepository> {
  return {
    createMany: jest.fn(),
    findByOwner: jest.fn(),
    findById: jest.fn(),
    updateById: jest.fn(),
    deleteById: jest.fn()
  };
}

describe('GetTaskUseCase', () => {
  it('deve lançar erro quando task não existir', async () => {
    const repository = makeRepositoryMock();
    repository.findById.mockResolvedValue(null);

    const useCase = new GetTaskUseCase(repository);

    await expect(useCase.execute({ ownerId: 'user-1', taskId: 'task-1' })).rejects.toBeInstanceOf(
      TaskNotFoundError
    );
  });

  it('deve lançar erro quando dono não for o usuário autenticado', async () => {
    const repository = makeRepositoryMock();
    repository.findById.mockResolvedValue({
      id: 'task-1',
      ownerId: 'other-user',
      title: 'Task',
      description: null,
      status: 'PENDING',
      createdAt: new Date(),
      updatedAt: new Date()
    });

    const useCase = new GetTaskUseCase(repository);

    await expect(useCase.execute({ ownerId: 'user-1', taskId: 'task-1' })).rejects.toBeInstanceOf(
      ForbiddenTaskAccessError
    );
  });

  it('deve retornar task quando dono for válido', async () => {
    const repository = makeRepositoryMock();
    const expectedTask = {
      id: 'task-1',
      ownerId: 'user-1',
      title: 'Task',
      description: null,
      status: 'PENDING' as const,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    repository.findById.mockResolvedValue(expectedTask);
    const useCase = new GetTaskUseCase(repository);

    const result = await useCase.execute({ ownerId: 'user-1', taskId: 'task-1' });
    expect(result).toEqual(expectedTask);
  });
});
