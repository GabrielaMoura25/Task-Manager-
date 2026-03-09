import { TaskRepository } from '../ports/task-repository.port';
import { RequestValidationError } from '../../domain/errors/http-errors';
import { BulkLimitExceededError } from '../../domain/errors/task-errors';
import { CreateTasksUseCase } from './create-tasks.usecase';

function makeRepositoryMock(): jest.Mocked<TaskRepository> {
  return {
    createMany: jest.fn(),
    findByOwner: jest.fn(),
    findById: jest.fn(),
    updateById: jest.fn(),
    deleteById: jest.fn()
  };
}

describe('CreateTasksUseCase', () => {
  it('deve rejeitar criação sem tasks', async () => {
    const repository = makeRepositoryMock();
    const useCase = new CreateTasksUseCase(repository);

    await expect(
      useCase.execute({
        ownerId: 'user-1',
        tasks: []
      })
    ).rejects.toBeInstanceOf(RequestValidationError);
  });

  it('deve rejeitar criação acima de 1000 registros', async () => {
    const repository = makeRepositoryMock();
    const useCase = new CreateTasksUseCase(repository);

    await expect(
      useCase.execute({
        ownerId: 'user-1',
        tasks: new Array(1001).fill(null).map((_, index) => ({ title: `Task ${index}` }))
      })
    ).rejects.toBeInstanceOf(BulkLimitExceededError);
  });

  it('deve criar tasks chamando o repositório', async () => {
    const repository = makeRepositoryMock();
    repository.createMany.mockResolvedValue(2);
    const useCase = new CreateTasksUseCase(repository);

    const output = await useCase.execute({
      ownerId: 'user-1',
      tasks: [{ title: 'A' }, { title: 'B' }]
    });

    expect(repository.createMany).toHaveBeenCalledWith('user-1', [{ title: 'A' }, { title: 'B' }]);
    expect(output).toEqual({ createdCount: 2 });
  });
});
