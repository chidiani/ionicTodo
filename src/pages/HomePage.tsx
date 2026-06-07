import {
  IonAlert,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonList,
  IonPage,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { add } from 'ionicons/icons';
import { useState } from 'react';
import { TaskItem } from '../components/TaskItem';
import { useTodoContext } from '../context/TodoContext';

interface HomePageProps {
  onOpenTask: (id: string) => void;
}

export function HomePage({ onOpenTask }: HomePageProps) {
  const { tasks, addTask, setStatus, deleteTask, clearDone, clearAll } =
    useTodoContext();
  const [input, setInput] = useState('');
  const [alert, setAlert] = useState<
    | { kind: 'delete'; taskId: string }
    | { kind: 'clearDone' }
    | { kind: 'clearAll' }
    | null
  >(null);

  const handleAdd = () => {
    addTask(input);
    setInput('');
  };

  const confirmDelete = (taskId: string) => {
    setAlert({ kind: 'delete', taskId });
  };

  const handleAlertConfirm = () => {
    if (!alert) return;
    if (alert.kind === 'delete') {
      deleteTask(alert.taskId);
    } else if (alert.kind === 'clearDone') {
      clearDone();
    } else if (alert.kind === 'clearAll') {
      clearAll();
    }
    setAlert(null);
  };

  const alertMessage =
    alert?.kind === 'delete'
      ? 'Are you sure you want to delete this task?'
      : alert?.kind === 'clearDone'
        ? 'Clear all completed tasks?'
        : alert?.kind === 'clearAll'
          ? 'Clear every task? This cannot be undone.'
          : '';

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar mode="ios">
          <IonButtons slot="end">
            <IonButton
              fill="clear"
              size="small"
              onClick={() => setAlert({ kind: 'clearDone' })}
            >
              Clear Done
            </IonButton>
            <IonButton
              fill="clear"
              size="small"
              color="danger"
              onClick={() => setAlert({ kind: 'clearAll' })}
            >
              Clear All
            </IonButton>
          </IonButtons>
          <IonTitle className="toolbar-title-centered">TooDoo</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <IonItem>
          <IonInput
            placeholder="Enter a new task"
            value={input}
            onIonInput={(e) => setInput(e.detail.value ?? '')}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAdd();
            }}
          />
          <IonButton slot="end" fill="clear" onClick={handleAdd}>
            <IonIcon icon={add} />
          </IonButton>
        </IonItem>

        <IonList lines="none">
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onOpen={onOpenTask}
              onSetStatus={(id, status) => setStatus(id, status)}
              onDelete={confirmDelete}
            />
          ))}
        </IonList>

        {tasks.length === 0 && (
          <p className="empty-hint">No tasks yet. Add one above.</p>
        )}
      </IonContent>

      <IonAlert
        isOpen={alert !== null}
        onDidDismiss={() => setAlert(null)}
        header="Confirm"
        message={alertMessage}
        buttons={[
          { text: 'Cancel', role: 'cancel' },
          {
            text: 'OK',
            handler: () => {
              handleAlertConfirm();
              return true;
            },
          },
        ]}
      />
    </IonPage>
  );
}
