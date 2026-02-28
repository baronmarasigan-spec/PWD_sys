
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { ApplicationStatus, ApplicationType, Role, User, RegistryRecord, Application } from '../../types';
import { 
  CheckCircle, XCircle, Clock, Archive, Search, 
  FileText, X, MapPin, Phone, Mail, Edit2, Save,
  Calendar, UserCheck, AlertCircle, Info, Upload,
  ArrowLeft, ArrowRight, User as UserIcon, Heart, Banknote, HelpCircle, UserPlus, Eye, Download, File, UserMinus, RefreshCw, ZoomIn, ZoomOut, ChevronDown, Filter, ArrowUpDown, ArrowUp, ArrowDown, HelpCircle as QuestionMark, Globe, MapPinned, ShieldCheck, Fingerprint, Activity, ShieldAlert, Database, CloudOff, Stethoscope, UserCircle, Briefcase, Home, Layers, ClipboardList
} from 'lucide-react';

const calculateAge = (birthDate: string): number => {
  if (!birthDate) return 0;
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age < 0 ? 0 : age;
};

const METRO_MANILA_LOCATIONS: Record<string, { districts: string[], barangays: Record<string, string[]> }> = {
  "San Juan City": {
    districts: ["District 1", "District 2"],
    barangays: {
      "District 1": [
        "Addition Hills", "Balong-Bato", "Batis", "Corazon de Jesus", "Ermitaño", 
        "Isabelita", "Kabayanan", "Little Baguio", "Maytunas", 
        "Onse", "Pasadeña", "Pedro Cruz", "Progreso", "Rivera", "Salapan", 
        "San Perfecto", "Santa Lucia", "Tibagan"
      ],
      "District 2": ["Greenhills", "West Crame"]
    }
  }
};

