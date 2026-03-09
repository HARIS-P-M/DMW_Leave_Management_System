import React, { useState, useEffect } from 'react';
import {
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonButton,
  IonInput,
  IonTextarea,
  IonSelect,
  IonSelectOption,
  IonLabel,
  IonItem,
  IonSpinner,
  IonToast,
  IonDatetime,
  IonModal,
} from '@ionic/react';
import { createTask } from '../api/taskService';
import { employeeService } from '../api/employeeService';
import { CreateTaskData } from '../types';
import { useAuth } from '../context/AuthContext';
import './CreateTask.css';

interface CreateTaskProps {
  onTaskCreated: () => void;
}

const CreateTask: React.FC<CreateTaskProps> = ({ onTaskCreated }) => {
  const { user } = useAuth();
  const [employees, setEmployees] = useState<any[]>([]);
  const [formData, setFormData] = useState<CreateTaskData>({
    title: '',
    description: '',
    assignedTo: '',
    deadline: '',
    priority: 'medium',
    category: 'other',
    estimatedHours: undefined,
  });
  const [loading, setLoading] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    if (user?.role === 'hr') {
      fetchEmployees();
    }
  }, [user]);

  const fetchEmployees = async () => {
    try {
      const data = await employeeService.getAllEmployees();
      setEmployees(data);
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await createTask(formData);
      setToastMessage('Task created successfully!');
      setShowToast(true);
      
      // Reset form
      setFormData({
        title: '',
        description: '',
        assignedTo: '',
        deadline: '',
        priority: 'medium',
        category: 'other',
        estimatedHours: undefined,
      });

      onTaskCreated();
    } catch (error: any) {
      setToastMessage(error.response?.data?.message || 'Failed to create task');
      setShowToast(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <IonCard>
        <IonCardHeader>
          <IonCardTitle>Create New Task</IonCardTitle>
        </IonCardHeader>
        <IonCardContent>
          <form onSubmit={handleSubmit}>
            <IonItem>
              <IonLabel position="stacked">Task Title *</IonLabel>
              <IonInput
                value={formData.title}
                onIonChange={(e) =>
                  setFormData({ ...formData, title: e.detail.value! })
                }
                required
                placeholder="Enter task title"
              />
            </IonItem>

            <IonItem>
              <IonLabel position="stacked">Description *</IonLabel>
              <IonTextarea
                value={formData.description}
                onIonChange={(e) =>
                  setFormData({ ...formData, description: e.detail.value! })
                }
                required
                rows={4}
                placeholder="Detailed task description..."
              />
            </IonItem>

            <IonItem>
              <IonLabel position="stacked">Assign To *</IonLabel>
              <IonSelect
                value={formData.assignedTo}
                onIonChange={(e) =>
                  setFormData({ ...formData, assignedTo: e.detail.value })
                }
                placeholder="Select employee"
              >
                {employees.map((emp) => (
                  <IonSelectOption key={emp._id} value={emp._id}>
                    {emp.name} ({emp.employeeId}) - {emp.designation}
                  </IonSelectOption>
                ))}
              </IonSelect>
            </IonItem>

            <IonItem>
              <IonLabel position="stacked">Deadline *</IonLabel>
              <IonInput
                value={formData.deadline ? new Date(formData.deadline).toLocaleDateString() : ''}
                onClick={() => setShowDatePicker(true)}
                placeholder="Select deadline"
                readonly
              />
            </IonItem>

            <IonItem>
              <IonLabel position="stacked">Priority</IonLabel>
              <IonSelect
                value={formData.priority}
                onIonChange={(e) =>
                  setFormData({ ...formData, priority: e.detail.value })
                }
              >
                <IonSelectOption value="low">Low</IonSelectOption>
                <IonSelectOption value="medium">Medium</IonSelectOption>
                <IonSelectOption value="high">High</IonSelectOption>
                <IonSelectOption value="urgent">Urgent</IonSelectOption>
              </IonSelect>
            </IonItem>

            <IonItem>
              <IonLabel position="stacked">Category</IonLabel>
              <IonSelect
                value={formData.category}
                onIonChange={(e) =>
                  setFormData({ ...formData, category: e.detail.value })
                }
              >
                <IonSelectOption value="maintenance">Maintenance</IonSelectOption>
                <IonSelectOption value="installation">Installation</IonSelectOption>
                <IonSelectOption value="repair">Repair</IonSelectOption>
                <IonSelectOption value="inspection">Inspection</IonSelectOption>
                <IonSelectOption value="training">Training</IonSelectOption>
                <IonSelectOption value="documentation">Documentation</IonSelectOption>
                <IonSelectOption value="other">Other</IonSelectOption>
              </IonSelect>
            </IonItem>

            <IonItem>
              <IonLabel position="stacked">Estimated Hours</IonLabel>
              <IonInput
                type="number"
                value={formData.estimatedHours}
                onIonChange={(e) =>
                  setFormData({ ...formData, estimatedHours: parseInt(e.detail.value!) })
                }
                placeholder="Enter estimated hours"
              />
            </IonItem>

            <IonButton expand="block" type="submit" disabled={loading} className="ion-margin-top">
              {loading ? <IonSpinner name="crescent" /> : 'Create Task'}
            </IonButton>
          </form>
        </IonCardContent>
      </IonCard>

      <IonModal isOpen={showDatePicker} onDidDismiss={() => setShowDatePicker(false)}>
        <IonDatetime
          presentation="date"
          onIonChange={(e) => {
            setFormData({ ...formData, deadline: e.detail.value as string });
            setShowDatePicker(false);
          }}
          min={new Date().toISOString()}
        />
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

export default CreateTask;
