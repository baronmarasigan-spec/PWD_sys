
import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { User, Application, Complaint, Role, ApplicationStatus, RegistryRecord, ApplicationType } from '../types';
import { INITIAL_USERS, INITIAL_APPLICATIONS, INITIAL_COMPLAINTS, INITIAL_REGISTRY_RECORDS } from '../services/mockData';

const API_BASE_URL = 'https://api-dbosca.phoenix.com.ph/api/applications';
const MASTERLIST_URL = 'https://api-dbosca.phoenix.com.ph/api/masterlist';
const AUTH_URL = 'https://api-dbosca.phoenix.com.ph/api/auth/login';
const FEMALE_AVATAR = 'https://www.phoenix.com.ph/wp-content/uploads/2026/02/ChatGPT-Image-Feb-16-2026-10_13_20-AM.png';

// Expanded local dummy data for External Registry simulation
const MOCK_EXTERNAL_REGISTRY: RegistryRecord[] = [
  ...INITIAL_REGISTRY_RECORDS,
  { 
    id: 'LCR-2024-102', 
    type: 'LCR', 
    firstName: 'Maria', 
    middleName: 'Clara',
    lastName: 'De Los Santos', 
    suffix: '',
    birthDate: '1958-12-25', 
    isRegistered: true 
  },
  { 
    id: 'LCR-2024-103', 
    type: 'LCR', 
    firstName: 'Crisostomo', 
    middleName: 'Magsalin',
    lastName: 'Ibarra', 
    suffix: 'III',
    birthDate: '1952-06-19', 
    isRegistered: true 
  },
  { 
    id: 'PWD-2024-901', 
    type: 'PWD', 
    firstName: 'Apolinario', 
    middleName: 'Marasigan',
    lastName: 'Mabini', 
    suffix: '',
    birthDate: '1964-07-23', 
    isRegistered: true 
  }
];

