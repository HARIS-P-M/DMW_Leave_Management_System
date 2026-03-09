import React, { useState, useEffect } from 'react';
import { useParams, useHistory } from 'react-router-dom';
import {
  IonPage,
  IonContent,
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
import { lockClosedOutline, eyeOutline, eyeOffOutline, checkmarkCircleOutline } from 'ionicons/icons';
import axios from '../api/axios';
import './ResetPassword.css';

const ResetPassword: React.FC = () => {
  const { resetToken } = useParams<{ resetToken: string }>();
  const history = useHistory();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const validatePassword = (pass: string) => {
    if (pass.length < 6) {
      return 'Password must be at least 6 characters long';
    }
    return '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    const passwordError = validatePassword(password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const response = await axios.put(`/auth/reset-password/${resetToken}`, {
        password,
      });

      setSuccess(true);

      // Redirect to login after 3 seconds
      setTimeout(() => {
        history.push('/login');
      }, 3000);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          'Failed to reset password. The link may have expired. Please request a new one.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <IonPage>
      <IonContent className="reset-password-content">
        <div className="reset-password-container">
          <IonCard className="reset-password-card">
            <IonCardHeader>
              <IonCardTitle className="reset-password-title">
                {success ? 'Password Reset Successful' : 'Reset Your Password'}
              </IonCardTitle>
            </IonCardHeader>

            <IonCardContent>
              {!success ? (
                <>
                  <IonText className="reset-password-subtitle">
                    <p>Enter your new password below.</p>
                  </IonText>

                  <form onSubmit={handleSubmit}>
                    <IonItem className="input-item">
                      <IonIcon icon={lockClosedOutline} slot="start" />
                      <IonLabel position="floating">New Password</IonLabel>
                      <IonInput
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onIonInput={(e) => setPassword(e.detail.value!)}
                        placeholder="Enter new password"
                        required
                        minlength={6}
                      />
                      <IonIcon
                        icon={showPassword ? eyeOffOutline : eyeOutline}
                        slot="end"
                        onClick={() => setShowPassword(!showPassword)}
                        className="password-toggle-icon"
                      />
                    </IonItem>

                    <IonItem className="input-item">
                      <IonIcon icon={lockClosedOutline} slot="start" />
                      <IonLabel position="floating">Confirm Password</IonLabel>
                      <IonInput
                        type={showConfirmPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onIonInput={(e) => setConfirmPassword(e.detail.value!)}
                        placeholder="Confirm new password"
                        required
                        minlength={6}
                      />
                      <IonIcon
                        icon={showConfirmPassword ? eyeOffOutline : eyeOutline}
                        slot="end"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="password-toggle-icon"
                      />
                    </IonItem>

                    <div className="password-requirements">
                      <IonText color="medium">
                        <small>Password must be at least 6 characters long</small>
                      </IonText>
                    </div>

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
                      {loading ? <IonSpinner name="crescent" /> : 'Reset Password'}
                    </IonButton>
                  </form>

                  <IonButton
                    expand="block"
                    fill="clear"
                    onClick={() => history.push('/login')}
                    className="back-button"
                  >
                    Back to Login
                  </IonButton>
                </>
              ) : (
                <div className="success-message">
                  <IonIcon icon={checkmarkCircleOutline} className="success-icon" />
                  <IonText color="success">
                    <h3>Password Reset Successful!</h3>
                    <p>Your password has been successfully reset.</p>
                    <p>You can now login with your new password.</p>
                    <p className="redirect-message">Redirecting to login page...</p>
                  </IonText>
                </div>
              )}
            </IonCardContent>
          </IonCard>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default ResetPassword;
