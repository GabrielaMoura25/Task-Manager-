import { FormEvent, useMemo, useState } from 'react';

type TaskStatus = 'PENDING' | 'DONE';

interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api';

async function parseResponse<T>(response: Response): Promise<T> {
  const body = await response.json();
  if (!response.ok) {
    throw new Error(body?.error?.message ?? 'Erro inesperado');
  }

  return body.data as T;
}

export function App() {
  const [userId, setUserId] = useState('');
  const [token, setToken] = useState('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [bulkText, setBulkText] = useState('Minha primeira task | descrição opcional');
  const [message, setMessage] = useState('');
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [editingDescription, setEditingDescription] = useState('');

  const authHeaders = useMemo(
    () => ({
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    }),
    [token]
  );

  async function handleLogin(event: FormEvent) {
    event.preventDefault();
    setMessage('');

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });

      const data = await parseResponse<{ token: string }>(response);
      setToken(data.token);
      setMessage('Login efetuado com sucesso.');
      await loadTasks(data.token);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Falha ao fazer login');
    }
  }

  async function loadTasks(currentToken = token) {
    if (!currentToken) {
      return;
    }

    const response = await fetch(`${API_BASE_URL}/tasks`, {
      headers: {
        Authorization: `Bearer ${currentToken}`
      }
    });

    const data = await parseResponse<Task[]>(response);
    setTasks(data);
  }

  async function handleBulkCreate(event: FormEvent) {
    event.preventDefault();
    setMessage('');

    const tasksPayload = bulkText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [titlePart, ...descriptionParts] = line.split('|');
        const title = titlePart.trim();
        const description = descriptionParts.join('|').trim();

        if (!title) {
          return null;
        }

        return description ? { title, description } : { title };
      })
      .filter((task): task is { title: string; description?: string } => task !== null);

    if (tasksPayload.length === 0) {
      setMessage('Informe ao menos uma task válida.');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/tasks`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ tasks: tasksPayload })
      });

      const data = await parseResponse<{ createdCount: number }>(response);
      setMessage(`${data.createdCount} task(s) criada(s).`);
      await loadTasks();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Erro ao criar tasks');
    }
  }

  async function handleToggle(task: Task) {
    setMessage('');

    try {
      const response = await fetch(`${API_BASE_URL}/tasks/${task.id}`, {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify({ status: task.status === 'DONE' ? 'PENDING' : 'DONE' })
      });

      await parseResponse<Task>(response);
      await loadTasks();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Erro ao atualizar task');
    }
  }

  async function handleDelete(taskId: string) {
    setMessage('');

    try {
      const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
        method: 'DELETE',
        headers: authHeaders
      });

      await parseResponse(response);
      await loadTasks();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Erro ao remover task');
    }
  }

  function startEdit(task: Task) {
    setEditingTaskId(task.id);
    setEditingTitle(task.title);
    setEditingDescription(task.description ?? '');
  }

  function cancelEdit() {
    setEditingTaskId(null);
    setEditingTitle('');
    setEditingDescription('');
  }

  async function saveEdit(taskId: string) {
    setMessage('');

    const normalizedTitle = editingTitle.trim();
    const normalizedDescription = editingDescription.trim();

    if (!normalizedTitle) {
      setMessage('O título não pode ser vazio.');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify({
          title: normalizedTitle,
          description: normalizedDescription.length > 0 ? normalizedDescription : null
        })
      });

      await parseResponse<Task>(response);
      cancelEdit();
      setMessage('Task atualizada com sucesso.');
      await loadTasks();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Erro ao editar task');
    }
  }

  return (
    <main className="page">
      <h1>Task Manager (Hexagonal)</h1>

      <section className="card">
        <h2>Autenticação</h2>
        <form onSubmit={handleLogin} className="stack">
          <input
            value={userId}
            onChange={(event) => setUserId(event.target.value)}
            placeholder="Informe o userId"
          />
          <button type="submit">Gerar JWT</button>
        </form>
      </section>

      <section className="card">
        <h2>Criação em lote</h2>
        <form onSubmit={handleBulkCreate} className="stack">
          <p className="helper-text">Use uma task por linha no formato: <strong>Título | Descrição opcional</strong></p>
          <textarea
            rows={6}
            value={bulkText}
            onChange={(event) => setBulkText(event.target.value)}
            placeholder="Ex.: Pagar boleto | Vence dia 10"
          />
          <button type="submit" disabled={!token}>
            Criar tasks
          </button>
        </form>
      </section>

      <section className="card">
        <h2>Minhas tasks</h2>
        <button type="button" onClick={() => loadTasks()} disabled={!token}>
          Atualizar lista
        </button>
        <ul>
          {tasks.map((task) => (
            <li key={task.id} className="task-item">
              {editingTaskId === task.id ? (
                <>
                  <div className="task-edit-wrap">
                    <input
                      value={editingTitle}
                      onChange={(event) => setEditingTitle(event.target.value)}
                      placeholder="Novo título"
                    />
                    <input
                      value={editingDescription}
                      onChange={(event) => setEditingDescription(event.target.value)}
                      placeholder="Descrição (opcional)"
                    />
                    <span>{task.status}</span>
                  </div>
                  <div className="task-actions">
                    <button type="button" onClick={() => saveEdit(task.id)}>
                      Salvar
                    </button>
                    <button type="button" onClick={cancelEdit}>
                      Cancelar
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <span className="task-content">
                    <strong>{task.title}</strong> - {task.status}
                    {task.description && <small>{task.description}</small>}
                  </span>
                  <div className="task-actions">
                    <button type="button" onClick={() => startEdit(task)}>
                      Editar
                    </button>
                    <button type="button" onClick={() => handleToggle(task)}>
                      Toggle
                    </button>
                    <button type="button" onClick={() => handleDelete(task.id)}>
                      Excluir
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      </section>

      {message && <p className="message">{message}</p>}
    </main>
  );
}
