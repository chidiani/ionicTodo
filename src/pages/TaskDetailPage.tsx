import {
  IonAlert,
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonPage,
  IonRadio,
  IonRadioGroup,
  IonSegment,
  IonSegmentButton,
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { useTodoContext } from '../context/TodoContext';
import { ReminderFrequency, TaskStatus } from '../types';
import { syncTaskReminder } from '../utils/notifications';

interface TaskDetailPageProps {
  taskId: string;
  onBack: () => void;
}

export function TaskDetailPage({ taskId, onBack }: TaskDetailPageProps) {
  const { getTask, updateTask, setStatus, deleteTask } = useTodoContext();
  const task = getTask(taskId);
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const [permissionHint, setPermissionHint] = useState('');

  if (!task) {
    return (
      <IonPage>
        <IonHeader>
          <IonToolbar>
            <IonButtons slot="start">
              <IonBackButton defaultHref="/home" />
            </IonButtons>
            <IonTitle>Task</IonTitle>
          </IonToolbar>
        </IonHeader>
        <IonContent className="ion-padding">
          <p>Task not found.</p>
          <IonButton onClick={onBack}>Back to list</IonButton>
        </IonContent>
      </IonPage>
    );
  }

  const handleDelete = () => {
    deleteTask(taskId);
    onBack();
  };

  const applyReminder = async (frequency: ReminderFrequency) => {
    updateTask(taskId, { reminderFrequency: frequency });
    const updated = { ...task, reminderFrequency: frequency };
    const ok = await syncTaskReminder(updated);
    if (!ok && Capacitor.isNativePlatform() && frequency) {
      setPermissionHint(
        'Notifications are disabled. Open Settings → Apps → TooDoo → Notifications and allow them.'
      );
    } else {
      setPermissionHint('');
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/home" />
          </IonButtons>
          <IonTitle>{task.title}</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <IonItem lines="none">
          <IonLabel position="stacked">Reminder note</IonLabel>
          <IonTextarea
            placeholder="What should this reminder say?"
            value={task.reminderNote}
            onIonInput={(e) =>
              updateTask(taskId, { reminderNote: e.detail.value ?? '' })
            }
            onIonBlur={() => {
              const current = getTask(taskId);
              if (current) {
                syncTaskReminder(current);
              }
            }}
            autoGrow
          />
        </IonItem>
        {permissionHint && (
          <p className="permission-hint">{permissionHint}</p>
        )}

        <IonItem lines="none">
          <IonLabel>Reminder frequency</IonLabel>
        </IonItem>
        <IonRadioGroup
          value={task.reminderFrequency ?? ''}
          onIonChange={(e) => {
            const val = e.detail.value;
            const frequency: ReminderFrequency =
              val === 'hourly' || val === 'daily' ? val : null;
            applyReminder(frequency);
          }}
        >
          <IonItem>
            <IonRadio slot="start" value="hourly" />
            <IonLabel>Hourly</IonLabel>
          </IonItem>
          <IonItem>
            <IonRadio slot="start" value="daily" />
            <IonLabel>Daily</IonLabel>
          </IonItem>
          <IonItem>
            <IonRadio slot="start" value="" />
            <IonLabel>None</IonLabel>
          </IonItem>
        </IonRadioGroup>

        <IonItem lines="none" className="status-section">
          <IonLabel>Status</IonLabel>
        </IonItem>
        <IonSegment
          value={
            task.status === 'in_progress' || task.status === 'done'
              ? task.status
              : undefined
          }
          onIonChange={(e) => {
            const val = e.detail.value as TaskStatus;
            if (val === 'in_progress' || val === 'done') {
              setStatus(taskId, val);
            }
          }}
        >
          <IonSegmentButton value="in_progress">
            <IonLabel>In Progress</IonLabel>
          </IonSegmentButton>
          <IonSegmentButton value="done">
            <IonLabel>Done</IonLabel>
          </IonSegmentButton>
        </IonSegment>

        <IonButton
          expand="block"
          color="danger"
          className="delete-btn"
          onClick={() => setShowDeleteAlert(true)}
        >
          Delete Task
        </IonButton>
      </IonContent>

      <IonAlert
        isOpen={showDeleteAlert}
        onDidDismiss={() => setShowDeleteAlert(false)}
        header="Delete task"
        message="Are you sure you want to delete this task?"
        buttons={[
          { text: 'Cancel', role: 'cancel' },
          { text: 'Delete', role: 'destructive', handler: handleDelete },
        ]}
      />
    </IonPage>
  );
}
