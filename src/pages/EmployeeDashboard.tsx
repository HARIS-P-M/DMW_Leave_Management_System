import React, { useEffect, useState } from 'react';
import {
  IonContent,
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonCard,
  IonCardContent,
  IonLoading,
  IonToast,
  IonGrid,
  IonRow,
  IonCol,
  IonButtons,
  IonMenuButton,
  IonSplitPane,
} from '@ionic/react';
import { useAuth } from '../context/AuthContext';
import { useHistory } from 'react-router-dom';
import { leaveService, Leave } from '../api/leaveService';
import SideNavigation from '../components/SideNavigation';
import ProfileSection from '../components/ProfileSection';
import LeaveApplicationForm from '../components/LeaveApplicationForm';
import AppliedLeaves from '../components/AppliedLeaves';
<<<<<<< HEAD
import CreateServiceTicket from '../components/CreateServiceTicket';
import ServiceTicketList from '../components/ServiceTicketList';
import AttendanceTracker from '../components/AttendanceTracker';
import AttendanceHistory from '../components/AttendanceHistory';
import TaskList from '../components/TaskList';
import TaskDetails from '../components/TaskDetails';
import { Task } from '../types';
=======
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19
import './EmployeeDashboard.css';

const EmployeeDashboard: React.FC = () => {
  const { user } = useAuth();
  const history = useHistory();

<<<<<<< HEAD
  const [activeSection, setActiveSection] = useState<'profile' | 'apply-leave' | 'applied-leaves' | 'dashboard' | 'create-ticket' | 'my-tickets' | 'attendance-tracker' | 'attendance-history' | 'my-tasks'>('apply-leave');
  const [myLeaves, setMyLeaves] = useState<Leave[]>([]);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showTaskDetails, setShowTaskDetails] = useState(false);
=======
  const [activeSection, setActiveSection] = useState<'profile' | 'apply-leave' | 'applied-leaves' | 'dashboard'>('apply-leave');
  const [myLeaves, setMyLeaves] = useState<Leave[]>([]);
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19
  const [loading, setLoading] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastColor, setToastColor] = useState<'success' | 'danger' | 'warning'>('success');

  const [stats, setStats] = useState({
    totalLeaves: 0,
    pendingLeaves: 0,
    approvedLeaves: 0,
    rejectedLeaves: 0,
  });

  useEffect(() => {
    loadLeaves();
  }, []);

  const loadLeaves = async () => {
    setLoading(true);
    try {
      const [leavesData, statsData] = await Promise.all([
        leaveService.getMyLeaves(),
        leaveService.getLeaveStats(),
      ]);
      setMyLeaves(leavesData);
      setStats(statsData);
    } catch (error: any) {
      showMessage(error.response?.data?.message || 'Failed to load leaves', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (message: string, color: 'success' | 'danger' | 'warning' = 'success') => {
    setToastMessage(message);
    setToastColor(color);
    setShowToast(true);
  };

  const handleDeleteLeave = async (leaveId: string) => {
    setLoading(true);
    try {
      await leaveService.deleteLeave(leaveId);
      showMessage('Leave application deleted successfully', 'success');
      loadLeaves();
    } catch (error: any) {
      showMessage(error.response?.data?.message || 'Failed to delete leave', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveSubmitSuccess = () => {
    loadLeaves();
    setActiveSection('applied-leaves');
  };

<<<<<<< HEAD
  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
    setShowTaskDetails(true);
  };

  const handleTaskUpdate = () => {
    setShowTaskDetails(false);
    // Trigger refresh of task list by changing state
    setActiveSection('my-tasks');
  };

=======
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19
  const renderContent = () => {
    switch (activeSection) {
      case 'profile':
        return <ProfileSection />;
      
      case 'apply-leave':
        return <LeaveApplicationForm onSuccess={handleLeaveSubmitSuccess} />;
      
      case 'applied-leaves':
        return <AppliedLeaves leaves={myLeaves} onDelete={handleDeleteLeave} />;
      
      case 'dashboard':
        return (
          <div className="dashboard-content">
            <IonGrid>
              <IonRow>
                <IonCol size="12" sizeMd="6" sizeLg="3">
                  <IonCard className="stat-card total-card">
                    <IonCardContent>
                      <h2>{stats.totalLeaves}</h2>
                      <p>Total Leaves</p>
                    </IonCardContent>
                  </IonCard>
                </IonCol>
                <IonCol size="12" sizeMd="6" sizeLg="3">
                  <IonCard className="stat-card pending-card">
                    <IonCardContent>
                      <h2>{stats.pendingLeaves}</h2>
                      <p>Pending</p>
                    </IonCardContent>
                  </IonCard>
                </IonCol>
                <IonCol size="12" sizeMd="6" sizeLg="3">
                  <IonCard className="stat-card approved-card">
                    <IonCardContent>
                      <h2>{stats.approvedLeaves}</h2>
                      <p>Approved</p>
                    </IonCardContent>
                  </IonCard>
                </IonCol>
                <IonCol size="12" sizeMd="6" sizeLg="3">
                  <IonCard className="stat-card rejected-card">
                    <IonCardContent>
                      <h2>{stats.rejectedLeaves}</h2>
                      <p>Rejected</p>
                    </IonCardContent>
                  </IonCard>
                </IonCol>
              </IonRow>
            </IonGrid>
          </div>
        );
      
<<<<<<< HEAD
      case 'create-ticket':
        return <CreateServiceTicket onTicketCreated={loadLeaves} />;
      
      case 'my-tickets':
        return <ServiceTicketList />;
      
      case 'attendance-tracker':
        return <AttendanceTracker />;
      
      case 'attendance-history':
        return <AttendanceHistory />;
      
      case 'my-tasks':
        return <TaskList onTaskClick={handleTaskClick} showMyTasks={true} />;
      
      default:
        return null;
=======
      default:
        return <LeaveApplicationForm onSuccess={handleLeaveSubmitSuccess} />;
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19
    }
  };

  return (
    <IonSplitPane contentId="employee-main" when="lg">
      <SideNavigation
        contentId="employee-main"
        activeSection={activeSection}
        onSectionChange={(section) => setActiveSection(section as any)}
      />
      
      <IonPage id="employee-main">
        <IonHeader>
          <IonToolbar color="primary">
            <IonButtons slot="start">
              <IonMenuButton />
            </IonButtons>
            <IonTitle>Employee Dashboard</IonTitle>
          </IonToolbar>
        </IonHeader>
        
<<<<<<< HEAD
        <IonContent className="employee-dashboard-content" scrollY={true}>
          {renderContent()}

          {/* Task Details Modal */}
          <TaskDetails
            task={selectedTask}
            isOpen={showTaskDetails}
            onClose={() => setShowTaskDetails(false)}
            onUpdate={handleTaskUpdate}
          />

=======
        <IonContent className="employee-dashboard-content">
          {renderContent()}

>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19
          <IonLoading isOpen={loading} message="Loading..." />
          
          <IonToast
            isOpen={showToast}
            onDidDismiss={() => setShowToast(false)}
            message={toastMessage}
            duration={3000}
            color={toastColor}
          />
        </IonContent>
      </IonPage>
    </IonSplitPane>
  );
};

export default EmployeeDashboard;