
import { Application, ApplicationStatus, ApplicationType, Complaint, RegistryRecord, Role, User } from '../types';

// Helper to generate a date relative to today for mock data consistency
const getRelativeDate = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
};

const MALE_AVATAR = 'https://www.phoenix.com.ph/wp-content/uploads/2026/02/ChatGPT-Image-Feb-16-2026-10_13_23-AM.png';
const FEMALE_AVATAR = 'https://www.phoenix.com.ph/wp-content/uploads/2026/02/ChatGPT-Image-Feb-16-2026-10_13_20-AM.png';

export const INITIAL_USERS: User[] = [
  {
    id: 'u_maria',
    name: 'Maria Clara De Los Santos',
    firstName: 'Maria Clara',
    lastName: 'De Los Santos',
    middleName: 'Magsalin',
    suffix: '',
    role: Role.CITIZEN,
    email: 'maria.clara@email.com',
    birthDate: '1988-12-25',
    birthPlace: 'Manila',
    sex: 'Female',
    civilStatus: 'Single',
    citizenship: 'Filipino',
    address: '123 G. Aglipay St, San Juan',
    pwdIdNumber: 'PWD-2024-777',
    pwdIdIssueDate: '2024-03-20',
    pwdIdExpiryDate: getRelativeDate(365 * 3),
    avatarUrl: FEMALE_AVATAR,
    contactNumber: '0917 777 8888',
    username: 'maria',
    password: 'asd',
    livingArrangement: 'Owned',
    disabilityType: 'Visual Impairment'
  },
  {
    id: 'u_dummy',
    name: 'Juan Dela Cruz',
    firstName: 'Juan',
    lastName: 'Dela Cruz',
    middleName: 'Santos',
    suffix: 'Jr.',
    role: Role.CITIZEN,
    email: 'juan@email.com',
    birthDate: '1995-03-15',
    birthPlace: 'San Juan City',
    sex: 'Male',
    civilStatus: 'Married',
    citizenship: 'Filipino',
    address: '155 F. Blumentritt, San Juan',
    pwdIdNumber: 'PWD-2024-0001',
    pwdIdIssueDate: '2024-01-15',
    pwdIdExpiryDate: '2027-01-15',
    avatarUrl: MALE_AVATAR,
    contactNumber: '0917 000 0000',
    emergencyContactPerson: 'Maria Dela Cruz',
    emergencyContactNumber: '0917 111 1111',
    username: 'juan',
    password: 'asd',
    disabilityType: 'Orthopedic Disability'
  },
  {
    id: 'u_pedro',
    name: 'Pedro Penduko',
    firstName: 'Pedro',
    lastName: 'Penduko',
    middleName: 'A.',
    role: Role.CITIZEN,
    email: 'pedro@email.com',
    birthDate: '1990-05-10',
    sex: 'Male',
    address: '789 N. Domingo St, San Juan',
    username: 'pedro',
    password: 'asd',
    disabilityType: 'Hearing Impairment'
  },
  {
    id: 'u_clarissa',
    name: 'Clarissa Magsalin',
    firstName: 'Clarissa',
    lastName: 'Magsalin',
    role: Role.CITIZEN,
    email: 'clarissa@email.com',
    birthDate: '1998-01-01',
    sex: 'Female',
    address: '123 Batis St, San Juan',
    username: 'clarissa',
    password: 'asd',
    disabilityType: 'Visual Impairment'
  },
  {
    id: 'u_ricardo',
    name: 'Ricardo Dalisay',
    firstName: 'Ricardo',
    lastName: 'Dalisay',
    role: Role.CITIZEN,
    email: 'carding@email.com',
    birthDate: '1985-03-15',
    sex: 'Male',
    address: '155 F. Blumentritt, San Juan',
    username: 'carding',
    password: 'asd',
    disabilityType: 'Physical Disability'
  },
  {
    id: 'a1',
    name: 'PWD Admin Officer',
    role: Role.ADMIN,
    email: 'admin@gov.ph',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin_PWD',
    username: 'admin',
    password: 'asd'
  }
];

