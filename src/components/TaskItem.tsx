import {
  IonIcon,
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonLabel,
  IonReorder,
} from '@ionic/react';
import {
  checkmarkCircle,
  pin,
  playCircle,
  trash,
} from 'ionicons/icons';
import { STATUS_BG, STATUS_LABEL, Task } from '../types';

interface TaskItemProps {
  task: Task;
  onOpen: (id: string) => void;
  onSetStatus: (id: string, status: 'in_progress' | 'done') => void;
  onPin: (id: string) => void;
  onDelete: (id: string) => void;
}

export function TaskItem({
  task,
  onOpen,
  onSetStatus,
  onPin,
  onDelete,
}: TaskItemProps) {
  return (
    <IonItemSliding>
      <IonItem
        button
        detail={false}
        onClick={() => onOpen(task.id)}
        style={{
          '--background': STATUS_BG[task.status],
          marginBottom: '4px',
        }}
      >
        <IonReorder slot="start" />
        <IonLabel>
          {task.pinned && (
            <IonIcon icon={pin} className="task-pin-indicator" aria-hidden="true" />
          )}
          {task.title}
        </IonLabel>
        <span slot="end" className="status-badge">
          {STATUS_LABEL[task.status]}
        </span>
      </IonItem>
      <IonItemOptions side="end">
        <IonItemOption
          color="warning"
          onClick={(e) => {
            e.stopPropagation();
            onSetStatus(task.id, 'in_progress');
          }}
        >
          <IonIcon slot="icon-only" icon={playCircle} />
        </IonItemOption>
        <IonItemOption
          color="success"
          onClick={(e) => {
            e.stopPropagation();
            onSetStatus(task.id, 'done');
          }}
        >
          <IonIcon slot="icon-only" icon={checkmarkCircle} />
        </IonItemOption>
        <IonItemOption
          color="primary"
          onClick={(e) => {
            e.stopPropagation();
            onPin(task.id);
          }}
        >
          <IonIcon slot="icon-only" icon={pin} />
        </IonItemOption>
        <IonItemOption
          color="danger"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(task.id);
          }}
        >
          <IonIcon slot="icon-only" icon={trash} />
        </IonItemOption>
      </IonItemOptions>
    </IonItemSliding>
  );
}
