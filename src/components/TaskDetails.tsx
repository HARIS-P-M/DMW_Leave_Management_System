import React, { useState } from 'react';
import {
  IonModal,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonBadge,
  IonText,
  IonItem,
  IonLabel,
  IonTextarea,
  IonInput,
  IonProgressBar,
  IonIcon,
  IonToast,
  IonSpinner,
} from '@ionic/react';
import { Task } from '../types';
import { addProgressUpdate, addComment, updateTask } from '../api/taskService';
import { useAuth } from '../context/AuthContext';
import { calendarOutline, personOutline, timeOutline, chatbubbleOutline } from 'ionicons/icons';
import './TaskDetails.css';

interface TaskDetailsProps {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: () => void;
}

const TaskDetails: React.FC<TaskDetailsProps> = ({ task, isOpen, onClose, onUpdate }) => {
  const { user } = useAuth();
  const [progressText, setProgressText] = useState('');
  const [progressPercentage, setProgressPercentage] = useState<number>(0);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  if (!task) return null;

  const isAssignedToMe = task.assignedTo === user?._id || (typeof task.assignedTo === 'object' && task.assignedTo._id === user?._id);
  const canUpdateProgress = isAssignedToMe || user?.role === 'hr';

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleAddProgress = async () => {
    if (!progressText.trim()) {
      setToastMessage('Please enter progress update');
      setShowToast(true);
      return;
    }

    setLoading(true);
    try {
      await addProgressUpdate(task._id, {
        updateText: progressText,
        progressPercentage: progressPercentage || task.progressPercentage,
      });
      setProgressText('');
      setProgressPercentage(0);
      setToastMessage('Progress updated successfully');
      setShowToast(true);
      onUpdate();
    } catch (error: any) {
      setToastMessage(error.response?.data?.message || 'Failed to add progress');
      setShowToast(true);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!commentText.trim()) {
      setToastMessage('Please enter a comment');
      setShowToast(true);
      return;
    }

    setLoading(true);
    try {
      await addComment(task._id, commentText);
      setCommentText('');
      setToastMessage('Comment added successfully');
      setShowToast(true);
      onUpdate();
    } catch (error: any) {
      setToastMessage(error.response?.data?.message || 'Failed to add comment');
      setShowToast(true);
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'danger';
      case 'high': return 'warning';
      case 'medium': return 'primary';
      default: return 'medium';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'in-progress': return 'primary';
      case 'on-hold': return 'medium';
      case 'completed': return 'success';
      case 'cancelled': return 'danger';
      default: return 'medium';
    }
  };

  return (
    <>
      <IonModal isOpen={isOpen} onDidDismiss={onClose}>
        <IonHeader>
          <IonToolbar>
            <IonTitle>Task Details</IonTitle>
            <IonButtons slot="end">
              <IonButton onClick={onClose}>Close</IonButton>
            </IonButtons>
          </IonToolbar>
        </IonHeader>
        <IonContent className="ion-padding task-details-content">
          <div className="task-details">
            <div className="task-header-section">
              <h1>{task.taskNumber}</h1>
              <div className="badges-group">
                <IonBadge color={getStatusColor(task.status)}>
                  {task.status.replace('-', ' ')}
                </IonBadge>
                <IonBadge color={getPriorityColor(task.priority)}>
                  {task.priority}
                </IonBadge>
                {task.isOverdue && <IonBadge color="danger">Overdue</IonBadge>}
              </div>
            </div>

            <h2>{task.title}</h2>
            <p className="task-description">{task.description}</p>

            <IonCard>
              <IonCardHeader>
                <IonCardTitle>Task Information</IonCardTitle>
              </IonCardHeader>
              <IonCardContent>
                <div className="info-grid">
                  <div className="info-item">
                    <IonIcon icon={personOutline} />
                    <div>
                      <small>Assigned To</small>
                      <p>{task.assignedToName}</p>
                    </div>
                  </div>
                  <div className="info-item">
                    <IonIcon icon={personOutline} />
                    <div>
                      <small>Assigned By</small>
                      <p>{task.assignedByName}</p>
                    </div>
                  </div>
                  <div className="info-item">
                    <IonIcon icon={calendarOutline} />
                    <div>
                      <small>Deadline</small>
                      <p>{formatDate(task.deadline)}</p>
                    </div>
                  </div>
                  <div className="info-item">
                    <IonIcon icon={timeOutline} />
                    <div>
                      <small>Created</small>
                      <p>{formatDate(task.createdAt)}</p>
                    </div>
                  </div>
                </div>
              </IonCardContent>
            </IonCard>

            <IonCard>
              <IonCardHeader>
                <IonCardTitle>Progress: {task.progressPercentage}%</IonCardTitle>
              </IonCardHeader>
              <IonCardContent>
                <IonProgressBar value={task.progressPercentage / 100} />

                {canUpdateProgress && (
                  <div className="progress-update-form">
                    <IonItem>
                      <IonLabel position="stacked">Update Progress</IonLabel>
                      <IonTextarea
                        value={progressText}
                        onIonChange={(e) => setProgressText(e.detail.value!)}
                        placeholder="Describe your progress..."
                        rows={3}
                      />
                    </IonItem>
                    <IonItem>
                      <IonLabel position="stacked">Progress Percentage</IonLabel>
                      <IonInput
                        type="number"
                        value={progressPercentage}
                        onIonChange={(e) => setProgressPercentage(parseInt(e.detail.value!) || 0)}
                        min="0"
                        max="100"
                        placeholder="0-100"
                      />
                    </IonItem>
                    <IonButton
                      expand="block"
                      onClick={handleAddProgress}
                      disabled={loading}
                      className="ion-margin-top"
                    >
                      {loading ? <IonSpinner name="crescent" /> : 'Submit Update'}
                    </IonButton>
                  </div>
                )}

                {task.progressUpdates && task.progressUpdates.length > 0 && (
                  <div className="progress-updates">
                    <h4>Progress History</h4>
                    {task.progressUpdates.slice().reverse().map((update, index) => (
                      <div key={index} className="progress-update-item">
                        <div className="update-header">
                          <strong>{update.updatedByName}</strong>
                          <IonBadge color="primary">{update.progressPercentage}%</IonBadge>
                        </div>
                        <p>{update.updateText}</p>
                        <small>{formatDateTime(update.updatedAt)}</small>
                      </div>
                    ))}
                  </div>
                )}
              </IonCardContent>
            </IonCard>

            <IonCard>
              <IonCardHeader>
                <IonCardTitle>
                  <IonIcon icon={chatbubbleOutline} /> Comments
                </IonCardTitle>
              </IonCardHeader>
              <IonCardContent>
                <div className="comment-form">
                  <IonItem>
                    <IonLabel position="stacked">Add Comment</IonLabel>
                    <IonTextarea
                      value={commentText}
                      onIonChange={(e) => setCommentText(e.detail.value!)}
                      placeholder="Write a comment..."
                      rows={3}
                    />
                  </IonItem>
                  <IonButton
                    expand="block"
                    onClick={handleAddComment}
                    disabled={loading}
                    className="ion-margin-top"
                  >
                    {loading ? <IonSpinner name="crescent" /> : 'Post Comment'}
                  </IonButton>
                </div>

                {task.comments && task.comments.length > 0 && (
                  <div className="comments-list">
                    {task.comments.slice().reverse().map((comment, index) => (
                      <div key={index} className="comment-item">
                        <strong>{comment.commentedByName}</strong>
                        <p>{comment.comment}</p>
                        <small>{formatDateTime(comment.commentedAt)}</small>
                      </div>
                    ))}
                  </div>
                )}
              </IonCardContent>
            </IonCard>
          </div>
        </IonContent>
      </IonModal>

      <IonToast
        isOpen={showToast}
        onDidDismiss={() => setShowToast(false)}
        message={toastMessage}
        duration={3000}
        position="top"
      />
    </>
  );
};

export default TaskDetails;