export const INITIAL_APPLICATIONS: Application[] = [
  {
    id: 'app_1',
    userId: 'u_pedro',
    userName: 'Pedro Penduko',
    type: ApplicationType.REGISTRATION,
    date: getRelativeDate(-5),
    status: ApplicationStatus.PENDING,
    description: 'New PWD Registration Request',
    formData: {
      firstName: 'Pedro',
      middleName: 'A.',
      lastName: 'Penduko',
      suffix: '',
      birthDate: '1990-05-10',
      birthPlace: 'Manila',
      sex: 'Male',
      citizenship: 'Filipino',
      civilStatus: 'Single',
      address: '789 N. Domingo St, San Juan',
      contactNumber: '09123456789',
      emergencyContactPerson: 'Juan Penduko',
      emergencyContactNumber: '09987654321',
      joinFederation: true,
      disabilityType: 'Hearing Impairment'
    }
  },
  {
    id: 'app_2',
    userId: 'u_maria',
    userName: 'Maria Clara De Los Santos',
    type: ApplicationType.BENEFIT_CASH,
    date: getRelativeDate(-2),
    status: ApplicationStatus.APPROVED,
    description: 'Financial Assistance for Medical Supplies'
  },
  {
    id: 'app_3',
    userId: 'u_dummy',
    userName: 'Juan Dela Cruz',
    type: ApplicationType.ID_RENEWAL,
    date: getRelativeDate(-10),
    status: ApplicationStatus.ISSUED,
    description: 'PWD ID Card Renewal'
  },
  {
    id: 'app_5',
    userId: 'u_maria',
    userName: 'Maria Clara De Los Santos',
    type: ApplicationType.ID_NEW,
    date: getRelativeDate(-3),
    status: ApplicationStatus.REJECTED,
    description: 'New ID Application',
    rejectionReason: 'Incomplete documents: Missing medical certificate.'
  },
  {
    id: 'app_6',
    userId: 'u_dummy',
    userName: 'Juan Dela Cruz',
    type: ApplicationType.BENEFIT_CASH,
    date: getRelativeDate(-7),
    status: ApplicationStatus.APPROVED,
    description: 'Cash Grant for Medical Supplies'
  },
  {
    id: 'app_7',
    userId: 'u_pedro',
    userName: 'Pedro Penduko',
    type: ApplicationType.ID_REPLACEMENT,
    date: getRelativeDate(-12),
    status: ApplicationStatus.PENDING,
    description: 'Lost ID Replacement'
  },
  {
    id: 'app_8',
    userId: 'u_clarissa',
    userName: 'Clarissa Magsalin',
    type: ApplicationType.REGISTRATION,
    date: getRelativeDate(-2),
    status: ApplicationStatus.CLARIFICATION,
    description: 'Registration for Clarification',
    formData: {
      firstName: 'Clarissa',
      middleName: '',
      lastName: 'Magsalin',
      suffix: '',
      birthDate: '1998-01-01',
      birthPlace: 'Manila',
      sex: 'Female',
      citizenship: 'Filipino',
      civilStatus: 'Single',
      address: '123 Batis St, San Juan',
      contactNumber: '09123456789',
      emergencyContactPerson: 'Maria Clara',
      emergencyContactNumber: '09177778888',
      joinFederation: false,
      disabilityType: 'Visual Impairment'
    }
  },
  {
    id: 'app_9',
    userId: 'u_ricardo',
    userName: 'Ricardo Dalisay',
    type: ApplicationType.REGISTRATION,
    date: getRelativeDate(-1),
    status: ApplicationStatus.PENDING,
    description: 'New PWD Registration',
    formData: {
      firstName: 'Ricardo',
      middleName: '',
      lastName: 'Dalisay',
      suffix: '',
      birthDate: '1985-03-15',
      birthPlace: 'Manila',
      sex: 'Male',
      citizenship: 'Filipino',
      civilStatus: 'Married',
      address: '155 F. Blumentritt, San Juan',
      contactNumber: '09177779999',
      emergencyContactPerson: 'Cardo Dalisay',
      emergencyContactNumber: '09170000000',
      joinFederation: true,
      disabilityType: 'Physical Disability'
    }
  }
];

export const INITIAL_COMPLAINTS: Complaint[] = [
  {
    id: 'c1',
    userId: 'u_dummy',
    userName: 'Juan Dela Cruz',
    date: '2024-10-15',
    subject: 'Accessibility Ramp Inquiry',
    details: 'I would like to inquire about the installation of accessibility ramps in our local barangay hall.',
    status: 'Open',
  },
  {
    id: 'c2',
    userId: 'u_maria',
    userName: 'Maria Clara De Los Santos',
    date: getRelativeDate(-3),
    subject: 'ID Delivery Delay',
    details: 'My ID was approved two weeks ago but I have not received it yet.',
    status: 'Open',
  }
];

