import React, { useState } from 'react';
import {
  IonButton,
  IonInput,
  IonItem,
  IonLabel,
  IonText,
  IonSpinner,
  IonIcon,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
} from '@ionic/react';
import { mailOutline, arrowBackOutline } from 'ionicons/icons';
import axios from '../api/axios';
import './ForgotPassword.css';

interface ForgotPasswordProps {
  onBackToLogin: () => void;
}

const ForgotPassword: React.FC<ForgotPasswordProps> = ({ onBackToLogin }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [emailSent, setEmailSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!email) {
      setError('Please enter your email address');
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post('/auth/forgot-password', { email });
      setMessage(response.data.message);
      setEmailSent(true);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to send reset email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-password-container">
      <IonCard className="forgot-password-card">
        <IonCardHeader>
          <IonCardTitle className="forgot-password-title">
            {emailSent ? 'Check Your Email' : 'Forgot Password?'}
          </IonCardTitle>
        </IonCardHeader>

        <IonCardContent>
          {!emailSent ? (
            <>
              <IonText className="forgot-password-subtitle">
                <p>
                  Enter your email address and we'll send you a link to reset your password.
                </p>
              </IonText>

              <form onSubmit={handleSubmit}>
                <IonItem className="input-item" lines="none">
                  <IonIcon icon={mailOutline} slot="start" />
                  <IonLabel position="floating">Email Address</IonLabel>
                  <IonInput
                    type="email"
                    value={email}
                    onIonInput={(e) => setEmail(e.detail.value!)}
                    placeholder="Enter your email"
                  />
                </IonItem>

                {error && (
                  <IonText color="danger" className="error-message">
                    <p>{error}</p>
                  </IonText>
                )}

                <IonButton
                  expand="block"
                  type="submit"
                  disabled={loading}
                  className="submit-button"
                >
                  {loading ? <IonSpinner name="crescent" /> : 'Send Reset Link'}
                </IonButton>
              </form>
            </>
          ) : (
            <div className="success-message">
              <IonIcon icon={mailOutline} className="success-icon" />
              <IonText color="success">
                <h3>Email Sent Successfully!</h3>
                <p>{message}</p>
                <p className="check-spam">
                  <strong>Note:</strong> Please check your spam folder if you don't see the email in your inbox.
                </p>
                <p className="reset-link-expiry">
                  The reset link will expire in 10 minutes.
                </p>
              </IonText>
            </div>
          )}

          <IonButton
            expand="block"
            fill="clear"
            onClick={onBackToLogin}
            className="back-button"
          >
            <IonIcon icon={arrowBackOutline} slot="start" />
            Back to Login
          </IonButton>
        </IonCardContent>
      </IonCard>
    </div>
  );
};

export default ForgotPassword;
