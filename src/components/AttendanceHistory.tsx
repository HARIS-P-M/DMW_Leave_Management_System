import React, { useState, useEffect } from 'react';
import {
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonSpinner,
  IonItem,
  IonLabel,
  IonBadge,
  IonText,
  IonButton,
  IonIcon,
} from '@ionic/react';
import { getAttendanceRecords, getAttendanceStats } from '../api/attendanceService';
import { Attendance, AttendanceStats } from '../types';
import { calendarOutline, timeOutline } from 'ionicons/icons';
import { useAuth } from '../context/AuthContext';
import './AttendanceHistory.css';

const AttendanceHistory: React.FC = () => {
  const { user } = useAuth();
  const [attendanceRecords, setAttendanceRecords] = useState<Attendance[]>([]);
  const [stats, setStats] = useState<AttendanceStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAttendanceData();
  }, []);

  const fetchAttendanceData = async () => {
    setLoading(true);
    try {
      // Get last 30 days
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 30);

      const [records, statistics] = await Promise.all([
        getAttendanceRecords({
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
        }),
        getAttendanceStats({
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
        }),
      ]);

      setAttendanceRecords(records);
      setStats(statistics);
    } catch (error) {
      console.error('Error fetching attendance data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present':
        return 'success';
      case 'absent':
        return 'danger';
      case 'half-day':
        return 'warning';
      case 'on-leave':
        return 'medium';
      default:
        return 'medium';
    }
  };

  if (loading) {
    return (
      <div className="spinner-container">
        <IonSpinner name="crescent" />
      </div>
    );
  }

  return (
    <div className="attendance-history">
      {stats && (
        <IonCard className="stats-card">
          <IonCardHeader>
            <IonCardTitle>Attendance Summary (Last 30 Days)</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <div className="stats-grid">
              <div className="stat-item">
                <IonText color="primary">
                  <h2>{stats.totalDays}</h2>
                </IonText>
                <p>Total Days</p>
              </div>
              <div className="stat-item">
                <IonText color="success">
                  <h2>{stats.presentDays}</h2>
                </IonText>
                <p>Present</p>
              </div>
              <div className="stat-item">
                <IonText color="danger">
                  <h2>{stats.absentDays}</h2>
                </IonText>
                <p>Absent</p>
              </div>
              <div className="stat-item">
                <IonText color="warning">
                  <h2>{stats.lateDays}</h2>
                </IonText>
                <p>Late Days</p>
              </div>
              <div className="stat-item">
                <IonText color="tertiary">
                  <h2>{stats.avgWorkDurationInHours}</h2>
                </IonText>
                <p>Avg Hours/Day</p>
              </div>
            </div>
          </IonCardContent>
        </IonCard>
      )}

      <IonCard>
        <IonCardHeader>
          <IonCardTitle>Attendance Records</IonCardTitle>
        </IonCardHeader>
        <IonCardContent>
          {attendanceRecords.length === 0 ? (
            <div className="no-records">
              <p>No attendance records found</p>
            </div>
          ) : (
            <div className="records-list">
              {attendanceRecords.map((record) => (
                <IonCard key={record._id} className="record-card">
                  <IonCardContent>
                    <div className="record-header">
                      <div className="record-date">
                        <IonIcon icon={calendarOutline} />
                        <span>{formatDate(record.date)}</span>
                      </div>
                      <IonBadge color={getStatusColor(record.status)}>
                        {record.status}
                      </IonBadge>
                    </div>

                    <div className="record-details">
                      <div className="time-info">
                        <IonIcon icon={timeOutline} color="primary" />
                        <div>
                          <small>Check-in</small>
                          <p>{formatTime(record.checkIn.time)}</p>
                        </div>
                      </div>

                      {record.checkOut && (
                        <div className="time-info">
                          <IonIcon icon={timeOutline} color="danger" />
                          <div>
                            <small>Check-out</small>
                            <p>{formatTime(record.checkOut.time)}</p>
                          </div>
                        </div>
                      )}

                      {record.workDuration && (
                        <div className="duration-info">
                          <strong>Duration:</strong> {formatDuration(record.workDuration)}
                        </div>
                      )}

                      {record.isLate && (
                        <IonBadge color="warning" className="late-badge">
                          Late by {record.lateBy} min
                        </IonBadge>
                      )}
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

export default AttendanceHistory;
