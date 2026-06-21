import { useCallback, useEffect, useMemo, useState } from 'react';
import { STATUS_ORDER, Task, TaskStatus } from '../types';
import {
  cancelTaskReminder,
  syncTaskReminder,
} from '../utils/notifications';

const STORAGE_KEY = 'ionic-todo-tasks';

function normalizeTask(task: Partial<Task> & Pick<Task, 'id' | 'title' | 'status'>, index: number): Task {
  return {
    id: task.id,
    title: task.title,
    status: task.status,
    reminderFrequency: task.reminderFrequency ?? null,
    reminderNote: task.reminderNote ?? '',
    sortOrder: task.sortOrder ?? index,
    pinned: task.pinned ?? false,
  };
}

function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Partial<Task>[];
    if (!Array.isArray(parsed)) return [];
    return parsed.map((task, index) =>
      normalizeTask(
        {
          id: task.id ?? crypto.randomUUID(),
          title: task.title ?? '',
          status: task.status ?? 'new',
          reminderFrequency: task.reminderFrequency,
          reminderNote: task.reminderNote,
          sortOrder: task.sortOrder,
          pinned: task.pinned,
        },
        index
      )
    );
  } catch {
    return [];
  }
}

function saveTasks(tasks: Task[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

export function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    const statusDiff = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
    if (statusDiff !== 0) return statusDiff;
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return a.sortOrder - b.sortOrder;
  });
}

function moveItem<T>(items: T[], from: number, to: number): T[] {
  const next = [...items];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

function applySortOrders(tasks: Task[]): Task[] {
  const counters: Record<TaskStatus, number> = {
    new: 0,
    in_progress: 0,
    done: 0,
  };
  const orderById = new Map<string, number>();

  for (const task of tasks) {
    orderById.set(task.id, counters[task.status]++);
  }

  return tasks.map((task) => ({
    ...task,
    sortOrder: orderById.get(task.id) ?? task.sortOrder,
  }));
}

export function useTodos() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const sortedTasks = useMemo(() => sortTasks(tasks), [tasks]);

  const addTask = useCallback((title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    setTasks((prev) => {
      const newTasks = prev.filter((t) => t.status === 'new');
      const maxOrder = newTasks.reduce((max, t) => Math.max(max, t.sortOrder), -1);
      const task: Task = {
        id: crypto.randomUUID(),
        title: trimmed,
        status: 'new',
        reminderFrequency: null,
        reminderNote: '',
        sortOrder: maxOrder + 1,
        pinned: false,
      };
      return [...prev, task];
    });
  }, []);

  const updateTask = useCallback((id: string, patch: Partial<Task>) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...patch } : t))
    );
  }, []);

  const setStatus = useCallback((id: string, status: TaskStatus) => {
    setTasks((prev) => {
      const task = prev.find((t) => t.id === id);
      if (!task || task.status === status) return prev;

      const group = prev.filter((t) => t.status === status);
      const maxOrder = group.reduce((max, t) => Math.max(max, t.sortOrder), -1);

      const next = prev.map((t) =>
        t.id === id
          ? { ...t, status, sortOrder: maxOrder + 1, pinned: false }
          : t
      );
      const updated = next.find((t) => t.id === id);
      if (updated) {
        syncTaskReminder(updated);
      }
      return next;
    });
  }, []);

  const deleteTask = useCallback((id: string) => {
    cancelTaskReminder(id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const reorderTasks = useCallback((from: number, to: number) => {
    setTasks((prev) => {
      const sorted = sortTasks(prev);
      const reordered = moveItem(sorted, from, to);
      const withOrders = applySortOrders(reordered);
      const byId = new Map(withOrders.map((t) => [t.id, t]));
      return prev.map((t) => byId.get(t.id) ?? t);
    });
  }, []);

  const pinToTop = useCallback((id: string) => {
    setTasks((prev) => {
      const task = prev.find((t) => t.id === id);
      if (!task) return prev;

      if (task.pinned) {
        return prev.map((t) =>
          t.id === id ? { ...t, pinned: false } : t
        );
      }

      const group = sortTasks(prev).filter((t) => t.status === task.status);
      const others = group.filter((t) => t.id !== id);
      const orderById = new Map<string, number>();
      orderById.set(id, 0);
      others.forEach((t, index) => orderById.set(t.id, index + 1));

      return prev.map((t) => {
        if (t.status !== task.status) return t;
        if (t.id === id) {
          return { ...t, pinned: true, sortOrder: 0 };
        }
        return { ...t, sortOrder: orderById.get(t.id) ?? t.sortOrder };
      });
    });
  }, []);

  const clearDone = useCallback(() => {
    setTasks((prev) => {
      prev.filter((t) => t.status === 'done').forEach((t) => cancelTaskReminder(t.id));
      return prev.filter((t) => t.status !== 'done');
    });
  }, []);

  const clearAll = useCallback(() => {
    setTasks((prev) => {
      prev.forEach((t) => cancelTaskReminder(t.id));
      return [];
    });
  }, []);

  const getTask = useCallback(
    (id: string) => tasks.find((t) => t.id === id),
    [tasks]
  );

  return {
    tasks: sortedTasks,
    addTask,
    updateTask,
    setStatus,
    deleteTask,
    reorderTasks,
    pinToTop,
    clearDone,
    clearAll,
    getTask,
  };
}
