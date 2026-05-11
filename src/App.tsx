import { useEffect, useState } from 'react'
import { createTodo, deleteTodo, fetchTodos, updateTodo } from './api/todos'
import type { Todo } from './types/todo'
import './App.css'

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [newTitle, setNewTitle] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editDraft, setEditDraft] = useState('')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const list = await fetchTodos()
        if (!cancelled) setTodos(list)
      } catch (e) {
        if (!cancelled)
          setError(e instanceof Error ? e.message : '목록을 불러오지 못했습니다')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    const title = newTitle.trim()
    if (!title || submitting) return
    setSubmitting(true)
    setError(null)
    try {
      const todo = await createTodo(title)
      setTodos((prev) => [todo, ...prev])
      setNewTitle('')
    } catch (err) {
      setError(err instanceof Error ? err.message : '추가에 실패했습니다')
    } finally {
      setSubmitting(false)
    }
  }

  function startEdit(todo: Todo) {
    setEditingId(todo._id)
    setEditDraft(todo.title)
  }

  function cancelEdit() {
    setEditingId(null)
    setEditDraft('')
  }

  async function saveEdit(id: string) {
    const title = editDraft.trim()
    if (!title) {
      setError('제목을 입력해 주세요')
      return
    }
    setError(null)
    try {
      const updated = await updateTodo(id, title)
      setTodos((prev) => prev.map((t) => (t._id === id ? updated : t)))
      cancelEdit()
    } catch (err) {
      setError(err instanceof Error ? err.message : '수정에 실패했습니다')
    }
  }

  async function handleDelete(id: string) {
    setError(null)
    try {
      await deleteTodo(id)
      setTodos((prev) => prev.filter((t) => t._id !== id))
      if (editingId === id) cancelEdit()
    } catch (err) {
      setError(err instanceof Error ? err.message : '삭제에 실패했습니다')
    }
  }

  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">To do list</h1>
      </header>

      <form className="composer" onSubmit={handleAdd}>
        <label className="composer__label" htmlFor="new-todo">
          Add new
        </label>
        <div className="composer__row">
          <input
            id="new-todo"
            className="composer__input"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="무엇을 하시겠어요?"
            autoComplete="off"
            disabled={submitting}
          />
          <button className="btn btn--primary" type="submit" disabled={submitting || !newTitle.trim()}>
            추가
          </button>
        </div>
      </form>

      {error ? (
        <div className="banner banner--error" role="alert">
          {error}
        </div>
      ) : null}

      <section className="list-section" aria-busy={loading}>
        {loading ? (
          <p className="list-placeholder">불러오는 중…</p>
        ) : todos.length === 0 ? (
          <p className="list-placeholder">아직 할 일이 없습니다. 위에서 하나 추가해 보세요.</p>
        ) : (
          <ul className="todo-list">
            {todos.map((todo) => (
              <li key={todo._id} className="todo-item">
                {editingId === todo._id ? (
                  <div className="todo-item__edit">
                    <input
                      className="todo-item__input"
                      value={editDraft}
                      onChange={(e) => setEditDraft(e.target.value)}
                      aria-label="할 일 제목 수정"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') cancelEdit()
                        if (e.key === 'Enter') void saveEdit(todo._id)
                      }}
                    />
                    <div className="todo-item__actions">
                      <button type="button" className="btn btn--primary btn--sm" onClick={() => void saveEdit(todo._id)}>
                        저장
                      </button>
                      <button type="button" className="btn btn--ghost btn--sm" onClick={cancelEdit}>
                        취소
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <span className="todo-item__title">{todo.title}</span>
                    <div className="todo-item__actions">
                      <button type="button" className="btn btn--ghost btn--sm" onClick={() => startEdit(todo)}>
                        수정
                      </button>
                      <button type="button" className="btn btn--danger btn--sm" onClick={() => void handleDelete(todo._id)}>
                        삭제
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
