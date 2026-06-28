export type LeadStatus = "sent" | "unsent" | "duplicate" | "failed";

export interface Broker {
  id: number;
  name: string;
  active: boolean;
  dailyCap: number;
  timezone: string;
  openingTime: string;
  closingTime: string;
  workingDays: string;
  createdAt: string;
}

export interface BrokerInput {
  name: string;
  active: boolean;
  dailyCap: number;
  timezone: string;
  openingTime: string;
  closingTime: string;
  workingDays: string;
}

export interface Form {
  id: number;
  name: string;
  slug: string;
  createdAt: string;
}

export interface DistributionBroker {
  id: number;
  distributionId: number;
  brokerId: number;
  percentage: number;
  active: boolean;
  broker: Broker;
}

export interface Lead {
  id: number;
  name: string;
  email: string;
  phone: string;
  ipAddress: string;
  status: LeadStatus;
  brokerId: number | null;
  createdAt: string;
  broker?: { id: number; name: string } | null;
  form?: { name: string } | null;
}

export interface DistributionDetail {
  id: number;
  formId: number;
  createdAt: string;
  form: Form;
  brokers: DistributionBroker[];
  leads: Lead[];
}
