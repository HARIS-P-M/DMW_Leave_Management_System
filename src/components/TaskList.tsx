import React, { useState, useEffect } from 'react';
import {
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonBadge,
  IonButton,
  IonSpinner,
  IonItem,
  IonLabel,
  IonSelect,
  IonSelectOption,
  IonChip,
  IonIcon,
  IonProgressBar,
} from '@ionic/react';
import { getAllTasks, getMyTasks } from '../api/taskService';
import { Task } from '../types';
import { useAuth } from '../context/AuthContext';
import { calendarOutline, personOutline, timeOutline } from 'ionicons/icons';
import './TaskList.css';

interface TaskListProps {
  onTaskClick: (task: Task) => void;
  showMyTasks?: boolean;
}

const TaskList: React.FC<TaskListProps> = ({ onTaskClick, showMyTasks = false }) => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('');

  useEffect(() => {
    fetchTasks();
  }, [statusFilter, showMyTasks]);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const data = showMyTasks
        ? await getMyTasks(statusFilter || undefined)
        : await getAllTasks(statusFilter ? { status: statusFilter } : undefined);
      setTasks(data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'danger';
      case 'high':
        return 'warning';
      case 'medium':
        return 'primary';
      default:
        return 'medium';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'warning';
      case 'in-progress':
        return 'primary';
      case 'on-hold':
        return 'medium';
      case 'completed':
        return 'success';
      case 'cancelled':
        return 'danger';
      default:
        return 'medium';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const isOverdue = (deadline: string, status: string) => {
    return new Date(deadline) < new Date() && status !== 'completed' && status !== 'cancelled';
  };

  if (loading) {
    return (
      <div className="spinner-container">
        <IonSpinner name="crescent" />
      </div>
    );
  }

  return (
    <div className="task-list">
      <IonCard>
        <IonCardHeader>
          <IonCardTitle>{showMyTasks ? 'My Tasks' : 'All Tasks'}</IonCardTitle>
        </IonCardHeader>
        <IonCardContent>
          <IonItem>
            <IonLabel>Filter by Status</IonLabel>
            <IonSelect
              value={statusFilter}
              onIonChange={(e) => setStatusFilter(e.detail.value)}
              placeholder="All"
            >
              <IonSelectOption value="">All</IonSelectOption>
              <IonSelectOption value="pending">Pending</IonSelectOption>
              <IonSelectOption value="in-progress">In Progress</IonSelectOption>
              <IonSelectOption value="on-hold">On Hold</IonSelectOption>
              <IonSelectOption value="completed">Completed</IonSelectOption>
            </IonSelect>
          </IonItem>

          {tasks.length === 0 ? (
            <div className="no-tasks">
              <p>No tasks found</p>
            </div>
          ) : (
            <div className="tasks-grid">
              {tasks.map((task) => (
                <IonCard key={task._id} className="task-card">
                  <IonCardHeader>
                    <div className="task-header">
                      <IonCardTitle className="task-number">
                        {task.taskNumber}
                      </IonCardTitle>
                      <div className="task-badges">
                        <IonBadge color={getPriorityColor(task.priority)}>
                          {task.priority}
                        </IonBadge>
                        {task.isOverdue && (
                          <IonBadge color="danger">Overdue</IonBadge>
                        )}
                      </div>
                    </div>
                  </IonCardHeader>
                  <IonCardContent>
                    <h3 className="task-title">{task.title}</h3>
                    <p className="task-description">{task.description}</p>

                    <div className="task-meta">
                      <div className="task-info-item">
                        <IonIcon icon={personOutline} />
                        <span>
                          {showMyTasks
                            ? `By: ${task.assignedByName}`
                            : `To: ${task.assignedToName}`}
                        </span>
                      </div>
                      <div className="task-info-item">
                        <IonIcon icon={calendarOutline} />
                        <span className={isOverdue(task.deadline, task.status) ? 'overdue-date' : ''}>
                          {formatDate(task.deadline)}
                        </span>
                      </div>
                    </div>

                    <div className="task-progress">
                      <div className="progress-label">
                        <span>Progress</span>
                        <span>{task.progressPercentage}%</span>
                      </div>
                      <IonProgressBar value={task.progressPercentage / 100} />
                    </div>

                    <div className="task-footer">
                      <IonChip color={getStatusColor(task.status)}>
                        {task.status.replace('-', ' ')}
                      </IonChip>
                      <IonButton size="small" onClick={() => onTaskClick(task)}>
                        View Details
                      </IonButton>
                    </div>
                  </IonCardContent>
                </IonCard>
              ))}
            </div>
          )}
        </IonCardContent>
      </IonCard>
    </div>
  );
};

export default TaskList;