interface AppContextType {
  currentUser: User | null;
  login: (username: string, password: string) => Promise<User | null>;
  logout: () => void;
  users: User[];
  applications: Application[];
  complaints: Complaint[];
  registryRecords: RegistryRecord[];
  masterlistRecords: any[];
  addApplication: (app: Omit<Application, 'id' | 'status' | 'date'>) => Promise<{ ok: boolean; error?: string }>;
  updateApplicationStatus: (id: string, status: ApplicationStatus, reason?: string) => Promise<void>;
  updateApplicationData: (id: string, updates: any) => Promise<{ ok: boolean; error?: string }>;
  addComplaint: (complaint: Omit<Complaint, 'id' | 'status' | 'date'>) => void;
  verifyIdentity: (id: string) => RegistryRecord | undefined;
  issueIdCard: (appId: string) => void;
  updateUser: (userId: string, updates: Partial<User>) => void;
  syncApplications: () => Promise<void>;
  fetchMasterlist: () => Promise<void>;
  fetchExternalRegistry: (type: 'LCR' | 'PWD') => Promise<void>;
  syncError: string | null;
  actionError: string | null;
  setActionError: (err: string | null) => void;
  registryError: string | null;
  isLiveMode: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('osca_current_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [applications, setApplications] = useState<Application[]>(INITIAL_APPLICATIONS);
  const [complaints, setComplaints] = useState<Complaint[]>(INITIAL_COMPLAINTS);
  const [registryRecords, setRegistryRecords] = useState<RegistryRecord[]>(INITIAL_REGISTRY_RECORDS);
  const [masterlistRecords, setMasterlistRecords] = useState<any[]>([]);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [registryError, setRegistryError] = useState<string | null>(null);
  const [isLiveMode, setIsLiveMode] = useState<boolean>(false);

  const getAuthHeaders = useCallback(() => {
    const headers: any = {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest'
    };
    
    const token = localStorage.getItem('osca_auth_token');
    if (token && token !== 'null' && token !== 'undefined' && token !== '') {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }, []);

  const calculateAge = (birthDate: string): number => {
    if (!birthDate) return 0;
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    return age < 0 ? 0 : age;
  };

  const normalizeIdentity = (record: any) => {
    const apiFormData = record.formData ? (typeof record.formData === 'string' ? JSON.parse(record.formData) : record.formData) : (record.form_data || {});
    
    const firstName = record.first_name || record.firstName || apiFormData.firstName || '';
    const lastName = record.last_name || record.lastName || apiFormData.lastName || '';
    const middleName = record.middle_name || record.middleName || apiFormData.middleName || '';
    const suffix = record.suffix || record.extension || apiFormData.suffix || '';
    const birthDateRaw = record.birthdate || record.birth_date || record.birthDate || apiFormData.birthDate || '';
    const birthDate = birthDateRaw.split(' ')[0]; 

    const fullName = record.fullname || record.name || `${firstName} ${lastName}`.trim();

    return {
      firstName,
      lastName,
      middleName,
      suffix,
      birthDate,
      fullName,
      seniorIdNumber: record.senior_id_number || record.seniorIdNumber || record.senior_id || '',
      formData: {
        ...apiFormData,
        firstName: apiFormData.firstName || firstName,
        lastName: apiFormData.lastName || lastName,
        middleName: apiFormData.middleName || middleName,
        suffix: apiFormData.suffix || suffix,
        birthDate: apiFormData.birthDate || birthDate,
        birthPlace: apiFormData.birthPlace || record.birthplace || record.birth_place || '',
        sex: apiFormData.sex || record.gender || record.sex || '',
        civilStatus: apiFormData.civilStatus || record.civil_status || '',
        citizenship: apiFormData.citizenship || record.citizenship || 'Filipino',
        address: apiFormData.address || record.address || '',
        houseNo: apiFormData.houseNo || record.house_no || '',
        street: apiFormData.street || record.street || '',
        barangay: apiFormData.barangay || record.barangay || '',
        district: apiFormData.district || record.district || '',
        city: apiFormData.city || record.city_municipality || '',
        province: apiFormData.province || record.province || '',
        contactNumber: apiFormData.contactNumber || record.contact_number || '',
        email: apiFormData.email || record.email || '',
        livingArrangement: apiFormData.livingArrangement || record.living_arrangement || '',
        isPensioner: apiFormData.isPensioner !== undefined ? apiFormData.isPensioner : (Number(record.is_pensioner) === 1),
        pensionSource: apiFormData.pensionSource || record.pension_source || '',
        pensionAmount: apiFormData.pensionAmount || record.pension_amount || '',
        hasIllness: apiFormData.hasIllness !== undefined ? apiFormData.hasIllness : (Number(record.has_illness) === 1),
        illnessDetails: apiFormData.illnessDetails || record.illness_details || ''
      }
    };
  };

  const fetchMasterlist = useCallback(async () => {
    const token = localStorage.getItem('osca_auth_token');
    if (!token) return;

    try {
      const response = await fetch(`${MASTERLIST_URL}?t=${Date.now()}`, {
        method: 'GET',
        headers: getAuthHeaders()
      });
      
      if (response.status === 401) {
        localStorage.removeItem('osca_auth_token');
        setIsLiveMode(false);
        return;
      }

      if (response.ok) {
        const result = await response.json();
        let rawData: any[] = [];
        if (Array.isArray(result)) {
          rawData = result;
        } else if (result && typeof result === 'object') {
          const pot = result.data?.data || result.data || result.records || result.masterlist;
          if (Array.isArray(pot)) rawData = pot;
          else if (result.ID || result.id) rawData = [result];
        }

        const normalizedData = rawData.map(record => {
           const idInfo = normalizeIdentity(record);
           return {
             ...record,
             ...idInfo,
             id: String(record.ID || record.id || record.senior_id || `ml_${Math.random()}`)
           };
        });

        setMasterlistRecords(normalizedData);
        setIsLiveMode(true);
        setSyncError(null);
      }
    } catch (error) {
      console.error('[MASTERLIST] Sync error:', error);
    }
  }, [getAuthHeaders]);

  const fetchExternalRegistry = useCallback(async (type: 'LCR' | 'PWD') => {
    setRegistryError(null);
    
    await new Promise(resolve => setTimeout(resolve, 800));

    try {
      const filteredDummy = MOCK_EXTERNAL_REGISTRY.filter(r => r.type === type);

      setRegistryRecords(prev => {
        const others = prev.filter(r => r.type !== type);
        return [...others, ...filteredDummy];
      });
      
      setRegistryError(null);
      console.log(`[EXTERNAL REGISTRY] Polled local dummy data for ${type}`);
    } catch (error: any) {
      console.error(`[EXTERNAL REGISTRY] Error simulating ${type}:`, error);
      setRegistryError(`Simulation Error: ${error.message}`);
    }
  }, []);

  const syncApplications = useCallback(async () => {
    const token = localStorage.getItem('osca_auth_token');
    if (!token) {
      setIsLiveMode(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}?t=${Date.now()}`, {
        method: 'GET',
        headers: getAuthHeaders()
      });
      
      if (response.status === 401) {
        setSyncError('Your session has expired. Please log in again.');
        localStorage.removeItem('osca_auth_token');
        setIsLiveMode(false);
        return;
      }

      const text = await response.text();
      let remoteApps: any[] = [];
      
      try {
        const remoteData = JSON.parse(text);
        if (Array.isArray(remoteData)) {
          remoteApps = remoteData;
        } else if (remoteData && typeof remoteData === 'object') {
          const potential = remoteData.data?.data || remoteData.data || remoteData.applications || remoteData.records;
          if (Array.isArray(potential)) remoteApps = potential;
          else if (remoteData.ID || remoteData.id) remoteApps = [remoteData];
        }
      } catch (e) {
        if (text.includes('Response') || text.includes('Fatal error') || text.includes('Internal Server Error')) {
           setSyncError('API Error: Server encountered a fatal crash.');
        } else {
           setSyncError('Invalid data received from server.');
        }
        setIsLiveMode(false);
        return;
      }
      
      setIsLiveMode(true);
      setSyncError(null);
      
      setApplications(prev => {
        const mappedRemote = remoteApps.map((app: any) => {
          if (!app || typeof app !== 'object') return null;
          
          const recordId = String(app.ID || app.id || `api_${Math.random()}`);
          const idInfo = normalizeIdentity(app);
          
          const rawStatus = String(app.status || app.application_status || 'Pending').toLowerCase().trim();
          let normalizedStatus = ApplicationStatus.PENDING;
          if (['approved', 'active', 'accepted', 'verified', '1', 'success'].includes(rawStatus)) normalizedStatus = ApplicationStatus.APPROVED;
          else if (['rejected', 'denied', 'failed', 'disapproved', '0'].includes(rawStatus)) normalizedStatus = ApplicationStatus.REJECTED;
          else if (['issued', 'completed', 'released', '2'].includes(rawStatus)) normalizedStatus = ApplicationStatus.ISSUED;

          const rawType = String(app.application_type || app.type || 'Registration').toLowerCase().trim();
          let normalizedType: ApplicationType = ApplicationType.REGISTRATION;
          if (rawType.includes('renewal')) normalizedType = ApplicationType.ID_RENEWAL;
          else if (rawType.includes('replacement')) normalizedType = ApplicationType.ID_REPLACEMENT;
          else if (rawType.includes('new id')) normalizedType = ApplicationType.ID_NEW;
          else if (rawType.includes('cash')) normalizedType = ApplicationType.BENEFIT_CASH;
          else if (rawType.includes('philhealth')) normalizedType = ApplicationType.PHILHEALTH;

          return {
            id: recordId,
            userId: String(app.user_id || app.userId || `cloud_${recordId}`),
            userName: idInfo.fullName,
            type: normalizedType, 
            status: normalizedStatus,
            date: app.date_created ? app.date_created.split(' ')[0] : (app.created_at ? app.created_at.split('T')[0] : (app.date || new Date().toISOString().split('T')[0])),
            description: app.description || app.remarks || 'Database Registry Entry',
            documents: app.document_url ? [app.document_url] : (app.documents || app.attachments || []),
            formData: idInfo.formData,
            rejectionReason: app.rejection_reason || app.rejection_remarks || ''
          };
        }).filter(Boolean) as Application[];

        const filteredPrev = prev.filter(p => !mappedRemote.some(r => r.id === p.id));
        return [...mappedRemote, ...filteredPrev].sort((a, b) => 
          new Date(b.date).getTime() - new Date(a.date).getTime()
        );
      });
    } catch (error) {
      console.error('[APPS] Sync error:', error);
      setSyncError('Network error connecting to DB.');
    }
  }, [getAuthHeaders]);

  const login = async (username, password): Promise<User | null> => {
    try {
      const response = await fetch(AUTH_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ 
          username, 
          password,
          email: username.includes('@') ? username : undefined
        })
      });

      if (response.ok) {
        const data = await response.json();
        const token = data.token || data.access_token || data.data?.token;
        const apiUser = data.user || data.data?.user || data;

        if (token) {
          localStorage.setItem('osca_auth_token', token);
        }

        const roleId = Number(apiUser.role_id || apiUser.role || 5);
        let mappedRole: Role = Role.CITIZEN;
        switch (roleId) {
          case 1: mappedRole = Role.SUPER_ADMIN; break;
          case 2: mappedRole = Role.ADMIN; break;
          case 3: mappedRole = Role.ENCODER; break;
          case 4: mappedRole = Role.APPROVER; break;
          default: mappedRole = Role.CITIZEN; break;
        }

        // Fix: Renamed seniorIdNumber to pwdIdNumber to match User type
        const authenticatedUser: User = {
          id: String(apiUser.ID || apiUser.id || username),
          name: apiUser.name || apiUser.fullname || username,
          role: mappedRole,
          email: apiUser.email || `${username}@email.com`,
          avatarUrl: apiUser.avatarUrl || apiUser.profile_photo_url || FEMALE_AVATAR,
          birthDate: apiUser.birthdate || apiUser.birth_date || apiUser.birthDate || '1960-01-01',
          address: apiUser.address || 'San Juan City',
          pwdIdNumber: apiUser.senior_id_number || apiUser.seniorIdNumber || ''
        };

        setCurrentUser(authenticatedUser);
        localStorage.setItem('osca_current_user', JSON.stringify(authenticatedUser));
        return authenticatedUser;
      }
    } catch (e) {
      console.warn('[AUTH] Remote failure, trying mock data.', e);
    }

    const mockUser = users.find(u => (u.username === username || u.email === username) && u.password === password);
    if (mockUser) {
      setCurrentUser(mockUser);
      localStorage.setItem('osca_current_user', JSON.stringify(mockUser));
      localStorage.setItem('osca_auth_token', 'mock_token');
      return mockUser;
    }
    return null;
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('osca_current_user');
    localStorage.removeItem('osca_auth_token');
  };

  const addApplication = async (app: Omit<Application, 'id' | 'status' | 'date'>): Promise<{ ok: boolean; error?: string }> => {
    const fd = (app.formData || {}) as any;
    const birthDateStr = fd.birthDate || '';
    const ageValue = calculateAge(birthDateStr);
    
    // Aligned to SQL log format: YYYY-MM-DD 00:00:00
    const formattedBirthdate = birthDateStr ? `${birthDateStr} 00:00:00` : null;

    let cleanContact = String(fd.contactNumber || '').replace(/\D/g, '');
    if (cleanContact.length > 11) cleanContact = cleanContact.slice(-11);

    // Explicitly mapping payload to 'applications' table structure from SQL log
    const payload = {
      last_name: fd.lastName || '',
      first_name: fd.firstName || '',
      middle_name: fd.middleName || '',
      suffix: fd.suffix || '',
      email: fd.email || '',
      contact_number: cleanContact,
      citizenship: fd.citizenship || 'Filipino',
      house_no: fd.houseNo || '',
      street: fd.street || '',
      barangay: fd.barangay || '',
      city_municipality: fd.city || '',
      province: fd.province || 'Metro Manila',
      district: fd.district || '', 
      age: ageValue,
      gender: fd.sex || '',
      civil_status: fd.civil_status || '',
      birthdate: formattedBirthdate,
      birthplace: fd.birthPlace || '',
      living_arrangement: fd.livingArrangement || '',
      is_pensioner: fd.isPensioner ? 1 : 0,
      pension_source: fd.pensionSource || '',
      pension_amount: String(fd.pensionAmount || '0'),
      has_illness: fd.hasIllness ? 1 : 0,
      illness_details: fd.illnessDetails || '',
      application_type: app.type,
      status: 'Pending',
      document_url: app.documents && app.documents.length > 0 ? app.documents[0] : 'https://via.placeholder.com/150',
      user_id: Number(String(app.userId).replace(/\D/g, '')) || Date.now()
    };

    try {
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });

      const rawText = await response.text();
      let errData: any = {};
      try {
          errData = JSON.parse(rawText);
      } catch (e) {
          if (rawText.includes('SQLSTATE[22003]')) {
             return { ok: false, error: 'DATABASE ERROR: Mobile Number value is out of range for server storage. Please contact IT support.' };
          }
          if (rawText.includes('SQLSTATE') || rawText.includes('Class') || rawText.includes('Response')) {
             return { ok: false, error: 'DATABASE ERROR: System rejected the record format or server is missing handlers.' };
          }
          errData = { message: 'Submission failed: Unresponsive gateway.' };
      }

      if (response.ok) {
        syncApplications();
        return { ok: true };
      } else {
        return { ok: false, error: errData.message || 'Validation failed: Check required fields.' };
      }
    } catch (e: any) {
      return { ok: false, error: e.message || 'Network connection lost.' };
    }
  };

  const updateApplicationData = async (id: string, updates: any): Promise<{ ok: boolean; error?: string }> => {
    setActionError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(updates)
      });

      if (!response.ok) {
        const errText = await response.text();
        return { ok: false, error: errText };
      }

      await syncApplications();
      return { ok: true };
    } catch (e: any) {
      return { ok: false, error: e.message };
    }
  };

  const updateApplicationStatus = async (id: string, status: ApplicationStatus, reason?: string) => {
    setActionError(null);
    
    // Optimistically update local UI
    setApplications(prev => prev.map(app => 
      app.id === id ? { ...app, status, rejectionReason: reason || '' } : app
    ));

    try {
      // FIX: Server rejected lowercase 'approved'. 
      // Using original Title Case enum strings to satisfy backend validation.
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ 
          status: status, 
          application_status: status, 
          rejection_reason: reason,
          remarks: reason
        })
      });

      if (!response.ok) {
        const errText = await response.text();
        console.error('[API] Server rejected status update:', errText);
        
        let displayError = `API Error ${response.status}`;
        try {
           const errJson = JSON.parse(errText);
           
           if (errJson.message && errJson.message.includes('selected status is invalid')) {
              displayError = `VALIDATION ERROR: The server rejected the status value '${status}'. Please contact system administrator.`;
           }
           else if (response.status === 404 || (errJson.message && errJson.message.includes('No query results'))) {
              displayError = `NOT FOUND: The record ID #${id} no longer exists in the cloud database. Please click 'Refresh Database' to reconcile IDs.`;
           }
           else if (errJson.error && (errJson.error.includes('Duplicate entry') || errJson.error.includes('SQLSTATE[23000]'))) {
              displayError = `APPROVAL FAILED: An existing account uses this email address. Duplicates are not allowed in the user database.`;
           } else {
              displayError = errJson.message || errJson.error || displayError;
           }
        } catch(e) {}
        
        setActionError(displayError);
        throw new Error(displayError);
      }

      await syncApplications();
      if (status === ApplicationStatus.APPROVED) {
        await fetchMasterlist();
      }
    } catch (e: any) {
      console.error('[API] Status update failed. Restoring queue state...', e);
      await syncApplications();
    }
  };

