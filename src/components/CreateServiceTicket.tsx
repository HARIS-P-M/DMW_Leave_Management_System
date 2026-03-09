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
  IonIcon,
  IonChip,
} from '@ionic/react';
import { createServiceTicket } from '../api/serviceTicketService';
import { CreateServiceTicketData } from '../types';
import { cloudUploadOutline, closeCircle } from 'ionicons/icons';
import './CreateServiceTicket.css';

interface CreateServiceTicketProps {
  onTicketCreated: () => void;
}

const CreateServiceTicket: React.FC<CreateServiceTicketProps> = ({ onTicketCreated }) => {
  const [formData, setFormData] = useState<CreateServiceTicketData>({
    machineModel: '',
    machineSerialNumber: '',
    issueTitle: '',
    issueDescription: '',
    priority: 'medium',
  });
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      // Limit to 5 files
      if (selectedFiles.length + filesArray.length > 5) {
        setToastMessage('You can upload a maximum of 5 images');
        setShowToast(true);
        return;
      }
      setSelectedFiles([...selectedFiles, ...filesArray]);
    }
  };

  const removeFile = (indexToRemove: number) => {
    setSelectedFiles(selectedFiles.filter((_, index) => index !== indexToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('machineModel', formData.machineModel);
      formDataToSend.append('machineSerialNumber', formData.machineSerialNumber);
      formDataToSend.append('issueTitle', formData.issueTitle);
      formDataToSend.append('issueDescription', formData.issueDescription);
      formDataToSend.append('priority', formData.priority || 'medium');

      // Append images
      selectedFiles.forEach((file) => {
        formDataToSend.append('images', file);
      });

      await createServiceTicket(formDataToSend);
      setToastMessage('Service ticket created successfully!');
      setShowToast(true);
      
      // Reset form
      setFormData({
        machineModel: '',
        machineSerialNumber: '',
        issueTitle: '',
        issueDescription: '',
        priority: 'medium',
      });
      setSelectedFiles([]);

      onTicketCreated();
    } catch (error: any) {
      setToastMessage(error.response?.data?.message || 'Failed to create service ticket');
      setShowToast(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <IonCard>
        <IonCardHeader>
          <IonCardTitle>Create Service Ticket</IonCardTitle>
        </IonCardHeader>
        <IonCardContent>
          <form onSubmit={handleSubmit}>
            <IonItem>
              <IonLabel position="stacked">Machine Model *</IonLabel>
              <IonInput
                value={formData.machineModel}
                onIonChange={(e) =>
                  setFormData({ ...formData, machineModel: e.detail.value! })
                }
                required
                placeholder="e.g., CNC-1000"
              />
            </IonItem>

            <IonItem>
              <IonLabel position="stacked">Serial Number *</IonLabel>
              <IonInput
                value={formData.machineSerialNumber}
                onIonChange={(e) =>
                  setFormData({ ...formData, machineSerialNumber: e.detail.value! })
                }
                required
                placeholder="e.g., SN123456789"
              />
            </IonItem>

            <IonItem>
              <IonLabel position="stacked">Issue Title *</IonLabel>
              <IonInput
                value={formData.issueTitle}
                onIonChange={(e) =>
                  setFormData({ ...formData, issueTitle: e.detail.value! })
                }
                required
                placeholder="Brief description of the issue"
              />
            </IonItem>

            <IonItem>
              <IonLabel position="stacked">Issue Description *</IonLabel>
              <IonTextarea
                value={formData.issueDescription}
                onIonChange={(e) =>
                  setFormData({ ...formData, issueDescription: e.detail.value! })
                }
                required
                rows={4}
                placeholder="Detailed description of the problem..."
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
                <IonSelectOption value="critical">Critical</IonSelectOption>
              </IonSelect>
            </IonItem>

            <IonItem className="ion-margin-top">
              <IonLabel position="stacked">
                Attach Images (Optional, max 5)
              </IonLabel>
              <div className="file-upload-container">
                <input
                  type="file"
                  id="file-upload"
                  accept="image/*"
                  multiple
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                />
                <IonButton
                  expand="block"
                  fill="outline"
                  onClick={() => document.getElementById('file-upload')?.click()}
                  disabled={selectedFiles.length >= 5}
                >
                  <IonIcon slot="start" icon={cloudUploadOutline} />
                  Choose Images ({selectedFiles.length}/5)
                </IonButton>
              </div>
            </IonItem>

            {selectedFiles.length > 0 && (
              <div className="selected-files ion-margin-top">
                {selectedFiles.map((file, index) => (
                  <IonChip key={index} color="primary">
                    <IonLabel>{file.name}</IonLabel>
                    <IonIcon icon={closeCircle} onClick={() => removeFile(index)} />
                  </IonChip>
                ))}
              </div>
            )}

            <IonButton expand="block" type="submit" disabled={loading} className="ion-margin-top">
              {loading ? <IonSpinner name="crescent" /> : 'Submit Ticket'}
            </IonButton>
          </form>
        </IonCardContent>
      </IonCard>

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

export default CreateServiceTicket;
