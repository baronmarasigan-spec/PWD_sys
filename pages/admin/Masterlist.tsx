
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useApp } from '../../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { 
  Search, Download, X, ShieldCheck, User as UserIcon, 
  MapPin, Phone, Mail, Eye, FileText, 
  RefreshCw, Database, Globe, Activity, CloudOff, ShieldAlert, Calendar, UserCircle, Briefcase, Home, CreditCard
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

export const Masterlist: React.FC = () => {
  const { masterlistRecords, fetchMasterlist, isLiveMode, syncError } = useApp();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastSync, setLastSync] = useState<string>('');
  const [selectedRecord, setSelectedRecord] = useState<any | null>(null);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await fetchMasterlist();
      setLastSync(new Date().toLocaleTimeString());
    } finally {
      setTimeout(() => setIsRefreshing(false), 800);
    }
  }, [fetchMasterlist]);

  useEffect(() => {
    handleRefresh();
  }, [handleRefresh]);

  const filteredRecords = useMemo(() => {
    return masterlistRecords.filter(record => {
      const name = String(record.fullName || '').toLowerCase();
      const firstName = String(record.firstName || '').toLowerCase();
      const lastName = String(record.lastName || '').toLowerCase();
      const id = String(record.id || '').toLowerCase();
      const scid = String(record.seniorIdNumber || '').toLowerCase();
      const email = String(record.email || '').toLowerCase();
      const contact = String(record.contactNumber || record.contact_number || record.contact_no || record.mobile || '').toLowerCase();
      const query = searchTerm.toLowerCase();
      
      return name.includes(query) || firstName.includes(query) || lastName.includes(query) || id.includes(query) || scid.includes(query) || email.includes(query) || contact.includes(query);
    });
  }, [masterlistRecords, searchTerm]);

  const RecordDetailsModal = ({ record, onClose }: { record: any, onClose: () => void }) => {
    // Consume normalized data from Context mapping
    const data = record.formData || {};
    
    const lastName = record.lastName || '---';
    const firstName = record.firstName || '---';
    const middleName = record.middleName || '---';
    const suffix = data.suffix || record.suffix || 'N/A';
    const birthDate = record.birthDate || '---';
    const birthPlace = data.birthPlace || record.birth_place || record.birthPlace || '---';
    const sex = data.sex || record.sex || record.gender || '---';
    const civilStatus = data.civilStatus || record.civil_status || record.civilStatus || '---';
    const citizenship = data.citizenship || record.citizenship || 'Filipino';
    const email = record.email || '---';
    const contact = record.contactNumber || record.contact_number || record.contact_no || record.mobile || '---';
    const seniorIdNumber = record.seniorIdNumber || '---';
    
    const livingArrangement = data.livingArrangement || record.living_arrangement || record.livingArrangement || '---';
    const isPensioner = !!(data.isPensioner || record.is_pensioner || record.isPensioner);
    const pensionSource = data.pensionSource || record.pension_source || record.pensionSource || '---';
    const pensionAmount = data.pensionAmount || record.pension_amount || record.pensionAmount || '---';
    const hasIllness = !!(data.hasIllness || record.has_illness || record.hasIllness);
    const illnessDetails = data.illnessDetails || record.illness_details || record.illnessDetails || '---';

    const houseNo = data.houseNo || record.house_no || record.houseNo || '---';
    const street = data.street || record.street || '---';
    const barangay = data.barangay || record.barangay || '---';
    const district = data.district || record.district || '---';
    const city = data.city || record.city || 'San Juan City';
    const province = data.province || record.province || 'Metro Manila';
    const fullAddress = record.address || `${houseNo} ${street}, ${barangay}, ${district}, ${city}`;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={onClose} />
        <div className="bg-white w-full max-w-5xl max-h-[90vh] rounded-[2.5rem] shadow-2xl relative z-20 flex flex-col overflow-hidden animate-scale-up border border-white/20">
          <div className="bg-[#1e419c] p-8 text-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white/20 rounded-2xl">
                <Database size={24} />
              </div>
              <div>
                <h2 className="text-xl font-semibold uppercase tracking-widest leading-none">Registered Citizen Profile</h2>
                <p className="text-[10px] text-white/60 font-medium uppercase tracking-tighter mt-1.5">Cloud Database Master ID: {record.id}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={24} /></button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-10 custom-scrollbar space-y-10 bg-slate-50">
            {/* SECTION 1: PERSONAL PROFILE */}
            <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm space-y-6">
                <div className="flex justify-between items-center border-b border-slate-50 pb-3">
                    <h4 className="text-[10px] font-medium text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                        <UserCircle size={14} className="text-primary-500" /> Step 1: Personal Profile (Validated)
                    </h4>
                    <div className="flex items-center gap-2 px-4 py-1.5 bg-[#1e419c] text-white rounded-lg">
                        <CreditCard size={12} className="text-white/60" />
                        <span className="text-[10px] font-semibold uppercase tracking-widest">SCID: <span className="font-mono text-primary-200">{seniorIdNumber}</span></span>
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    <div><label className="text-[10px] text-slate-400 font-medium uppercase block mb-1">Last Name</label><p className="font-semibold text-slate-800 text-sm uppercase leading-tight">{lastName}</p></div>
                    <div><label className="text-[10px] text-slate-400 font-medium uppercase block mb-1">First Name</label><p className="font-semibold text-slate-800 text-sm uppercase leading-tight">{firstName}</p></div>
                    <div><label className="text-[10px] text-slate-400 font-medium uppercase block mb-1">Middle Name</label><p className="font-medium text-slate-800 text-sm uppercase">{middleName}</p></div>
                    <div><label className="text-[10px] text-slate-400 font-medium uppercase block mb-1">Suffix</label><p className="font-medium text-slate-800 text-sm uppercase">{suffix}</p></div>
                    
                    <div><label className="text-[10px] text-slate-400 font-medium uppercase block mb-1">Birthdate</label><p className="font-medium text-slate-800 text-sm">{birthDate}</p></div>
                    <div><label className="text-[10px] text-slate-400 font-medium uppercase block mb-1">Age</label><p className="font-medium text-slate-800 text-sm">{calculateAge(birthDate)} yrs old</p></div>
                    <div><label className="text-[10px] text-slate-400 font-medium uppercase block mb-1">Sex</label><p className="font-medium text-slate-800 text-sm uppercase">{sex}</p></div>
                    <div><label className="text-[10px] text-slate-400 font-medium uppercase block mb-1">Civil Status</label><p className="font-medium text-slate-800 text-sm uppercase">{civilStatus}</p></div>
                    
                    <div className="md:col-span-2"><label className="text-[10px] text-slate-400 font-medium uppercase block mb-1">Birth Place</label><p className="font-medium text-slate-800 text-sm uppercase">{birthPlace}</p></div>
                    <div><label className="text-[10px] text-slate-400 font-medium uppercase block mb-1">Citizenship</label><p className="font-medium text-slate-800 text-sm uppercase">{citizenship}</p></div>
                    <div><label className="text-[10px] text-slate-400 font-medium uppercase block mb-1">Email</label><p className="font-medium text-slate-800 text-sm">{email}</p></div>
                </div>
            </div>

            {/* SECTION 2: SOCIO-ECONOMIC INFO */}
            <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm space-y-6">
                <h4 className="text-[10px] font-medium text-slate-400 uppercase tracking-[0.2em] border-b border-slate-50 pb-3 flex items-center gap-2">
                    <Briefcase size={14} className="text-amber-500" /> Step 2: Socio-Economic Records
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div>
                        <label className="text-[10px] text-slate-400 font-medium uppercase block mb-1">Living Arrangement</label>
                        <p className="font-semibold text-slate-800 text-sm uppercase">{livingArrangement}</p>
                    </div>
                    <div className="md:col-span-2 grid grid-cols-2 gap-4">
                        <div className={`p-4 rounded-2xl border ${isPensioner ? 'bg-emerald-50 border-emerald-100' : 'bg-slate-50 border-slate-100'}`}>
                            <label className="text-[9px] text-slate-400 font-medium uppercase block mb-1">Pensioner Status</label>
                            <p className={`font-semibold text-xs uppercase ${isPensioner ? 'text-emerald-700' : 'text-slate-500'}`}>{isPensioner ? 'YES' : 'NO'}</p>
                            {isPensioner && (
                                <div className="mt-2 text-[10px] font-medium text-emerald-600">
                                    <p>Source: {pensionSource}</p>
                                    <p>Amount: ₱{pensionAmount}</p>
                                </div>
                            )}
                        </div>
                        <div className={`p-4 rounded-2xl border ${hasIllness ? 'bg-red-50 border-red-100' : 'bg-slate-50 border-slate-100'}`}>
                            <label className="text-[9px] text-slate-400 font-medium uppercase block mb-1">Health Conditions</label>
                            <p className={`font-semibold text-xs uppercase ${hasIllness ? 'text-red-700' : 'text-slate-500'}`}>{hasIllness ? 'YES' : 'NO'}</p>
                            {hasIllness && (
                                <p className="mt-2 text-[10px] font-medium text-red-600 leading-tight italic">{illnessDetails}</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* SECTION 3: RESIDENCY & CONTACT */}
            <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm space-y-6">
                <h4 className="text-[10px] font-medium text-slate-400 uppercase tracking-[0.2em] border-b border-slate-50 pb-3 flex items-center gap-2">
                    <Home size={14} className="text-[#1e419c]" /> Step 3: Verified Residency & Contact
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                        <label className="text-[10px] text-slate-400 font-medium uppercase block">Official Address Breakdown</label>
                        <div className="p-5 bg-slate-50 rounded-2xl space-y-3 border border-slate-100">
                            <div className="grid grid-cols-2 gap-4 text-[11px] font-medium text-slate-600 uppercase">
                                <div><span className="text-slate-400">House No:</span> {houseNo}</div>
                                <div><span className="text-slate-400">Street:</span> {street}</div>
                                <div><span className="text-slate-400">Barangay:</span> {barangay}</div>
                                <div><span className="text-slate-400">District:</span> {district}</div>
                            </div>
                            <div className="pt-2 border-t border-slate-200">
                                <p className="text-xs font-semibold text-slate-800 uppercase leading-relaxed">{fullAddress}</p>
                            </div>
                        </div>
                    </div>
                    <div className="space-y-6">
                        <div>
                            <label className="text-[10px] text-slate-400 font-medium uppercase block mb-1">Primary Contact Number</label>
                            <p className="font-semibold text-primary-600 text-lg font-mono tracking-wider">{contact}</p>
                        </div>
                        <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-[1.5rem] flex items-center gap-4">
                            <ShieldCheck className="text-emerald-500" size={24} />
                            <div>
                                <p className="text-[10px] font-medium text-emerald-800 uppercase tracking-widest">Database Handshake</p>
                                <p className="text-xs font-medium text-emerald-600 uppercase tracking-tighter">Authenticated Official Masterlist Record</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
          </div>

          <div className="p-6 bg-white border-t border-slate-100 flex justify-end">
            <button onClick={onClose} className="px-12 py-3 bg-[#1e419c] text-white rounded-xl font-medium text-[10px] uppercase tracking-widest shadow-xl">Exit Profile View</button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {selectedRecord && <RecordDetailsModal record={selectedRecord} onClose={() => setSelectedRecord(null)} />}
      
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-[32px] font-normal text-slate-800">Citizen masterlist</h1>
          <div className="flex items-center gap-4 mt-2">
            <p className="text-slate-500 font-medium text-lg">Central Cloud Registry (API Mode)</p>
            <div className={`flex items-center gap-2 px-3 py-1 ${isLiveMode ? 'bg-emerald-50 border-emerald-100' : 'bg-amber-50 border-amber-100'} border rounded-full ${isRefreshing ? 'animate-pulse' : ''}`}>
              {isLiveMode ? <Activity size={14} className="text-emerald-500" /> : <CloudOff size={14} className="text-amber-500" />}
              <span className={`text-[9px] font-medium uppercase tracking-[0.2em] ${isLiveMode ? 'text-emerald-600' : 'text-amber-600'}`}>
                {isLiveMode ? 'Cloud Connected' : 'Manual Sync Mode'}
              </span>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <button 
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-2 px-6 py-3 bg-[#1e419c] text-white rounded-2xl font-medium text-[10px] uppercase tracking-widest hover:opacity-90 transition-all shadow-xl active:scale-95 disabled:opacity-50"
          >
            <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
            {isRefreshing ? 'Accessing DB...' : 'Sync Database'}
          </button>
          {lastSync && <span className="text-[9px] font-medium text-slate-400 uppercase tracking-widest">Latest Cloud Sync: {lastSync}</span>}
        </div>
      </header>

      {syncError && (
        <div className="bg-amber-50 border-2 border-amber-100 p-8 rounded-[2.5rem] flex items-start gap-6 animate-fade-in-up shadow-sm">
          <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-amber-600 shadow-sm border border-amber-50 shrink-0">
            <ShieldAlert size={32} />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-semibold text-amber-900 uppercase tracking-tight">API Handshake Mismatch (401)</h3>
            <p className="text-amber-700 text-sm font-medium max-w-2xl leading-relaxed">
              The live masterlist at <span className="underline font-mono">phoenix.com.ph</span> is not reflecting because 
              the current session is unauthorized. Please ensure you login with <span className="font-semibold">Official Admin Credentials</span>.
            </p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 overflow-hidden ring-1 ring-black/5">
        <div className="p-8 border-b border-slate-100 bg-slate-50/40 flex items-center justify-between">
           <div className="relative max-w-md w-full">
             <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
             <input 
               type="text"
               placeholder="Search cloud records..."
               className="w-full pl-14 pr-6 py-4 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-[#1e419c]/10 focus:border-[#1e419c] transition-all font-medium text-sm uppercase tracking-tight"
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
             />
           </div>
           <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-slate-100 text-[10px] font-medium text-slate-500 uppercase tracking-widest">
              <Database size={12} className="text-[#1e419c]" /> Total Cloud Records: {filteredRecords.length}
           </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-[#1e419c] text-white text-[10px] font-medium uppercase tracking-[0.2em]">
                <th className="p-8">SCID Number</th>
                <th className="p-8">Last Name</th>
                <th className="p-8">First Name</th>
                <th className="p-8">Middle Name</th>
                <th className="p-8">Birthdate</th>
                <th className="p-8 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRecords.map((record, idx) => {
                return (
                  <tr key={record.id || idx} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="p-8">
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-[#1e419c]"></div>
                            <span className="font-mono text-xs font-semibold text-slate-600 tracking-wider uppercase">{record.seniorIdNumber || 'PENDING'}</span>
                        </div>
                    </td>
                    <td className="p-8">
                      <span className="font-semibold text-slate-900 uppercase tracking-tight text-sm leading-tight">{record.lastName || '---'}</span>
                    </td>
                    <td className="p-8">
                      <span className="font-semibold text-slate-900 uppercase tracking-tight text-sm leading-tight">{record.firstName || '---'}</span>
                    </td>
                    <td className="p-8 text-xs font-medium text-slate-600 uppercase">
                      {record.middleName || '---'}
                    </td>
                    <td className="p-8">
                      <span className="text-xs font-medium text-slate-600 flex items-center gap-2">
                        <Calendar size={14} className="text-slate-300" /> {record.birthDate || '---'}
                      </span>
                    </td>
                    <td className="p-8 text-right">
                      <button 
                          onClick={() => setSelectedRecord(record)}
                          className="px-6 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl font-medium text-[10px] uppercase tracking-widest hover:bg-[#1e419c] hover:text-white hover:border-[#1e419c] transition-all shadow-sm"
                      >
                          Review Profile
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredRecords.length === 0 && !isRefreshing && (
                <tr>
                   <td colSpan={6} className="p-32 text-center text-slate-300 font-medium uppercase tracking-[0.3em] text-sm">
                      <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Activity size={60} className="opacity-10" />
                      </div>
                      {isLiveMode ? 'No Cloud Records Found' : 'Portal Handshake Mismatch'}
                   </td>
                </tr>
              )}
              {isRefreshing && filteredRecords.length === 0 && (
                <tr>
                   <td colSpan={6} className="p-32 text-center">
                      <RefreshCw size={40} className="animate-spin text-[#1e419c] mx-auto opacity-40" />
                      <p className="mt-4 text-[10px] font-medium text-slate-400 uppercase tracking-widest">Polling Secure Gateway...</p>
                   </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
