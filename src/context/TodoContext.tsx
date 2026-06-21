import { createContext, ReactNode, useContext, useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { useTodos } from '../hooks/useTodos';
import { syncAllTaskReminders } from '../utils/notifications';

type TodoContextValue = ReturnType<typeof useTodos>;

const TodoContext = createContext<TodoContextValue | null>(null);

export function TodoProvider({ children }: { children: ReactNode }) {
  const value = useTodos();

  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      syncAllTaskReminders(value.tasks);
    }
  }, []);

  return <TodoContext.Provider value={value}>{children}</TodoContext.Provider>;
}

export function useTodoContext() {
  const ctx = useContext(TodoContext);
  if (!ctx) {
    throw new Error('useTodoContext must be used within TodoProvider');
  }
  return ctx;
}
