import { Capacitor } from '@capacitor/core';
import {
  LocalNotificationSchema,
  LocalNotifications,
} from '@capacitor/local-notifications';
import { Task } from '../types';

const CHANNEL_ID = 'toodoo-reminders';

function taskNotificationId(taskId: string): number {
  let hash = 0;
  for (let i = 0; i < taskId.length; i++) {
    hash = (hash << 5) - hash + taskId.charCodeAt(i);
    hash |= 0;
  }
  return (Math.abs(hash) % 2147483645) + 1;
}

function buildNotification(task: Task): LocalNotificationSchema | null {
  if (!task.reminderFrequency || task.status === 'done') {
    return null;
  }

  const body =
    task.reminderNote.trim() || `Reminder for: ${task.title}`;
  const now = new Date();
  const schedule =
    task.reminderFrequency === 'hourly'
      ? {
          every: 'hour' as const,
          allowWhileIdle: true,
        }
      : {
          on: {
            hour: now.getHours(),
            minute: now.getMinutes(),
          },
          every: 'day' as const,
          allowWhileIdle: true,
        };

  return {
    id: taskNotificationId(task.id),
    title: 'TooDoo',
    body,
    channelId: CHANNEL_ID,
    schedule,
    extra: { taskId: task.id },
  };
}

async function cancelAllPending(): Promise<void> {
  const { notifications } = await LocalNotifications.getPending();
  if (notifications.length === 0) {
    return;
  }

  await LocalNotifications.cancel({
    notifications: notifications.map((n) => ({ id: n.id })),
  });
}

export async function ensureNotificationPermissions(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) {
    return false;
  }

  await LocalNotifications.createChannel({
    id: CHANNEL_ID,
    name: 'Task reminders',
    description: 'Hourly and daily task reminders',
    importance: 5,
    vibration: true,
  });

  const { display } = await LocalNotifications.checkPermissions();
  if (display === 'granted') {
    return true;
  }

  const { display: afterRequest } = await LocalNotifications.requestPermissions();
  return afterRequest === 'granted';
}

export async function cancelTaskReminder(taskId: string): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    return;
  }

  await LocalNotifications.cancel({
    notifications: [{ id: taskNotificationId(taskId) }],
  });
}

export async function syncTaskReminder(task: Task): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) {
    return false;
  }

  const granted = await ensureNotificationPermissions();
  if (!granted) {
    return false;
  }

  await cancelTaskReminder(task.id);

  const notification = buildNotification(task);
  if (!notification) {
    return true;
  }

  await LocalNotifications.schedule({ notifications: [notification] });
  return true;
}

export async function syncAllTaskReminders(tasks: Task[]): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) {
    return false;
  }

  const granted = await ensureNotificationPermissions();
  if (!granted) {
    return false;
  }

  await cancelAllPending();

  const notifications = tasks
    .map(buildNotification)
    .filter((n): n is LocalNotificationSchema => n !== null);

  if (notifications.length > 0) {
    await LocalNotifications.schedule({ notifications });
  }

  return true;
}
