import { useState, useEffect } from 'react'
import './App.css'

interface Task {
  id: number
  title: string
  description?: string
  completed: boolean
  created_at: string
}

const API_URL = 'https://backend-todolist-34kg.onrender.com'

function App() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [newTaskDescription, setNewTaskDescription] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editDescription, setEditDescription] = useState('')

  // Obtener todas las tareas al cargar
  useEffect(() => {
    fetchTasks()
  }, [])

  const fetchTasks = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetch(`${API_URL}/tasks/`)
      if (!response.ok) throw new Error('Error al cargar tareas')
      const data = await response.json()
      setTasks(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido')
    } finally {
      setLoading(false)
    }
  }

  const createTask = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTaskTitle.trim()) return

    try {
      const response = await fetch(`${API_URL}/tasks/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTaskTitle,
          description: newTaskDescription || null,
        }),
      })
      if (!response.ok) throw new Error('Error al crear tarea')
      
      setNewTaskTitle('')
      setNewTaskDescription('')
      await fetchTasks()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido')
    }
  }

  const updateTask = async (id: number) => {
    if (!editTitle.trim()) return

    try {
      const response = await fetch(`${API_URL}/tasks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editTitle,
          description: editDescription || null,
        }),
      })
      if (!response.ok) throw new Error('Error al actualizar tarea')
      
      setEditingId(null)
      setEditTitle('')
      setEditDescription('')
      await fetchTasks()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido')
    }
  }

  const toggleTaskComplete = async (task: Task) => {
    try {
      const response = await fetch(`${API_URL}/tasks/${task.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          completed: !task.completed,
        }),
      })
      if (!response.ok) throw new Error('Error al actualizar tarea')
      await fetchTasks()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido')
    }
  }

  const deleteTask = async (id: number) => {
    try {
      const response = await fetch(`${API_URL}/tasks/${id}`, {
        method: 'DELETE',
      })
      if (!response.ok) throw new Error('Error al eliminar tarea')
      await fetchTasks()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido')
    }
  }

  const startEdit = (task: Task) => {
    setEditingId(task.id)
    setEditTitle(task.title)
    setEditDescription(task.description || '')
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditTitle('')
    setEditDescription('')
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>📝 Mi Lista de Tareas</h1>
        
      </header>

      {error && <div className="error-message">⚠️ {error}</div>}

      <section className="form-section">
        <h2>Crear Nueva Tarea</h2>
        <form onSubmit={createTask} className="task-form">
          <input
            type="text"
            placeholder="Título de la tarea..."
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            className="input-field"
          />
          <textarea
            placeholder="Descripción (opcional)..."
            value={newTaskDescription}
            onChange={(e) => setNewTaskDescription(e.target.value)}
            className="textarea-field"
            rows={3}
          />
          <button type="submit" className="btn btn-primary">
            ✨ Agregar Tarea
          </button>
        </form>
      </section>

      <section className="tasks-section">
        <h2>
          Mis Tareas ({tasks.filter(t => !t.completed).length} pendientes,{' '}
          {tasks.filter(t => t.completed).length} completadas)
        </h2>

        {loading ? (
          <p className="loading">Cargando tareas...</p>
        ) : tasks.length === 0 ? (
          <p className="empty-state">No hay tareas aún. ¡Crea una para comenzar!</p>
        ) : (
          <div className="tasks-list">
            {tasks.map((task) => (
              <div key={task.id} className={`task-card ${task.completed ? 'completed' : ''}`}>
                {editingId === task.id ? (
                  <div className="edit-form">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="input-field"
                    />
                    <textarea
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      className="textarea-field"
                      rows={2}
                    />
                    <div className="button-group">
                      <button
                        onClick={() => updateTask(task.id)}
                        className="btn btn-success"
                      >
                        ✅ Guardar
                      </button>
                      <button onClick={cancelEdit} className="btn btn-secondary">
                        ❌ Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="task-content">
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => toggleTaskComplete(task)}
                        className="task-checkbox"
                      />
                      <div className="task-text">
                        <h3 className="task-title">{task.title}</h3>
                        {task.description && (
                          <p className="task-description">{task.description}</p>
                        )}
                        <small className="task-date">
                          {new Date(task.created_at).toLocaleDateString('es-ES')}
                        </small>
                      </div>
                    </div>
                    <div className="task-actions">
                      <button
                        onClick={() => startEdit(task)}
                        className="btn btn-edit"
                        title="Editar tarea"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => deleteTask(task.id)}
                        className="btn btn-delete"
                        title="Eliminar tarea"
                      >
                        🗑️
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default App
