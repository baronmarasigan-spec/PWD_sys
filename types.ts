export enum Role {
  CITIZEN = 'CITIZEN',
  ADMIN = 'ADMIN',
  SUPER_ADMIN = 'SUPER_ADMIN',
  ENCODER = 'ENCODER',
  APPROVER = 'APPROVER',
}

export enum ApplicationStatus {
  PENDING = 'Pending',
  APPROVED = 'Approved',
  REJECTED = 'Rejected',
  ISSUED = 'Issued',
  CLARIFICATION = 'For Clarification',
}

export enum ApplicationType {
  REGISTRATION = 'Registration',
  ID_NEW = 'New PWD ID',
  ID_RENEWAL = 'PWD ID Renewal',
  ID_REPLACEMENT = 'PWD ID Replacement',
  BENEFIT_CASH = 'Cash Grant',
}

export interface User {
  id: string;
  name: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  suffix?: string;
  role: Role;
  email: string;
  avatarUrl?: string;
  birthDate?: string; // ISO string
  address?: string;
  pwdIdNumber?: string; // Updated from seniorIdNumber
  pwdIdIssueDate?: string; // ISO string
  pwdIdExpiryDate?: string; // ISO string
  contactNumber?: string;
  emergencyContact?: string; 
  emergencyContactPerson?: string;
  emergencyContactNumber?: string;
  username?: string; 
  password?: string;
  
  // Extended Profile Fields
  sex?: string;
  civilStatus?: string;
  birthPlace?: string;
  citizenship?: string;
  livingArrangement?: string;
  isPensioner?: boolean;
  pensionAmount?: string;
  pensionSource?: string;
  hasIllness?: boolean;
  illnessDetails?: string;
  bloodType?: string;
  joinFederation?: boolean;
  disabilityType?: string; // Added for PWD
}

export interface Application {
  id: string;
  userId: string;
  userName: string;
  type: ApplicationType;
  date: string;
  status: ApplicationStatus;
  description: string;
  documents?: string[]; 
  rejectionReason?: string;
  
  // Captured Form Data for ID
  formData?: {
    firstName: string;
    middleName: string;
    lastName: string;
    suffix: string;
    birthDate: string;
    birthPlace: string;
    sex: string;
    citizenship: string;
    civilStatus: string;
    address: string;
    houseNo?: string;
    street?: string;
    barangay?: string;
    district?: string;
    city?: string;
    province?: string;
    contactNumber: string;
    email?: string;
    emergencyContactPerson: string;
    emergencyContactNumber: string;
    joinFederation: boolean;
    capturedImage?: string;
    livingArrangement?: string;
    isPensioner?: boolean;
    pensionSource?: string;
    pensionAmount?: string;
    hasIllness?: boolean;
    illnessDetails?: string;
    disabilityType?: string; // Added for PWD
  };
}

export interface Complaint {
  id: string;
  userId: string;
  userName: string;
  date: string;
  subject: string;
  details: string;
  status: 'Open' | 'Resolved';
  aiSummary?: string; 
}

export interface RegistryRecord {
  id: string; 
  type: 'LCR' | 'PWD';
  firstName: string;
  middleName?: string;
  lastName: string;
  suffix?: string;
  citizenship?: string;
  birthDate: string;
  birthPlace?: string; 
  sex?: string;
  civilStatus?: string;
  province?: string;
  city?: string;
  district?: string;
  barangay?: string;
  street?: string;
  houseNo?: string;
  address?: string; 
  isRegistered: boolean; 
  isDeceased?: boolean;
  isSenior?: boolean;
}