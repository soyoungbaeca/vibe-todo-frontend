import type { Todo } from '../types/todo'

/** 값이 없거나 공백이면: 개발은 프록시(`/todos` → localhost:5000), 프로덕션은 localhost:5000. 그 외는 `.env`의 VITE_API_URL 사용 */
const envOrigin = import.meta.env.VITE_API_URL?.trim()
const API_ORIGIN = (
  envOrigin || (import.meta.env.DEV ? '' : 'http://localhost:5000')
).replace(/\/$/, '')

const BASE = `${API_ORIGIN}/todos`

async function parseBody(res: Response): Promise<unknown> {
  const text = await res.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

export async function fetchTodos(): Promise<Todo[]> {
  const res = await fetch(BASE)
  if (!res.ok) {
    const body = await parseBody(res)
    const msg =
      typeof body === 'object' && body !== null && 'message' in body
        ? String((body as { message: unknown }).message)
        : res.statusText
    throw new Error(msg || '할 일 목록을 불러오지 못했습니다')
  }
  return res.json() as Promise<Todo[]>
}

export async function createTodo(title: string): Promise<Todo> {
  const res = await fetch(BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  })
  const body = await parseBody(res)
  if (!res.ok) {
    const msg =
      typeof body === 'object' && body !== null && 'message' in body
        ? String((body as { message: unknown }).message)
        : res.statusText
    throw new Error(msg || '할 일을 추가하지 못했습니다')
  }
  return body as Todo
}

export async function updateTodo(id: string, title: string): Promise<Todo> {
  const res = await fetch(`${BASE}/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  })
  const body = await parseBody(res)
  if (!res.ok) {
    const msg =
      typeof body === 'object' && body !== null && 'message' in body
        ? String((body as { message: unknown }).message)
        : res.statusText
    throw new Error(msg || '할 일을 수정하지 못했습니다')
  }
  return body as Todo
}

export async function deleteTodo(id: string): Promise<void> {
  const res = await fetch(`${BASE}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
  if (res.status === 204) return
  const body = await parseBody(res)
  const msg =
    typeof body === 'object' && body !== null && 'message' in body
      ? String((body as { message: unknown }).message)
      : res.statusText
  throw new Error(msg || '할 일을 삭제하지 못했습니다')
}