export const AdminRegistered: React.FC = () => {
  const { tab } = useParams<{ tab: string }>();
  const navigate = useNavigate();
  const { applications, updateApplicationStatus, updateApplicationData, syncApplications, syncError, actionError, setActionError, isLiveMode, registryRecords, fetchExternalRegistry, addApplication } = useApp();
  
  // State
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ApplicationStatus>(
    tab === 'approval' ? ApplicationStatus.PENDING : 
    tab === 'approved' ? ApplicationStatus.APPROVED : 
    tab === 'disapproved' ? ApplicationStatus.REJECTED : 'all'
  );
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  // Walk-in Wizard State
  const [isRegistering, setIsRegistering] = useState<RegistryRecord | boolean | null>(null);
  const [walkInStep, setWalkInStep] = useState(1);
  
  const [formData, setFormData] = useState({
    firstName: '', middleName: '', lastName: '', suffix: '', email: '', birthDate: '', birthPlace: '', sex: '', citizenship: 'Filipino', civilStatus: '',
    houseNo: '', street: '', barangay: '', district: '', city: 'San Juan City', province: 'Metro Manila', contactNumber: '',
    livingArrangement: '', isPensioner: false, pensionSource: '', pensionAmount: '', hasIllness: false, illnessDetails: '',
    emergencyContactPerson: '', emergencyContactNumber: '', joinFederation: false
  });
  const [files, setFiles] = useState<string[]>([]);

  // Review & Confirmation State
  const [viewingApp, setViewingApp] = useState<Application | null>(null);
  const [rejectingApp, setRejectingApp] = useState<Application | null>(null);
  const [confirmingApproveApp, setConfirmingApproveApp] = useState<Application | null>(null);
  const [rejectionRemarks, setRejectionRemarks] = useState('');

  // Sync logic
  const triggerManualSync = useCallback(async () => {
    setIsSyncing(true);
    try {
      await syncApplications();
      setLastSync(new Date().toLocaleTimeString());
    } finally {
      setTimeout(() => setIsSyncing(false), 800);
    }
  }, [syncApplications]);

  useEffect(() => {
    if (tab !== 'walk-in') triggerManualSync();
  }, [tab, triggerManualSync]);

  useEffect(() => {
    if (tab === 'walk-in') {
      fetchExternalRegistry('LCR');
      fetchExternalRegistry('PWD');
    }
  }, [tab, fetchExternalRegistry]);

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const target = e.target as HTMLInputElement;
    const { name, value, type } = target;
    if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: target.checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const startRegistration = (record?: RegistryRecord) => {
    if (record) {
      setFormData({
        ...formData,
        firstName: record.firstName || '',
        middleName: record.middleName || '',
        lastName: record.lastName || '',
        suffix: record.suffix || '',
        birthDate: record.birthDate || '',
        birthPlace: record.birthPlace || '',
        sex: record.sex || '',
        civilStatus: record.civilStatus || '',
        citizenship: record.citizenship || 'Filipino',
        houseNo: record.houseNo || '',
        street: record.street || '',
        barangay: record.barangay || '',
        district: record.district || '',
        city: record.city || 'San Juan City',
        province: record.province || 'Metro Manila',
      });
      setIsRegistering(record);
    } else {
      setIsRegistering(true);
    }
    setWalkInStep(1);
  };

  const handleWalkInSubmit = async () => {
    setIsSyncing(true);
    const fullName = `${formData.firstName} ${formData.middleName ? formData.middleName + ' ' : ''}${formData.lastName} ${formData.suffix}`.trim();
    const res = await addApplication({
      userId: `walk_${Date.now()}`,
      userName: fullName,
      type: ApplicationType.REGISTRATION,
      description: `Walk-in Admin Assisted Enrollment. Record reflected in cloud database.`,
      documents: files,
      formData: { ...formData, address: `${formData.houseNo} ${formData.street}, ${formData.barangay}, ${formData.city}` }
    });

    if (res.ok) {
      setIsRegistering(null);
      setStatusFilter(ApplicationStatus.PENDING);
      setSuccessMessage("Walk-in record successfully reflected in application table.");
      setTimeout(() => setSuccessMessage(null), 5000);
      navigate('/admin/registered/all');
    }
    setIsSyncing(false);
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rejectingApp) {
        await updateApplicationStatus(rejectingApp.id, ApplicationStatus.REJECTED, rejectionRemarks);
        setRejectingApp(null);
        setRejectionRemarks('');
        setViewingApp(null);
        setSuccessMessage(`Application #${rejectingApp.id} status updated to REJECTED. Record remains in database.`);
        setTimeout(() => setSuccessMessage(null), 5000);
    }
  };

  const handleConfirmApprove = async () => {
    if (confirmingApproveApp) {
      await updateApplicationStatus(confirmingApproveApp.id, ApplicationStatus.APPROVED);
      setConfirmingApproveApp(null);
      setViewingApp(null);
      setSuccessMessage(`Application #${confirmingApproveApp.id} status updated to APPROVED. Identity record copied to Masterlist.`);
      setTimeout(() => setSuccessMessage(null), 5000);
    }
  };

  const counts = useMemo(() => {
    const regs = applications.filter(a => String(a.type || '').toLowerCase() === 'registration');
    return {
      all: regs.length,
      pending: regs.filter(a => a.status === ApplicationStatus.PENDING).length,
      clarification: regs.filter(a => a.status === ApplicationStatus.CLARIFICATION).length,
      approved: regs.filter(a => a.status === ApplicationStatus.APPROVED).length,
      rejected: regs.filter(a => a.status === ApplicationStatus.REJECTED).length,
    };
  }, [applications]);

  const filteredApps = useMemo(() => {
    const registrations = applications.filter(a => String(a.type || '').toLowerCase() === 'registration');
    let list = registrations;
    if (statusFilter !== 'all') {
      list = list.filter(a => a.status === statusFilter);
    }
    if (searchTerm) {
      const query = searchTerm.toLowerCase();
      list = list.filter(a => 
        String(a.userName || '').toLowerCase().includes(query) || 
        String(a.id || '').toLowerCase().includes(query)
      );
    }
    return list;
  }, [applications, statusFilter, searchTerm]);

  const ApplicationReviewModal = ({ app, onClose }: { app: Application, onClose: () => void }) => {
    const [isEditMode, setIsEditMode] = useState(false);
    const [editData, setEditData] = useState({
        first_name: app.formData?.firstName || '',
        last_name: app.formData?.lastName || '',
        email: app.formData?.email || '',
        contact_number: app.formData?.contactNumber || ''
    });
    const [isSaving, setIsSaving] = useState(false);
    const [isClarifying, setIsClarifying] = useState(false);

    const verificationResults = useMemo(() => {
        if (!app.formData) return null;
        const record = registryRecords.find(r => 
            r.firstName.toLowerCase() === app.formData?.firstName.toLowerCase() && 
            r.lastName.toLowerCase() === app.formData?.lastName.toLowerCase()
        );
        
        const birthYear = app.formData.birthDate ? new Date(app.formData.birthDate).getFullYear() : null;
        const isBornBefore1962 = birthYear !== null && birthYear < 1962;
        
        return {
            record,
            isDeceased: record?.isDeceased,
            isSenior: record?.isSenior,
            isBornBefore1962,
            isDuplicate: applications.some(a => a.id !== app.id && a.userName === app.userName && a.status === ApplicationStatus.APPROVED)
        };
    }, [app, registryRecords, applications]);

    const handleSaveEdit = async () => {
        setIsSaving(true);
        const res = await updateApplicationData(app.id, editData);
        if (res.ok) {
            setIsEditMode(false);
            setViewingApp(prev => prev ? { 
                ...prev, 
                userName: `${editData.first_name} ${editData.last_name}`,
                formData: prev.formData ? { ...prev.formData, ...editData, firstName: editData.first_name, lastName: editData.last_name } : undefined
            } : null);
        }
        setIsSaving(false);
    };

    const isConflict = actionError?.includes('exists for this email') || actionError?.includes('Duplicate entry');
    
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
        <div className="bg-white w-full max-w-4xl max-h-[90vh] rounded-[2.5rem] shadow-2xl relative z-20 flex flex-col overflow-hidden animate-scale-up">
           <div className="bg-[#1e419c] p-8 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-4">
                  <div className="p-3 bg-white/10 rounded-2xl">
                      <UserCheck size={24} />
                  </div>
                  <div>
                      <h2 className="text-xl font-normal uppercase tracking-widest">Enrollment Record Review</h2>
                      <p className="text-[10px] text-white/60 font-medium uppercase tracking-widest mt-1">Application ID: {app.id}</p>
                  </div>
              </div>
              <div className="flex items-center gap-4">
                  <button 
                    onClick={() => setIsEditMode(!isEditMode)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-medium uppercase tracking-widest transition-all ${isEditMode ? 'bg-amber-50 text-[#1e419c]' : 'bg-white/10 text-white hover:bg-white/20'}`}
                  >
                    {isEditMode ? <X size={14} /> : <Edit2 size={14} />}
                    {isEditMode ? 'Cancel Edit' : 'Edit Info'}
                  </button>
                  <button onClick={onClose} className="p-2 text-white/60 hover:text-white transition-colors">
                    <X size={24} />
                  </button>
              </div>
           </div>

           <div className="flex-1 overflow-y-auto p-10 custom-scrollbar space-y-10 bg-slate-50">
              {actionError && (
                  <div className="bg-red-50 border-2 border-red-100 p-6 rounded-[2rem] flex items-start gap-4 animate-shake">
                    <ShieldAlert className="text-red-600 shrink-0" size={24} />
                    <div className="space-y-1 flex-1">
                        <p className="text-xs font-medium text-red-900 uppercase tracking-widest">Database Sync Error</p>
                        <p className="text-sm text-red-700 font-medium leading-relaxed">{actionError}</p>
                        {isConflict && !isEditMode && (
                            <button 
                                onClick={() => setIsEditMode(true)}
                                className="mt-3 px-4 py-2 bg-red-600 text-white text-[10px] font-medium uppercase rounded-lg shadow-lg hover:bg-red-700 transition-all"
                            >
                                Edit Information to Resolve Conflict
                            </button>
                        )}
                    </div>
                  </div>
              )}

              <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm space-y-6">
                <h4 className="text-[10px] font-medium text-slate-400 uppercase tracking-[0.2em] border-b border-slate-50 pb-3 flex items-center gap-2">
                    <ShieldCheck size={14} className="text-emerald-500" /> System Verification
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className={`p-4 rounded-2xl border ${verificationResults?.record ? 'bg-emerald-50 border-emerald-100' : 'bg-red-50 border-red-100'}`}>
                        <p className="text-[9px] font-semibold uppercase tracking-widest mb-1">Registry Match</p>
                        <p className={`text-sm font-bold ${verificationResults?.record ? 'text-emerald-700' : 'text-red-700'}`}>
                            {verificationResults?.record ? `MATCH FOUND (${verificationResults.record.type})` : 'NO RECORD FOUND'}
                        </p>
                    </div>
                    <div className={`p-4 rounded-2xl border ${verificationResults?.isDeceased ? 'bg-red-50 border-red-100' : 'bg-emerald-50 border-emerald-100'}`}>
                        <p className="text-[9px] font-semibold uppercase tracking-widest mb-1">Deceased Status (LCR)</p>
                        <p className={`text-sm font-bold ${verificationResults?.isDeceased ? 'text-red-700' : 'text-emerald-700'}`}>
                            {verificationResults?.isDeceased ? 'DECEASED' : 'ACTIVE'}
                        </p>
                    </div>
                    <div className={`p-4 rounded-2xl border ${verificationResults?.isSenior ? 'bg-amber-50 border-amber-100' : 'bg-emerald-50 border-emerald-100'}`}>
                        <p className="text-[9px] font-semibold uppercase tracking-widest mb-1">Senior Status (OSCA)</p>
                        <p className={`text-sm font-bold ${verificationResults?.isSenior ? 'text-amber-700' : 'text-emerald-700'}`}>
                            {verificationResults?.isSenior ? 'SENIOR CITIZEN' : 'NON-SENIOR'}
                        </p>
                    </div>
                    <div className={`p-4 rounded-2xl border ${verificationResults?.isBornBefore1962 ? 'bg-red-50 border-red-100' : 'bg-emerald-50 border-emerald-100'}`}>
                        <p className="text-[9px] font-semibold uppercase tracking-widest mb-1">Eligibility Check</p>
                        <p className={`text-sm font-bold ${verificationResults?.isBornBefore1962 ? 'text-red-700' : 'text-emerald-700'}`}>
                            {verificationResults?.isBornBefore1962 ? 'INELIGIBLE (BORN < 1962)' : 'ELIGIBLE AGE'}
                        </p>
                    </div>
                    <div className={`p-4 rounded-2xl border ${verificationResults?.isDuplicate ? 'bg-red-50 border-red-100' : 'bg-emerald-50 border-emerald-100'}`}>
                        <p className="text-[9px] font-semibold uppercase tracking-widest mb-1">Duplication Check</p>
                        <p className={`text-sm font-bold ${verificationResults?.isDuplicate ? 'text-red-700' : 'text-emerald-700'}`}>
                            {verificationResults?.isDuplicate ? 'DUPLICATE FOUND' : 'UNIQUE RECORD'}
                        </p>
                    </div>
                </div>
              </div>

              <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm space-y-6">
                <div className="flex justify-between items-center border-b border-slate-50 pb-3">
                    <h4 className="text-[10px] font-medium text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                        <UserIcon size={14} className="text-primary-500" /> Identity Information
                    </h4>
                    {isEditMode && (
                        <button 
                            disabled={isSaving}
                            onClick={handleSaveEdit}
                            className="flex items-center gap-2 px-4 py-1.5 bg-emerald-600 text-white text-[10px] font-medium uppercase rounded-lg hover:bg-emerald-700 transition-all"
                        >
                            {isSaving ? <RefreshCw className="animate-spin" size={12}/> : <Save size={12}/>}
                            Save Changes
                        </button>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    <div className="lg:col-span-2">
                        <label className="text-[10px] text-slate-400 font-medium uppercase block mb-1">Full Legal Name</label>
                        {isEditMode ? (
                            <div className="flex gap-2">
                                <input className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 font-medium uppercase outline-none" value={editData.first_name} onChange={(e) => setEditData({...editData, first_name: e.target.value})} placeholder="First Name" />
                                <input className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 font-medium uppercase outline-none" value={editData.last_name} onChange={(e) => setEditData({...editData, last_name: e.target.value})} placeholder="Last Name" />
                            </div>
                        ) : (
                            <p className="font-medium text-slate-900 text-lg uppercase leading-tight">{app.userName}</p>
                        )}
                    </div>
                    <div>
                        <label className="text-[10px] text-slate-400 font-medium uppercase block mb-1">Birthdate</label>
                        <p className="font-medium text-slate-900">{app.formData?.birthDate || '---'}</p>
                    </div>
                    <div>
                        <label className="text-[10px] text-slate-400 font-medium uppercase block mb-1">Calculated Age</label>
                        <p className="font-medium text-slate-900">{app.formData?.birthDate ? calculateAge(app.formData.birthDate) : '---'} yrs old</p>
                    </div>
                </div>
              </div>

              <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm space-y-6">
                <h4 className="text-[10px] font-medium text-slate-400 uppercase tracking-[0.2em] border-b border-slate-50 pb-3 flex items-center gap-2">
                    <MapPin size={14} className="text-secondary-500" /> Residency & Communication
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="md:col-span-2">
                        <label className="text-[10px] text-slate-400 font-medium uppercase block mb-1">Residential Address</label>
                        <p className="font-medium text-slate-900 text-sm uppercase leading-relaxed">{app.formData?.address}</p>
                    </div>
                    <div>
                        <label className="text-[10px] text-slate-400 font-medium uppercase block mb-1">Contact Details</label>
                        {isEditMode ? (
                            <div className="space-y-2">
                                <input className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 font-medium outline-none" value={editData.email} onChange={(e) => setEditData({...editData, email: e.target.value})} placeholder="Email" />
                                <input className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 font-medium outline-none" value={editData.contact_number} onChange={(e) => setEditData({...editData, contact_number: e.target.value})} placeholder="Phone" />
                            </div>
                        ) : (
                            <div className="space-y-1">
                                <p className="font-medium text-slate-900 text-sm lowercase">{app.formData?.email || 'no email'}</p>
                                <p className="font-medium text-primary-600 text-lg font-mono tracking-wider">{app.formData?.contactNumber}</p>
                            </div>
                        )}
                    </div>
                </div>
              </div>

              {app.documents && app.documents.length > 0 && (
                <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm space-y-6">
                    <h4 className="text-[10px] font-medium text-slate-400 uppercase tracking-[0.2em] border-b border-slate-50 pb-3 flex items-center gap-2">
                        <FileText size={14} className="text-blue-500" /> Submitted Documents
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {app.documents.map((doc, idx) => (
                            <div key={idx} className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-2xl group hover:bg-white transition-all shadow-sm">
                                <div className="flex items-center gap-3 overflow-hidden">
                                    <File size={18} className="text-slate-400" />
                                    <span className="text-xs font-medium text-slate-700 truncate max-w-[200px]">{doc}</span>
                                </div>
                                <div className="flex gap-2">
                                  <button className="p-2 text-slate-400 hover:text-primary-600 transition-all"><Eye size={16}/></button>
                                  <button className="p-2 text-slate-400 hover:text-primary-600 transition-all"><Download size={16}/></button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
              )}
           </div>

           <div className="p-8 bg-white border-t border-slate-100 flex justify-end gap-3 shrink-0">
               {app.status === ApplicationStatus.PENDING || app.status === ApplicationStatus.CLARIFICATION ? (
                   <>
                       {isClarifying ? (
                           <div className="flex-1 flex gap-3 animate-fade-in">
                               <input 
                                   className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm outline-none focus:border-blue-500" 
                                   placeholder="Enter clarification instructions..."
                                   value={rejectionRemarks}
                                   onChange={(e) => setRejectionRemarks(e.target.value)}
                               />
                               <button 
                                   onClick={async () => {
                                       await updateApplicationStatus(app.id, ApplicationStatus.CLARIFICATION, rejectionRemarks);
                                       setIsClarifying(false);
                                       setViewingApp(null);
                                       setSuccessMessage("Clarification request sent to citizen.");
                                   }}
                                   className="px-6 py-2 bg-blue-600 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest"
                               >
                                   Send
                               </button>
                               <button onClick={() => setIsClarifying(false)} className="px-4 py-2 text-slate-400 text-[10px] font-bold uppercase">Cancel</button>
                           </div>
                       ) : (
                           <>
                               <button onClick={() => setIsClarifying(true)} className="px-8 py-3 border-2 border-blue-200 text-blue-600 rounded-xl font-medium text-[10px] uppercase tracking-widest hover:bg-blue-50 transition-all">For Clarification</button>
                               <button onClick={() => setRejectingApp(app)} className="px-8 py-3 border-2 border-slate-200 text-slate-500 rounded-xl font-medium text-[10px] uppercase tracking-widest hover:bg-red-50 hover:text-red-600 transition-all">Reject Record</button>
                               <button 
                                   disabled={isEditMode || isSaving || verificationResults?.isDeceased || verificationResults?.isBornBefore1962 || verificationResults?.isDuplicate} 
                                   onClick={() => setConfirmingApproveApp(app)} 
                                   className="px-12 py-3 bg-emerald-600 text-white rounded-xl font-medium text-[10px] uppercase tracking-widest shadow-xl hover:bg-emerald-700 transition-all disabled:opacity-50"
                               >
                                   Approve & Register
                               </button>
                           </>
                       )}
                   </>
               ) : (
                   <button onClick={onClose} className="px-12 py-3 bg-[#1e419c] text-white rounded-xl font-medium uppercase tracking-widest">Close Record</button>
               )}
           </div>
        </div>
      </div>
    );
  };

  if (tab === 'walk-in') {
    const registryResults = registryRecords.filter(r => 
        r.lastName.toLowerCase().includes(searchTerm.toLowerCase()) || 
        r.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.id.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
      <div className="space-y-6 animate-fade-in">
        <header className="flex justify-between items-end">
          <div>
            <h1 className="text-[32px] font-normal text-slate-800">Walk-in enrollment</h1>
            <p className="text-slate-500 font-medium">Search Node database or initiate new manual enrollment.</p>
          </div>
          <button onClick={() => startRegistration()} className="px-6 py-3 bg-[#1e419c] text-white rounded-2xl font-medium text-[10px] uppercase tracking-widest flex items-center gap-2 shadow-xl hover:opacity-90 transition-all"><UserPlus size={14} /> New Entry</button>
        </header>

        <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-8 border-b border-slate-100 bg-slate-50/50">
             <div className="relative max-w-xl">
               <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
               <input type="text" placeholder="Search registry node..." className="w-full pl-14 pr-6 py-4 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-[#1e419c]/10 focus:border-[#1e419c] transition-all font-medium text-sm text-slate-900 uppercase" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
             </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-[#1e419c] text-white text-[10px] font-normal uppercase tracking-[0.2em]">
                <tr><th className="p-8">Remote ID</th><th className="p-8">Full Name</th><th className="p-8">Registry Node</th><th className="p-8">Birthdate</th><th className="p-8 text-right">Enrollment</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {registryResults.map(record => (
                  <tr key={record.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-8 font-mono text-[10px] font-medium text-slate-400">{record.id}</td>
                    <td className="p-8"><span className="font-medium text-slate-800 uppercase tracking-tight text-sm">{record.lastName}, {record.firstName}</span></td>
                    <td className="p-8"><span className={`px-2 py-0.5 rounded text-[9px] font-medium uppercase tracking-widest ${record.type === 'LCR' ? 'bg-primary-50 text-primary-600 border border-primary-100' : 'bg-blue-50 text-blue-600 border border-blue-100'}`}>{record.type} Node</span></td>
                    <td className="p-8 text-xs font-medium text-slate-500 uppercase">{record.birthDate}</td>
                    <td className="p-8 text-right"><button onClick={() => startRegistration(record)} className="px-6 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl font-medium text-[10px] uppercase tracking-widest hover:bg-[#1e419c] hover:text-white transition-all shadow-sm">Enroll Citizen</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {isRegistering && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={() => setIsRegistering(null)} />
            <div className="bg-white w-full max-w-5xl max-h-[90vh] rounded-[2.5rem] shadow-2xl relative z-20 flex flex-col overflow-hidden animate-scale-up">
              <div className="bg-[#1e419c] p-8 text-white flex items-center justify-between shrink-0">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white/10 rounded-2xl"><UserCheck size={24} /></div>
                  <div>
                    <h2 className="text-xl font-normal uppercase tracking-widest leading-none">Registry Enrollment Form</h2>
                    <p className="text-[10px] text-white/60 font-medium uppercase mt-1.5">
                      Step {walkInStep} of 3 {typeof isRegistering === 'object' && isRegistering !== null ? ` - ${(isRegistering as RegistryRecord).firstName} ${(isRegistering as RegistryRecord).lastName}` : ''}
                    </p>
                  </div>
                </div>
                <button onClick={() => setIsRegistering(null)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={24} /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-10 custom-scrollbar space-y-8 bg-slate-50">
                <div className="flex items-center gap-4 px-4 mb-10">
                   {[1, 2, 3].map(s => <div key={s} className={`h-2 flex-1 rounded-full transition-all duration-500 ${walkInStep >= s ? 'bg-[#1e419c]' : 'bg-slate-200'}`}></div>)}
                </div>
                {walkInStep === 1 && (
                  <div className="animate-fade-in-up space-y-8">
                     <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm space-y-6">
                        <h4 className="text-[10px] font-medium text-slate-400 uppercase tracking-[0.2em] border-b border-slate-50 pb-3">Part 1: Identity & Residency</h4>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
                           <div className="space-y-1.5"><label className="text-[9px] font-medium text-slate-400 uppercase ml-1">First Name</label><input name="firstName" value={formData.firstName} onChange={handleFormChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 font-medium uppercase outline-none focus:border-[#1e419c]" /></div>
                           <div className="space-y-1.5"><label className="text-[9px] font-medium text-slate-400 uppercase ml-1">Middle Name</label><input name="middleName" value={formData.middleName} onChange={handleFormChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 font-medium uppercase outline-none focus:border-[#1e419c]" /></div>
                           <div className="space-y-1.5"><label className="text-[9px] font-medium text-slate-400 uppercase ml-1">Last Name</label><input name="lastName" value={formData.lastName} onChange={handleFormChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 font-medium uppercase outline-none focus:border-[#1e419c]" /></div>
                           <div className="space-y-1.5"><label className="text-[9px] font-medium text-slate-400 uppercase ml-1">Suffix</label><input name="suffix" value={formData.suffix} onChange={handleFormChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 font-medium uppercase outline-none focus:border-[#1e419c]" /></div>
                           <div className="space-y-1.5"><label className="text-[9px] font-medium text-slate-400 uppercase ml-1">Birthdate</label><input type="date" name="birthDate" value={formData.birthDate} onChange={handleFormChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 font-medium outline-none focus:border-[#1e419c]" /></div>
                           <div className="space-y-1.5"><label className="text-[9px] font-medium text-slate-400 uppercase ml-1">Gender</label><select name="sex" value={formData.sex} onChange={handleFormChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 font-medium outline-none focus:border-[#1e419c]"><option value="">Select</option><option value="Male">Male</option><option value="Female">Female</option></select></div>
                           <div className="space-y-1.5 md:col-span-2"><label className="text-[9px] font-medium text-slate-400 uppercase ml-1">Birth Place</label><input name="birthPlace" value={formData.birthPlace} onChange={handleFormChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 font-medium uppercase outline-none focus:border-[#1e419c]" /></div>
                        </div>
                        <div className="h-px bg-slate-50 my-4"></div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                           <div className="space-y-1.5"><label className="text-[9px] font-medium text-slate-400 uppercase ml-1">House No</label><input name="houseNo" value={formData.houseNo} onChange={handleFormChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 font-medium outline-none focus:border-[#1e419c]" /></div>
                           <div className="space-y-1.5 md:col-span-2"><label className="text-[9px] font-medium text-slate-400 uppercase ml-1">Street</label><input name="street" value={formData.street} onChange={handleFormChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 font-medium outline-none focus:border-[#1e419c]" /></div>
                           <div className="space-y-1.5"><label className="text-[9px] font-medium text-slate-400 uppercase ml-1">Barangay</label><select name="barangay" value={formData.barangay} onChange={handleFormChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 font-medium outline-none focus:border-[#1e419c]"><option value="">Select</option>{METRO_MANILA_LOCATIONS["San Juan City"].barangays["District 1"].map(b => <option key={b} value={b}>{b}</option>)}</select></div>
                           <div className="space-y-1.5"><label className="text-[9px] font-medium text-slate-400 uppercase ml-1">City</label><input readOnly value="San Juan City" className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 outline-none" /></div>
                           <div className="space-y-1.5"><label className="text-[9px] font-medium text-slate-400 uppercase ml-1">Email</label><input name="email" type="email" value={formData.email} onChange={handleFormChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 font-medium outline-none focus:border-[#1e419c]" /></div>
                        </div>
                     </div>
                  </div>
                )}
                {walkInStep === 2 && (
                  <div className="animate-fade-in-up space-y-8">
                    <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm space-y-8">
                       <h4 className="text-[10px] font-medium text-slate-400 uppercase tracking-[0.2em] border-b border-slate-50 pb-3">Part 2: Social Status</h4>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div className="space-y-4"><div className="flex items-center justify-between"><span className="text-sm font-medium text-slate-800">Is Pensioner?</span><input type="checkbox" name="isPensioner" checked={formData.isPensioner} onChange={handleFormChange} className="w-6 h-6 rounded-lg text-[#1e419c]" /></div>{formData.isPensioner && <div className="space-y-3 p-4 bg-slate-50 rounded-2xl border border-slate-100"><input name="pensionSource" placeholder="Source" value={formData.pensionSource} onChange={handleFormChange} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 font-medium uppercase outline-none" /><input name="pensionAmount" type="number" placeholder="Amount" value={formData.pensionAmount} onChange={handleFormChange} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 font-medium outline-none" /></div>}</div>
                          <div className="space-y-4"><div className="flex items-center justify-between"><span className="text-sm font-medium text-slate-800">Health Issues?</span><input type="checkbox" name="hasIllness" checked={formData.hasIllness} onChange={handleFormChange} className="w-6 h-6 rounded-lg text-red-600" /></div>{formData.hasIllness && <textarea name="illnessDetails" value={formData.illnessDetails} onChange={handleFormChange} placeholder="Details..." className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm text-slate-900 font-medium outline-none" rows={3} />}</div>
                       </div>
                    </div>
                  </div>
                )}
                {walkInStep === 3 && (
                   <div className="animate-fade-in-up space-y-8">
                      <div className="bg-[#1e419c] p-10 rounded-[2.5rem] text-white space-y-6"><div className="space-y-2"><label className="text-[10px] font-medium text-white/40 uppercase tracking-widest">Mobile Number</label><input name="contactNumber" value={formData.contactNumber} onChange={handleFormChange} maxLength={11} className="w-full bg-white/10 border border-white/10 rounded-xl px-6 py-4 text-white font-mono text-xl tracking-widest focus:border-[#1e419c] outline-none" placeholder="09XXXXXXXXX" /></div></div>
                      <div className="bg-white p-8 rounded-[2rem] border border-slate-200 space-y-6"><h4 className="text-[10px] font-medium text-slate-400 uppercase tracking-widest">Physical Documents</h4><div className="grid grid-cols-2 md:grid-cols-4 gap-4"><div className="relative border-2 border-dashed border-slate-200 rounded-2xl aspect-square flex flex-col items-center justify-center p-4 bg-slate-50 hover:bg-slate-100 transition-all cursor-pointer"><input type="file" multiple onChange={(e) => { if(e.target.files) setFiles([...files, ...Array.from(e.target.files).map((f: any) => f.name)]); }} className="absolute inset-0 opacity-0 cursor-pointer" /><Upload size={24} className="text-slate-400 mb-2" /><span className="text-[8px] font-medium uppercase text-slate-400">Attach REQUIREMENTS</span></div>{files.map((f, i) => <div key={i} className="bg-white border border-slate-200 rounded-2xl aspect-square p-3 flex flex-col justify-between relative"><button onClick={() => setFiles(files.filter((_, idx) => idx !== i))} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"><X size={10}/></button><FileText className="text-primary-500" size={24} /><span className="text-[8px] font-medium text-slate-500 uppercase truncate">{f}</span></div>)}</div></div>
                   </div>
                )}
              </div>
              <div className="p-8 bg-white border-t border-slate-100 flex justify-between items-center shrink-0"><button onClick={() => walkInStep === 1 ? setIsRegistering(null) : setWalkInStep(walkInStep - 1)} className="px-10 py-3 text-slate-400 hover:text-slate-600 font-medium text-[10px] uppercase tracking-widest rounded-xl">Previous</button><button onClick={() => walkInStep < 3 ? setWalkInStep(walkInStep + 1) : handleWalkInSubmit()} disabled={isSyncing} className="px-14 py-3 bg-[#1e419c] text-white font-medium text-[10px] uppercase tracking-widest rounded-xl shadow-xl hover:opacity-90 transition-all flex items-center gap-2">{isSyncing && <RefreshCw size={14} className="animate-spin" />}{walkInStep === 3 ? 'Finalize Enrollment' : 'Continue Step'}</button></div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 overflow-hidden ring-1 ring-black/5">
            <div className="p-8 border-b border-slate-100 bg-slate-50/40 space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="relative max-w-md w-full group"><Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 transition-colors group-focus-within:text-[#1e419c]" size={20} /><input type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Search queue..." className="w-full pl-14 pr-6 py-4 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-[#1e419c]/10 outline-none transition-all text-sm text-slate-900 font-medium uppercase tracking-tight" /></div>
                    <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-slate-100 text-[10px] font-medium text-slate-500 uppercase tracking-widest"><ClipboardList size={12} className="text-[#1e419c]" /> Persistent Records: {filteredApps.length}</div>
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100/50">
                    {[
                        { id: 'all', label: 'All Records', icon: Layers, count: counts.all },
                        { id: ApplicationStatus.PENDING, label: 'For Approval', icon: Clock, count: counts.pending },
                        { id: ApplicationStatus.CLARIFICATION, label: 'Clarification', icon: QuestionMark, count: counts.clarification },
                        { id: ApplicationStatus.APPROVED, label: 'Approved', icon: CheckCircle, count: counts.approved },
                        { id: ApplicationStatus.REJECTED, label: 'Rejected', icon: XCircle, count: counts.rejected }
                    ].map(tabOpt => (
                        <button key={tabOpt.id} onClick={() => setStatusFilter(tabOpt.id as any)} className={`flex items-center gap-3 px-6 py-3 rounded-xl font-medium text-[10px] uppercase tracking-widest transition-all ${statusFilter === tabOpt.id ? 'bg-[#1e419c] text-white shadow-xl' : 'bg-white text-slate-500 hover:bg-slate-50 border border-slate-100'}`}><tabOpt.icon size={14} />{tabOpt.label}<span className={`px-1.5 py-0.5 rounded-md text-[9px] font-medium ${statusFilter === tabOpt.id ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-400'}`}>{tabOpt.count}</span></button>
                    ))}
                </div>
            </div>

            {filteredApps.length === 0 ? (
                <div className="p-32 text-center text-slate-300">
                    <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">{isSyncing ? <RefreshCw size={60} className="animate-spin opacity-20 text-[#1e419c]" /> : <Database size={60} className="opacity-10" />}</div>
                    <p className="font-medium uppercase tracking-[0.3em] text-xs text-slate-400">{isSyncing ? 'Handshaking...' : 'No records match filter.'}</p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-[#1e419c] text-white text-[10px] font-normal uppercase tracking-[0.2em]"><tr><th className="p-8">Applicant Profile</th><th className="p-8">Status Column</th><th className="p-8">Applied Date</th><th className="p-8 text-right">Action Grid</th></tr></thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredApps.map(app => (
                                <tr key={app.id} className="hover:bg-slate-50/80 transition-colors group">
                                    <td className="p-8"><div className="flex flex-col"><span className="font-medium text-slate-900 uppercase tracking-tight text-sm leading-tight">{app.userName}</span><span className="text-[10px] font-mono text-slate-400 mt-1 uppercase tracking-widest">Entry ID #{app.id}</span></div></td>
                                    <td className="p-8"><span className={`px-2.5 py-1 rounded-full text-[9px] font-medium uppercase tracking-widest border ${
                                        app.status === ApplicationStatus.PENDING ? 'bg-amber-50 text-amber-600 border-amber-100' : 
                                        app.status === ApplicationStatus.APPROVED ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 
                                        app.status === ApplicationStatus.CLARIFICATION ? 'bg-blue-50 text-blue-600 border-blue-100' :
                                        'bg-red-50 text-red-600 border-red-100'
                                    }`}>{app.status}</span></td>
                                    <td className="p-8"><span className="text-xs font-medium text-slate-600 flex items-center gap-2"><Calendar size={14} className="text-slate-300" /> {app.date}</span></td>
                                    <td className="p-8 text-right">
                                        <div className="flex justify-end gap-3">
                                            {app.status === ApplicationStatus.PENDING ? (
                                                <><button onClick={() => setViewingApp(app)} className="px-8 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl font-medium text-[10px] uppercase tracking-widest hover:bg-[#1e419c] hover:text-white transition-all flex items-center gap-2 shadow-sm"><Eye size={14} /> Review</button><button onClick={() => setRejectingApp(app)} className="px-4 py-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-600 hover:text-white shadow-xl shadow-red-600/10 transition-all active:scale-95"><XCircle size={18} /></button><button onClick={() => setConfirmingApproveApp(app)} className="px-4 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 shadow-xl shadow-emerald-600/20 transition-all active:scale-95"><CheckCircle size={18} /></button></>
                                            ) : (
                                                <div className="flex gap-2"><button onClick={() => setViewingApp(app)} className="px-6 py-3 bg-white border border-slate-200 text-slate-600 font-medium text-[10px] uppercase tracking-widest rounded-xl hover:bg-[#1e419c] hover:text-white transition-all flex items-center gap-2 shadow-sm"><Eye size={14} /> Details</button><button onClick={() => updateApplicationStatus(app.id, ApplicationStatus.PENDING)} className="px-6 py-3 bg-white border border-slate-200 text-slate-400 font-medium text-[10px] uppercase tracking-widest rounded-xl hover:bg-slate-50 hover:text-primary-600 transition-all shadow-sm">Restore</button></div>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
      </div>
    );
  }

  return null;
};
