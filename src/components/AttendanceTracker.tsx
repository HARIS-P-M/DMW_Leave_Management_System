import React, { useState, useEffect } from 'react';
import {
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonButton,
  IonSpinner,
  IonToast,
  IonIcon,
  IonText,
  IonBadge,
} from '@ionic/react';
import { checkIn, checkOut, getTodayAttendance, getOfficeLocation } from '../api/attendanceService';
import { Attendance } from '../types';
import { locationOutline, timeOutline, checkmarkCircle } from 'ionicons/icons';
import { useAuth } from '../context/AuthContext';
import './AttendanceTracker.css';

const AttendanceTracker: React.FC = () => {
  const { user } = useAuth();
  const [todayAttendance, setTodayAttendance] = useState<Attendance | null>(null);
  const [hasCheckedIn, setHasCheckedIn] = useState(false);
  const [hasCheckedOut, setHasCheckedOut] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [officeLocation, setOfficeLocation] = useState<any>(null);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locationStatus, setLocationStatus] = useState<string>('');

  useEffect(() => {
    fetchTodayAttendance();
    fetchOfficeLocation();
    checkUserLocation();
  }, []);

  const fetchOfficeLocation = async () => {
    try {
      const data = await getOfficeLocation();
      setOfficeLocation(data);
    } catch (error) {
      console.error('Error fetching office location:', error);
    }
  };

  const checkUserLocation = async () => {
    try {
      const location = await getCurrentLocation();
      setUserLocation(location);
      
      // Get office location with distance validation
      const officeData = await getOfficeLocation(location);
      setOfficeLocation(officeData);
      
      if (officeData.isWithinRange) {
        setLocationStatus(`✓ Within office range (${officeData.userDistance}m away)`);
      } else {
        setLocationStatus(`⚠ Outside office range (${officeData.userDistance}m away, max: ${officeData.radiusMeters}m)`);
      }
    } catch (error: any) {
      setLocationStatus('Unable to detect location');
      console.error('Error checking location:', error);
    }
  };

  const fetchTodayAttendance = async () => {
    try {
      const data = await getTodayAttendance();
      setHasCheckedIn(data.hasCheckedIn);
      setHasCheckedOut(data.hasCheckedOut);
      setTodayAttendance(data.attendance);
    } catch (error) {
      console.error('Error fetching today attendance:', error);
    }
  };

  const getCurrentLocation = (): Promise<{ latitude: number; longitude: number }> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by your browser'));
      } else {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            resolve({
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            });
          },
          (error) => {
            reject(error);
          }
        );
      }
    });
  };

  const handleCheckIn = async () => {
    setLoading(true);
    try {
      const location = await getCurrentLocation();
      
      const checkInData = {
        latitude: location.latitude,
        longitude: location.longitude,
        address: 'Address will be fetched from reverse geocoding',
        deviceInfo: {
          platform: navigator.platform,
          model: navigator.userAgent,
        },
      };

      const response = await checkIn(checkInData);
      setTodayAttendance(response.attendance);
      setHasCheckedIn(true);
      setToastMessage('Checked in successfully!');
      setShowToast(true);
    } catch (error: any) {
      setToastMessage(error.response?.data?.message || error.message || 'Failed to check in');
      setShowToast(true);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setLoading(true);
    try {
      const location = await getCurrentLocation();
      
      const checkOutData = {
        latitude: location.latitude,
        longitude: location.longitude,
        address: 'Address will be fetched from reverse geocoding',
      };

      const response = await checkOut(checkOutData);
      setTodayAttendance(response.attendance);
      setHasCheckedOut(true);
      setToastMessage('Checked out successfully!');
      setShowToast(true);
    } catch (error: any) {
      setToastMessage(error.response?.data?.message || error.message || 'Failed to check out');
      setShowToast(true);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  return (
    <>
      <IonCard className="attendance-tracker">
        <IonCardHeader>
          <IonCardTitle>Attendance Tracker</IonCardTitle>
        </IonCardHeader>
        <IonCardContent>
          <div className="attendance-status">
            {todayAttendance ? (
              <>
                <div className="status-item">
                  <IonIcon icon={checkmarkCircle} color="success" />
                  <div>
                    <h3>Check-in Time</h3>
                    <p>{formatTime(todayAttendance.checkIn.time)}</p>
                    {todayAttendance.isLate && (
                      <IonBadge color="warning">
                        Late by {todayAttendance.lateBy} minutes
                      </IonBadge>
                    )}
                  </div>
                </div>

                {hasCheckedOut && todayAttendance.checkOut && (
                  <>
                    <div className="status-item">
                      <IonIcon icon={timeOutline} color="primary" />
                      <div>
                        <h3>Check-out Time</h3>
                        <p>{formatTime(todayAttendance.checkOut.time)}</p>
                      </div>
                    </div>

                    {todayAttendance.workDuration && (
                      <div className="work-duration">
                        <h3>Total Work Duration</h3>
                        <IonText color="primary">
                          <h2>{formatDuration(todayAttendance.workDuration)}</h2>
                        </IonText>
                      </div>
                    )}
                  </>
                )}
              </>
            ) : (
              <div className="no-attendance">
                <IonIcon icon={locationOutline} size="large" color="medium" />
                <p>You haven't checked in today</p>
              </div>
            )}
          </div>

          {/* Location Status */}
          {locationStatus && (
            <div className="location-status" style={{
              margin: '16px 0',
              padding: '12px',
              borderRadius: '8px',
              backgroundColor: officeLocation?.isWithinRange ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
              border: `1px solid ${officeLocation?.isWithinRange ? 'rgba(16, 185, 129, 0.3)' : 'rgba(245, 158, 11, 0.3)'}`,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <IonIcon icon={locationOutline} color={officeLocation?.isWithinRange ? 'success' : 'warning'} />
                <IonText color={officeLocation?.isWithinRange ? 'success' : 'warning'}>
                  <small><strong>{locationStatus}</strong></small>
                </IonText>
              </div>
              {officeLocation && (
                <IonText color="medium">
                  <small style={{ display: 'block', marginTop: '4px' }}>
                    📍 {officeLocation.name}
                  </small>
                </IonText>
              )}
            </div>
          )}

          <div className="action-buttons">
            {!hasCheckedIn && (
              <IonButton
                expand="block"
                color="success"
                onClick={handleCheckIn}
                disabled={loading}
              >
                {loading ? <IonSpinner name="crescent" /> : 'Check In'}
              </IonButton>
            )}

            {hasCheckedIn && !hasCheckedOut && (
              <IonButton
                expand="block"
                color="danger"
                onClick={handleCheckOut}
                disabled={loading}
              >
                {loading ? <IonSpinner name="crescent" /> : 'Check Out'}
              </IonButton>
            )}

            {hasCheckedOut && (
              <IonBadge color="success" className="completed-badge">
                Attendance Completed for Today
              </IonBadge>
            )}
          </div>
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

export default AttendanceTracker;