export const INITIAL_REGISTRY_RECORDS: RegistryRecord[] = [
  { 
    id: 'LCR-2024-001', 
    type: 'LCR', 
    firstName: 'Ricardo', 
    middleName: 'Geronimo',
    lastName: 'Dalisay', 
    suffix: '',
    citizenship: 'Filipino',
    birthDate: '1985-03-15', 
    birthPlace: 'Baguio City',
    sex: 'Male',
    civilStatus: 'Married',
    city: 'San Juan City',
    province: 'Metro Manila',
    district: 'District 1',
    barangay: 'Addition Hills',
    street: 'F. Blumentritt',
    houseNo: '155',
    isRegistered: false 
  },
  { 
    id: 'LCR-2024-002', 
    type: 'LCR', 
    firstName: 'Andres', 
    middleName: 'B.',
    lastName: 'Bonifacio', 
    suffix: '',
    citizenship: 'Filipino',
    birthDate: '1992-11-30', 
    birthPlace: 'Tondo, Manila',
    sex: 'Male',
    civilStatus: 'Single',
    city: 'San Juan City',
    province: 'Metro Manila',
    district: 'District 2',
    barangay: 'Little Baguio',
    isRegistered: false 
  },
  { 
    id: 'PWD-2024-888', 
    type: 'PWD', 
    firstName: 'Leonora', 
    middleName: 'Agoncillo',
    lastName: 'Rivera', 
    suffix: '',
    citizenship: 'Filipino',
    birthDate: '1990-08-20', 
    birthPlace: 'Calamba, Laguna',
    sex: 'Female',
    civilStatus: 'Single',
    city: 'San Juan City',
    province: 'Metro Manila',
    district: 'District 1',
    barangay: 'Tibagan',
    street: 'N. Domingo St',
    houseNo: '22',
    isRegistered: true 
  },
  { 
    id: 'PWD-2024-999', 
    type: 'PWD', 
    firstName: 'Jose', 
    middleName: 'P.',
    lastName: 'Rizal', 
    suffix: '',
    citizenship: 'Filipino',
    birthDate: '1980-06-19', 
    birthPlace: 'Calamba, Laguna',
    sex: 'Male',
    civilStatus: 'Single',
    city: 'San Juan City',
    province: 'Metro Manila',
    district: 'District 1',
    barangay: 'Onse',
    isRegistered: true 
  },
  { 
    id: 'LCR-2024-003', 
    type: 'LCR', 
    firstName: 'Melchora', 
    middleName: 'A.',
    lastName: 'Aquino', 
    suffix: '',
    citizenship: 'Filipino',
    birthDate: '1812-01-06', 
    birthPlace: 'Balintawak',
    sex: 'Female',
    civilStatus: 'Widow',
    city: 'San Juan City',
    province: 'Metro Manila',
    district: 'District 1',
    barangay: 'Salapan',
    isRegistered: false,
    isDeceased: true
  },
  { 
    id: 'LCR-2024-004', 
    type: 'LCR', 
    firstName: 'Emilio', 
    middleName: 'F.',
    lastName: 'Aguinaldo', 
    suffix: '',
    citizenship: 'Filipino',
    birthDate: '1869-03-22', 
    birthPlace: 'Kawit, Cavite',
    sex: 'Male',
    civilStatus: 'Married',
    city: 'San Juan City',
    province: 'Metro Manila',
    district: 'District 2',
    barangay: 'Greenhills',
    isRegistered: false,
    isSenior: true
  },
  { 
    id: 'LCR-2024-005', 
    type: 'LCR', 
    firstName: 'Apolinario', 
    middleName: 'M.',
    lastName: 'Mabini', 
    suffix: '',
    citizenship: 'Filipino',
    birthDate: '1960-07-23', 
    birthPlace: 'Tanauan, Batangas',
    sex: 'Male',
    civilStatus: 'Single',
    city: 'San Juan City',
    province: 'Metro Manila',
    district: 'District 1',
    barangay: 'Kabayanan',
    isRegistered: false
  }
];


