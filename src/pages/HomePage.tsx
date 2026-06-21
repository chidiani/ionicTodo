import {
  IonAlert,
  IonButton,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonList,
  IonPage,
  IonReorderGroup,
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
  const { tasks, addTask, setStatus, deleteTask, reorderTasks, pinToTop, clearDone, clearAll } =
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
          <IonReorderGroup
            disabled={false}
            onIonReorderEnd={(event) => {
              reorderTasks(event.detail.from, event.detail.to);
              event.detail.complete();
            }}
          >
            {tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onOpen={onOpenTask}
                onSetStatus={(id, status) => setStatus(id, status)}
                onPin={pinToTop}
                onDelete={confirmDelete}
              />
            ))}
          </IonReorderGroup>
        </IonList>

        {tasks.length === 0 && (
          <p className="empty-hint">No tasks yet. Add one above.</p>
        )}
      </IonContent>

      <IonFooter>
        <IonToolbar>
          <div className="clear-actions">
            <IonButton
              expand="block"
              fill="outline"
              onClick={() => setAlert({ kind: 'clearDone' })}
            >
              Clear Done
            </IonButton>
            <IonButton
              expand="block"
              color="danger"
              fill="outline"
              onClick={() => setAlert({ kind: 'clearAll' })}
            >
              Clear All
            </IonButton>
          </div>
        </IonToolbar>
      </IonFooter>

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
