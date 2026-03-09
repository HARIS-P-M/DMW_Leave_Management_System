import React, { useState } from 'react';
import {
  IonContent,
  IonPage,
  IonCard,
  IonCardContent,
  IonItem,
  IonLabel,
  IonInput,
  IonButton,
  IonText,
  IonLoading,
  IonToast,
  IonIcon,
} from '@ionic/react';
<<<<<<< HEAD
import { mailOutline, lockClosedOutline, eyeOutline, eyeOffOutline, logoGoogle } from 'ionicons/icons';
import { useHistory, useLocation } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { authService } from '../api/authService';
import { useAuth } from '../context/AuthContext';
import ForgotPassword from '../components/ForgotPassword';
=======
import { mailOutline, lockClosedOutline, eyeOutline, eyeOffOutline } from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import { authService } from '../api/authService';
import { useAuth } from '../context/AuthContext';
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19
import './Login.css';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
<<<<<<< HEAD
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const history = useHistory();
  const location = useLocation();
  const { login } = useAuth();

  // Check for OAuth error in URL
  React.useEffect(() => {
    const params = new URLSearchParams(location.search);
    const error = params.get('error');
    if (error === 'google_auth_failed') {
      setToastMessage('Google authentication failed. Please try again.');
      setShowToast(true);
    }
  }, [location]);

=======
  const history = useHistory();
  const { login } = useAuth();

>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      setToastMessage('Please fill in all fields');
      setShowToast(true);
      return;
    }

    setLoading(true);
    try {
      const userData = await authService.login({ email, password });
      login(userData);
      
      if (userData.role === 'hr') {
        history.push('/hr/dashboard');
      } else {
        history.push('/employee/dashboard');
      }
    } catch (error: any) {
      setToastMessage(error.response?.data?.message || 'Login failed. Please try again.');
      setShowToast(true);
    } finally {
      setLoading(false);
    }
  };

<<<<<<< HEAD
  const handleGoogleLogin = () => {
    // Redirect to backend Google OAuth endpoint
    const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    window.location.href = `${backendUrl}/auth/google`;
  };

  if (showForgotPassword) {
    return (
      <IonPage>
        <IonContent className="ion-padding" scrollY={true}>
          <ForgotPassword onBackToLogin={() => setShowForgotPassword(false)} />
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage>
      <IonContent className="ion-padding" scrollY={true}>
=======
  return (
    <IonPage>
      <IonContent className="ion-padding">
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19
        <div className="login-container">
          <div className="logo-container">
            <img src="/dmwindia_logo.jpg" alt="DMW Logo" className="company-logo" />
            <IonText>
              <h1>DMW CNC Solutions</h1>
<<<<<<< HEAD
              <p>Employee Management System</p>
=======
              <p>Leave Management System</p>
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19
            </IonText>
          </div>


<IonCard className="login-card">
  <IonCardContent>
    <form onSubmit={handleLogin}>
      <IonItem lines="none" className="input-item">
        <IonIcon icon={mailOutline} slot="start" className="input-icon" />
        <IonLabel position="stacked" className="input-label">Email</IonLabel>
        <IonInput
          type="email"
          value={email}
<<<<<<< HEAD
          onIonInput={(e) => setEmail(e.detail.value!)}
=======
          onIonChange={(e) => setEmail(e.detail.value!)}
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19
          required
          className="custom-input"
          placeholder="Enter your email"
        />
      </IonItem>

<<<<<<< HEAD
      <div className="password-field-wrapper">
        <IonItem lines="none" className="input-item password-item">
          <IonIcon icon={lockClosedOutline} slot="start" className="input-icon" />
          <IonLabel position="stacked" className="input-label">Password</IonLabel>
          <IonInput
            type={showPassword ? "text" : "password"}
            value={password}
            onIonInput={(e) => setPassword(e.detail.value!)}
            required
            className="custom-input"
            placeholder="Enter your password"
          />
        </IonItem>
        <button
          type="button"
          className="password-toggle-button"
          onClick={() => setShowPassword(!showPassword)}
          aria-label="Toggle password visibility"
        >
          <IonIcon icon={showPassword ? eyeOffOutline : eyeOutline} />
        </button>
      </div>
=======
      <IonItem lines="none" className="input-item">
        <IonIcon icon={lockClosedOutline} slot="start" className="input-icon" />
        <IonLabel position="stacked" className="input-label">Password</IonLabel>
        <IonInput
          type={showPassword ? "text" : "password"}
          value={password}
          onIonChange={(e) => setPassword(e.detail.value!)}
          required
          className="custom-input"
          placeholder="Enter your password"
        />
        <IonIcon
          icon={showPassword ? eyeOffOutline : eyeOutline}
          slot="end"
          onClick={() => setShowPassword(!showPassword)}
          style={{ cursor: 'pointer', marginLeft: '8px' }}
        />
      </IonItem>
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19

      <IonButton expand="block" type="submit" className="login-button">
        Login
      </IonButton>

<<<<<<< HEAD
      <div className="forgot-password-link">
        <IonText>
          <span onClick={() => setShowForgotPassword(true)} className="link">
            Forgot Password?
          </span>
        </IonText>
      </div>

      <div className="divider">
        <span>OR</span>
      </div>

      {/* Hide Google OAuth on mobile - not supported yet */}
      {Capacitor.getPlatform() === 'web' && (
        <IonButton 
          expand="block" 
          fill="outline" 
          className="google-login-button"
          onClick={handleGoogleLogin}
        >
          <IonIcon icon={logoGoogle} slot="start" />
          Continue with Google
        </IonButton>
      )}

=======
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19
      <div className="signup-link">
        <IonText>
          Don't have an account?{' '}
          <span onClick={() => history.push('/signup')} className="link">
            Sign Up
          </span>
        </IonText>
      </div>
    </form>
  </IonCardContent>
</IonCard>
        </div>

        <IonLoading isOpen={loading} message="Logging in..." />
        
        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={3000}
          color="danger"
        />
      </IonContent>
    </IonPage>
  );
};

export default Login;