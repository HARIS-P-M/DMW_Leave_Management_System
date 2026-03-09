import api from './axios';
import {
  ServiceTicket,
  CreateServiceTicketData,
  CustomerFeedback,
  MediaFile,
} from '../types';

// Create service ticket
export const createServiceTicket = async (
  ticketData: CreateServiceTicketData | FormData
): Promise<ServiceTicket> => {
  const { data } = await api.post('/service-tickets', ticketData, {
    headers: ticketData instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {},
  });
  return data;
};

// Get all service tickets
export const getAllServiceTickets = async (filters?: {
  status?: string;
  priority?: string;
  assignedEngineer?: string;
}): Promise<ServiceTicket[]> => {
  const params = new URLSearchParams();
  if (filters?.status) params.append('status', filters.status);
  if (filters?.priority) params.append('priority', filters.priority);
  if (filters?.assignedEngineer) params.append('assignedEngineer', filters.assignedEngineer);

  const { data } = await api.get(`/service-tickets?${params.toString()}`);
  return data;
};

// Get service ticket by ID
export const getServiceTicketById = async (id: string): Promise<ServiceTicket> => {
  const { data } = await api.get(`/service-tickets/${id}`);
  return data;
};

// Update service ticket
export const updateServiceTicket = async (
  id: string,
  updates: Partial<ServiceTicket> & { statusNote?: string }
): Promise<ServiceTicket> => {
  const { data } = await api.put(`/service-tickets/${id}`, updates);
  return data;
};

// Add media to ticket
export const addMediaToTicket = async (
  id: string,
  mediaData: Omit<MediaFile, 'uploadedAt'>
): Promise<ServiceTicket> => {
  const { data } = await api.post(`/service-tickets/${id}/media`, mediaData);
  return data;
};

// Submit customer feedback
export const submitFeedback = async (
  id: string,
  feedback: Omit<CustomerFeedback, 'submittedAt'>
): Promise<ServiceTicket> => {
  const { data } = await api.post(`/service-tickets/${id}/feedback`, feedback);
  return data;
};

// Delete service ticket
export const deleteServiceTicket = async (id: string): Promise<void> => {
  await api.delete(`/service-tickets/${id}`);
};

// Get ticket statistics
export const getTicketStats = async (): Promise<any> => {
  const { data } = await api.get('/service-tickets/stats/summary');
  return data;
};
