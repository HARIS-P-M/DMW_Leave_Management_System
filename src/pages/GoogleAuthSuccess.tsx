import React, { useEffect, useState, useRef } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import { IonPage, IonContent, IonSpinner, IonText } from '@ionic/react';
import { useAuth } from '../context/AuthContext';
import './GoogleAuthSuccess.css';

const GoogleAuthSuccess: React.FC = () => {
  const history = useHistory();
  const location = useLocation();
  const { login } = useAuth();
  const [error, setError] = useState('');
  const hasProcessed = useRef(false); // Prevent multiple executions

  useEffect(() => {
    // Prevent the effect from running multiple times
    if (hasProcessed.current) {
      return;
    }

    const handleGoogleAuth = async () => {
      // Get token from URL parameters
      const params = new URLSearchParams(location.search);
      const token = params.get('token');
      const userId = params.get('userId');

      console.log('Google Auth - Token:', token ? 'Present' : 'Missing');
      console.log('Google Auth - UserId:', userId);

      if (!token || !userId) {
        console.error('Missing token or userId in URL parameters');
        setError('Invalid authentication response');
        setTimeout(() => {
          history.push('/login');
        }, 2000);
        return;
      }

      // Mark as processed to prevent re-running
      hasProcessed.current = true;

      try {
        // Fetch user profile data
        const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
        console.log('Fetching profile from:', `${backendUrl}/auth/profile`);
        
        const profileResponse = await fetch(`${backendUrl}/auth/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!profileResponse.ok) {
          const errorText = await profileResponse.text();
          console.error('Profile fetch failed:', profileResponse.status, errorText);
          throw new Error(`Failed to fetch user profile: ${profileResponse.status}`);
        }

        const userData = await profileResponse.json();
        console.log('User data fetched:', userData);

        // Add token to user data before storing
        const userDataWithToken = {
          ...userData,
          token: token
        };

        // Update auth context with user data (includes token)
        login(userDataWithToken);

        // Redirect to dashboard based on role (user can complete profile from Profile Settings)
        setTimeout(() => {
          if (userData.role === 'hr') {
            history.push('/hr/dashboard');
          } else {
            history.push('/employee/dashboard');
          }
        }, 1000);
      } catch (error) {
        console.error('Google auth error:', error);
        hasProcessed.current = false; // Reset on error
        setError('Failed to complete Google authentication');
        setTimeout(() => {
          history.push('/login');
        }, 2000);
      }
    };

    handleGoogleAuth();
  }, []); // Empty dependency array - only run once on mount

  return (
    <IonPage>
      <IonContent className="google-auth-content">
        <div className="google-auth-container">
          {!error ? (
            <>
              <IonSpinner name="crescent" className="auth-spinner" />
              <IonText className="auth-text">
                <h2>Completing Google Sign In...</h2>
                <p>Please wait while we set up your account.</p>
              </IonText>
            </>
          ) : (
            <IonText color="danger" className="auth-text">
              <h2>Authentication Error</h2>
              <p>{error}</p>
              <p>Redirecting to login...</p>
            </IonText>
          )}
        </div>
      </IonContent>
    </IonPage>
  );
};

export default GoogleAuthSuccess;
