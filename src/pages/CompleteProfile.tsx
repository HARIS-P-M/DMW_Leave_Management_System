import React, { useState } from 'react';
import { useHistory } from 'react-router-dom';
import {
  IonPage,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonItem,
  IonLabel,
  IonInput,
  IonButton,
  IonLoading,
  IonToast,
  IonDatetime,
  IonText,
} from '@ionic/react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import './CompleteProfile.css';

const CompleteProfile: React.FC = () => {
  const history = useHistory();
  const { user, login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastColor, setToastColor] = useState<'success' | 'danger'>('success');

  const [formData, setFormData] = useState({
    employeeId: '',
    department: '',
    designation: '',
    phoneNumber: '',
    joiningDate: new Date().toISOString(),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate employee ID
    if (!/^\d{6}$/.test(formData.employeeId)) {
      setToastMessage('Employee ID must be exactly 6 digits');
      setToastColor('danger');
      setShowToast(true);
      return;
    }

    // Validate phone number
    if (!/^\d{10}$/.test(formData.phoneNumber)) {
      setToastMessage('Phone number must be exactly 10 digits');
      setToastColor('danger');
      setShowToast(true);
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/auth/complete-profile', formData);
      
      // Update user context with completed profile
      const updatedUser = {
        ...user,
        ...response.data,
      };
      login(updatedUser);

      setToastMessage('Profile completed successfully!');
      setToastColor('success');
      setShowToast(true);

      setTimeout(() => {
        history.push('/employee/dashboard');
      }, 1500);
    } catch (error: any) {
      setToastMessage(error.response?.data?.message || 'Failed to complete profile');
      setToastColor('danger');
      setShowToast(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <IonPage>
      <IonContent className="complete-profile-content">
        <div className="complete-profile-container">
          <div className="logo-container">
            <h1>DMW CNC Solutions</h1>
            <p>Complete Your Profile</p>
          </div>

          <IonCard className="profile-card">
            <IonCardHeader>
              <IonCardTitle>Welcome, {user?.name}!</IonCardTitle>
              <IonText color="medium">
                <p>Please complete your profile to continue</p>
              </IonText>
            </IonCardHeader>
            <IonCardContent>
              <form onSubmit={handleSubmit}>
                <IonItem>
                  <IonLabel position="stacked">
                    Employee ID <span style={{ color: 'red' }}>*</span>
                  </IonLabel>
                  <IonInput
                    type="text"
                    value={formData.employeeId}
                    onIonChange={(e) =>
                      setFormData({ ...formData, employeeId: e.detail.value! })
                    }
                    placeholder="Enter 6-digit Employee ID"
                    maxlength={6}
                    required
                  />
                  <IonText color="medium" style={{ fontSize: '12px', marginTop: '5px' }}>
                    Must be exactly 6 digits (e.g., 123456)
                  </IonText>
                </IonItem>

                <IonItem>
                  <IonLabel position="stacked">
                    Department <span style={{ color: 'red' }}>*</span>
                  </IonLabel>
                  <IonInput
                    type="text"
                    value={formData.department}
                    onIonChange={(e) =>
                      setFormData({ ...formData, department: e.detail.value! })
                    }
                    placeholder="e.g., Production, Maintenance"
                    required
                  />
                </IonItem>

                <IonItem>
                  <IonLabel position="stacked">
                    Designation <span style={{ color: 'red' }}>*</span>
                  </IonLabel>
                  <IonInput
                    type="text"
                    value={formData.designation}
                    onIonChange={(e) =>
                      setFormData({ ...formData, designation: e.detail.value! })
                    }
                    placeholder="e.g., CNC Operator, Technician"
                    required
                  />
                </IonItem>

                <IonItem>
                  <IonLabel position="stacked">
                    Phone Number <span style={{ color: 'red' }}>*</span>
                  </IonLabel>
                  <IonInput
                    type="tel"
                    value={formData.phoneNumber}
                    onIonChange={(e) =>
                      setFormData({ ...formData, phoneNumber: e.detail.value! })
                    }
                    placeholder="Enter 10-digit phone number"
                    maxlength={10}
                    required
                  />
                  <IonText color="medium" style={{ fontSize: '12px', marginTop: '5px' }}>
                    Must be exactly 10 digits
                  </IonText>
                </IonItem>

                <IonItem>
                  <IonLabel position="stacked">Joining Date</IonLabel>
                  <IonDatetime
                    presentation="date"
                    value={formData.joiningDate}
                    onIonChange={(e) =>
                      setFormData({ ...formData, joiningDate: e.detail.value as string || '' })
                    }
                  />
                </IonItem>

                <IonButton
                  expand="block"
                  type="submit"
                  className="submit-button"
                  disabled={loading}
                >
                  Complete Profile
                </IonButton>
              </form>
            </IonCardContent>
          </IonCard>
        </div>

        <IonLoading isOpen={loading} message="Saving your profile..." />
        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={3000}
          color={toastColor}
          position="top"
        />
      </IonContent>
    </IonPage>
  );
};

export default CompleteProfile;
