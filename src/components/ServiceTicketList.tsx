import React, { useState, useEffect } from 'react';
import {
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonBadge,
  IonButton,
  IonSpinner,
  IonItem,
  IonLabel,
  IonSelect,
  IonSelectOption,
  IonModal,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonContent,
  IonText,
  IonChip,
} from '@ionic/react';
import { getAllServiceTickets, getServiceTicketById } from '../api/serviceTicketService';
import { ServiceTicket } from '../types';
import { useAuth } from '../context/AuthContext';
import './ServiceTicketList.css';

const ServiceTicketList: React.FC = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<ServiceTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [selectedTicket, setSelectedTicket] = useState<ServiceTicket | null>(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchTickets();
  }, [statusFilter]);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const filters = statusFilter ? { status: statusFilter } : undefined;
      const data = await getAllServiceTickets(filters);
      setTickets(data);
    } catch (error) {
      console.error('Error fetching tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical':
        return 'danger';
      case 'high':
        return 'warning';
      case 'medium':
        return 'primary';
      default:
        return 'medium';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'warning';
      case 'assigned':
      case 'in-progress':
        return 'primary';
      case 'resolved':
        return 'success';
      case 'closed':
        return 'medium';
      default:
        return 'medium';
    }
  };

  const viewTicketDetails = async (ticketId: string) => {
    try {
      const ticket = await getServiceTicketById(ticketId);
      setSelectedTicket(ticket);
      setShowModal(true);
    } catch (error) {
      console.error('Error fetching ticket details:', error);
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
    <>
      <div className="service-ticket-list">
        <IonCard>
          <IonCardHeader>
            <IonCardTitle>Service Tickets</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <IonItem>
              <IonLabel>Filter by Status</IonLabel>
              <IonSelect
                value={statusFilter}
                onIonChange={(e) => setStatusFilter(e.detail.value)}
                placeholder="All"
              >
                <IonSelectOption value="">All</IonSelectOption>
                <IonSelectOption value="open">Open</IonSelectOption>
                <IonSelectOption value="assigned">Assigned</IonSelectOption>
                <IonSelectOption value="in-progress">In Progress</IonSelectOption>
                <IonSelectOption value="resolved">Resolved</IonSelectOption>
                <IonSelectOption value="closed">Closed</IonSelectOption>
              </IonSelect>
            </IonItem>

            {tickets.length === 0 ? (
              <div className="no-tickets">
                <p>No service tickets found</p>
              </div>
            ) : (
              <div className="tickets-grid">
                {tickets.map((ticket) => (
                  <IonCard key={ticket._id} className="ticket-card">
                    <IonCardHeader>
                      <div className="ticket-header">
                        <IonCardTitle className="ticket-number">
                          {ticket.ticketNumber}
                        </IonCardTitle>
                        <IonBadge color={getPriorityColor(ticket.priority)}>
                          {ticket.priority}
                        </IonBadge>
                      </div>
                    </IonCardHeader>
                    <IonCardContent>
                      <h3>{ticket.issueTitle}</h3>
                      <p className="machine-info">
                        Machine: {ticket.machineModel} ({ticket.machineSerialNumber})
                      </p>
                      <div className="ticket-meta">
                        <IonChip color={getStatusColor(ticket.status)}>
                          {ticket.status.replace('-', ' ')}
                        </IonChip>
                        {ticket.engineerName && (
                          <IonText color="medium">
                            <small>Engineer: {ticket.engineerName}</small>
                          </IonText>
                        )}
                      </div>
                      <IonButton
                        size="small"
                        expand="block"
                        onClick={() => viewTicketDetails(ticket._id)}
                      >
                        View Details
                      </IonButton>
                    </IonCardContent>
                  </IonCard>
                ))}
              </div>
            )}
          </IonCardContent>
        </IonCard>
      </div>

      <IonModal isOpen={showModal} onDidDismiss={() => setShowModal(false)}>
        <IonHeader>
          <IonToolbar>
            <IonTitle>Ticket Details</IonTitle>
            <IonButtons slot="end">
              <IonButton onClick={() => setShowModal(false)}>Close</IonButton>
            </IonButtons>
          </IonToolbar>
        </IonHeader>
        <IonContent className="ion-padding">
          {selectedTicket && (
            <div className="ticket-details">
              <h2>{selectedTicket.ticketNumber}</h2>
              <IonBadge color={getStatusColor(selectedTicket.status)}>
                {selectedTicket.status}
              </IonBadge>
              <IonBadge color={getPriorityColor(selectedTicket.priority)}>
                {selectedTicket.priority}
              </IonBadge>

              <h3 className="ion-margin-top">{selectedTicket.issueTitle}</h3>
              <p>{selectedTicket.issueDescription}</p>

              <div className="detail-section">
                <h4>Machine Information</h4>
                <p><strong>Model:</strong> {selectedTicket.machineModel}</p>
                <p><strong>Serial Number:</strong> {selectedTicket.machineSerialNumber}</p>
              </div>

              <div className="detail-section">
                <h4>Customer Information</h4>
                <p><strong>Name:</strong> {selectedTicket.customerName}</p>
                <p><strong>Email:</strong> {selectedTicket.customerEmail}</p>
                <p><strong>Phone:</strong> {selectedTicket.customerPhone}</p>
              </div>

              {selectedTicket.engineerName && (
                <div className="detail-section">
                  <h4>Assigned Engineer</h4>
                  <p>{selectedTicket.engineerName}</p>
                </div>
              )}

              {selectedTicket.estimatedRepairTime && (
                <div className="detail-section">
                  <h4>Estimated Repair Time</h4>
                  <p>{selectedTicket.estimatedRepairTime}</p>
                </div>
              )}

              {selectedTicket.resolutionDetails && (
                <div className="detail-section">
                  <h4>Resolution Details</h4>
                  <p>{selectedTicket.resolutionDetails}</p>
                </div>
              )}
            </div>
          )}
        </IonContent>
      </IonModal>
    </>
  );
};

export default ServiceTicketList;