  const addComplaint = (complaint: Omit<Complaint, 'id' | 'status' | 'date'>) => {
    const newComplaint: Complaint = {
      ...complaint,
      id: `comp_${Date.now()}`,
      status: 'Open',
      date: new Date().toISOString().split('T')[0]
    };
    setComplaints(prev => [newComplaint, ...prev]);
  };

  const verifyIdentity = (id: string) => {
    return registryRecords.find(r => r.id === id);
  };

  const issueIdCard = (appId: string) => {
    setApplications(prev => prev.map(app => {
      if (app.id === appId) {
        const user = users.find(u => u.id === app.userId);
        if (user) {
          // Fix: Renamed seniorId fields to pwdId fields to match User type
          const updatedUser: User = {
            ...user,
            pwdIdNumber: `PWD-2024-${Math.floor(1000 + Math.random() * 9000)}`,
            pwdIdIssueDate: new Date().toISOString().split('T')[0],
            pwdIdExpiryDate: new Date(Date.now() + 3 * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
          };
          setUsers(uPrev => uPrev.map(u => u.id === user.id ? updatedUser : u));
          if (currentUser?.id === user.id) setCurrentUser(updatedUser);
        }
        return { ...app, status: ApplicationStatus.ISSUED };
      }
      return app;
    }));
    
    fetch(`${API_BASE_URL}/${appId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ 
        status: ApplicationStatus.ISSUED,
        application_status: ApplicationStatus.ISSUED
      })
    }).then(() => syncApplications()).catch(() => {});
  };

  const updateUser = (userId: string, updates: Partial<User>) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, ...updates } : u));
    if (currentUser?.id === userId) {
      setCurrentUser(prev => prev ? { ...prev, ...updates } : null);
    }
  };

  useEffect(() => {
    if (currentUser && currentUser.role !== Role.CITIZEN) {
      syncApplications();
      fetchMasterlist();
    }
  }, [currentUser, syncApplications, fetchMasterlist]);

  return (
    <AppContext.Provider value={{
      currentUser, login, logout, users, applications, complaints,
      registryRecords, masterlistRecords, addApplication, updateApplicationStatus,
      updateApplicationData,
      addComplaint, verifyIdentity, issueIdCard, updateUser,
      syncApplications, fetchMasterlist, fetchExternalRegistry, syncError, 
      actionError, setActionError, registryError, isLiveMode
    }}>
      {children}
    </AppContext.Provider>
  );
};
