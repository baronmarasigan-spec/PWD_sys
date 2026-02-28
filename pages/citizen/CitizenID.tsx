
import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { ApplicationType, ApplicationStatus, User } from '../../types';
import { Upload, FileCheck, Camera, X, CheckCircle, RefreshCw, AlertTriangle, Calendar, ShieldAlert, CreditCard, User as UserIcon, MapPin, Phone, ShieldCheck, Heart, AlertCircle, FileText, ArrowRight, ArrowLeft, Accessibility } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { IDCard } from '../../components/IDCard';

export const CitizenID: React.FC = () => {
  const { currentUser, addApplication, applications } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const [step, setStep] = useState(1);
  const [formMode, setFormMode] = useState<ApplicationType | null>(null);
  const hasIssuedID = !!currentUser?.pwdIdNumber;

  // Form State
  const [files, setFiles] = useState<string[]>([]);
  const [idFormData, setIdFormData] = useState({
    firstName: '',
    middleName: '',
    lastName: '',
    suffix: '',
    birthDate: '',
    birthPlace: '',
    sex: '',
    citizenship: 'Filipino',
    civilStatus: '',
    address: '',
    contactNumber: '',
    emergencyContactPerson: '',
    emergencyContactNumber: '',
    joinFederation: false,
    disabilityType: '',
    capturedImage: undefined as string | undefined
  });
  
  // Camera State
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab === 'renew') setFormMode(ApplicationType.ID_RENEWAL);
    else if (tab === 'new') setFormMode(ApplicationType.ID_NEW);
    else if (tab === 'replace') setFormMode(ApplicationType.ID_REPLACEMENT);
    else if (!hasIssuedID) setFormMode(ApplicationType.ID_NEW);
  }, [searchParams, hasIssuedID]);

  useEffect(() => {
    if (currentUser && formMode) {
      const nameParts = currentUser.name.split(' ');
      setIdFormData({
        firstName: currentUser.firstName || nameParts[0] || '',
        middleName: currentUser.middleName || '',
        lastName: currentUser.lastName || nameParts[nameParts.length - 1] || '',
        suffix: currentUser.suffix || '',
        birthDate: currentUser.birthDate || '',
        birthPlace: currentUser.birthPlace || '',
        sex: currentUser.sex || '',
        citizenship: currentUser.citizenship || 'Filipino',
        civilStatus: currentUser.civilStatus || '',
        address: currentUser.address || '',
        contactNumber: currentUser.contactNumber || '',
        emergencyContactPerson: currentUser.emergencyContactPerson || '',
        emergencyContactNumber: currentUser.emergencyContactNumber || '',
        joinFederation: currentUser.joinFederation || false,
        disabilityType: currentUser.disabilityType || '',
        capturedImage: undefined
      });
    }
  }, [currentUser, formMode]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    setIdFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera access denied", err);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      const size = Math.min(videoRef.current.videoWidth, videoRef.current.videoHeight);
      const x = (videoRef.current.videoWidth - size) / 2;
      const y = (videoRef.current.videoHeight - size) / 2;
      canvasRef.current.width = 600;
      canvasRef.current.height = 600;
      ctx?.drawImage(videoRef.current, x, y, size, size, 0, 0, 600, 600);
      const dataUrl = canvasRef.current.toDataURL('image/jpeg');
      setCapturedImage(dataUrl);
      setIdFormData(prev => ({ ...prev, capturedImage: dataUrl }));
      setFiles(prev => [...prev.filter(f => !f.includes('Bio_Photo')), `PWD_Biometric_Photo_${Date.now()}.jpg`]);
      setIsCameraOpen(false);
      if (videoRef.current.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
      }
    }
  };

  const handleSubmit = () => {
    const type = formMode || ApplicationType.ID_NEW;
    addApplication({
      userId: currentUser!.id,
      userName: `${idFormData.firstName} ${idFormData.lastName}`,
      type: type,
      description: `Official PWD ID Application. Disability: ${idFormData.disabilityType}. Address: ${idFormData.address}.`,
      documents: files,
      formData: { ...idFormData }
    });
    navigate('/citizen/dashboard');
  };

  if (hasIssuedID && !formMode) {
      return (
          <div className="max-w-5xl mx-auto space-y-6 pt-12 pb-20 relative animate-fade-in">
              <button onClick={() => navigate('/citizen/dashboard')} className="absolute top-12 right-0 p-2.5 bg-white rounded-lg shadow-md border border-slate-200 group transition-all z-20">
                  <X size={20} className="text-slate-400 group-hover:text-red-600" />
              </button>
              
              <header className="pb-4 border-b border-slate-200">
                  <h1 className="text-3xl font-normal text-slate-900 tracking-tight uppercase">PWD ID Services</h1>
                  <p className="text-slate-600 font-normal">Your digital PWD identity and service lifecycle.</p>
              </header>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-8 flex flex-col items-center justify-center shadow-[0_20px_50px_-12px_rgba(0,0,0,0.08)]">
                        <div className="mb-8">
                            <IDCard user={currentUser!} />
                        </div>
                        <div className="flex gap-4 w-full max-w-sm">
                            <button className="flex-1 py-3 bg-white border border-slate-200 text-slate-900 rounded-lg font-normal text-[10px] uppercase tracking-widest shadow-sm">Download Card</button>
                            <button className="flex-1 py-3 bg-[#1e419c] text-white rounded-lg font-normal text-[10px] uppercase tracking-widest shadow-md">Request Print</button>
                        </div>
                  </div>

                  <div className="lg:col-span-5 space-y-4">
                      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.05)]">
                          <h3 className="text-xs font-normal text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                             <Accessibility size={14} /> ID Validity Status
                          </h3>
                          <div className="space-y-4">
                              <div className="flex justify-between items-end pb-3 border-b border-slate-50">
                                  <span className="text-slate-500 text-[10px] font-normal uppercase tracking-wider">Expiration Date</span>
                                  <span className="text-slate-900 font-normal text-sm">{currentUser?.pwdIdExpiryDate || 'N/A'}</span>
                              </div>
                              <div className="p-4 rounded-lg flex items-start gap-3 bg-emerald-50 text-emerald-800 border border-emerald-100">
                                  <CheckCircle size={18} />
                                  <div>
                                      <p className="text-xs font-normal uppercase tracking-wide">Valid Credential</p>
                                      <p className="text-[10px] font-normal opacity-80 mt-1 leading-relaxed">Your PWD ID is active and recognized for mandatory discounts.</p>
                                  </div>
                              </div>
                          </div>
                      </div>

                      <div className="space-y-2">
                        <button 
                            onClick={() => setFormMode(ApplicationType.ID_RENEWAL)}
                            className="w-full py-4 bg-[#1e419c] text-white rounded-lg font-normal text-xs uppercase tracking-widest flex items-center justify-center gap-3 shadow-lg hover:opacity-90"
                        >
                            <RefreshCw size={16} /> Renew PWD ID
                        </button>
                        <button 
                            onClick={() => setFormMode(ApplicationType.ID_REPLACEMENT)}
                            className="w-full py-4 bg-white border border-slate-200 text-slate-600 rounded-lg font-normal text-xs uppercase tracking-widest hover:bg-slate-50 flex items-center justify-center gap-3"
                        >
                            <ShieldAlert size={16} /> Lost or Damaged ID
                        </button>
                      </div>
                  </div>
              </div>
          </div>
      );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pt-12 pb-20 relative animate-fade-in-up">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <div>
                <h1 className="text-3xl font-normal text-slate-900 tracking-tight uppercase">PWD ID Wizard</h1>
                <p className="text-slate-600 font-normal">Step {step} of 3: Enrollment Application</p>
            </div>
            <button onClick={() => { if(hasIssuedID) setFormMode(null); else navigate('/citizen/dashboard'); }} className="p-2.5 bg-white rounded-lg shadow-md border border-slate-200 group transition-all">
                <X size={20} className="text-slate-400 group-hover:text-red-600" />
            </button>
        </div>

        {step === 1 && (
            <div className="bg-white rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] border border-slate-100 overflow-hidden">
                <div className="bg-[#1e419c] px-8 py-6 text-white flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <Accessibility size={24} className="text-white/40" />
                        <h2 className="text-xl font-normal uppercase tracking-widest">PWD Registry Details</h2>
                    </div>
                </div>

                <div className="p-8 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div className="space-y-1 lg:col-span-3">
                            <label className="text-[10px] font-normal text-slate-400 uppercase tracking-widest block ml-1">Type of Disability <span className="text-red-500">*</span></label>
                            <select name="disabilityType" value={idFormData.disabilityType} onChange={handleInputChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[#2d2d2d] font-normal outline-none focus:border-[#1e419c] shadow-sm">
                                <option value="">Select Disability Category</option>
                                <option value="Visual Impairment">Visual Impairment</option>
                                <option value="Hearing Impairment">Hearing Impairment</option>
                                <option value="Orthopedic Disability">Orthopedic Disability</option>
                                <option value="Learning Disability">Learning Disability</option>
                                <option value="Psychosocial Disability">Psychosocial Disability</option>
                                <option value="Chronic Illness">Chronic Illness</option>
                                <option value="Multiple Disability">Multiple Disability</option>
                            </select>
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-normal text-slate-400 uppercase tracking-widest ml-1">Last Name</label>
                            <input name="lastName" value={idFormData.lastName} onChange={handleInputChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-normal uppercase text-[#2d2d2d] shadow-sm" />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-normal text-slate-400 uppercase tracking-widest ml-1">First Name</label>
                            <input name="firstName" value={idFormData.firstName} onChange={handleInputChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-normal uppercase text-[#2d2d2d] shadow-sm" />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-normal text-slate-400 uppercase tracking-widest ml-1">Birthdate</label>
                            <input type="date" name="birthDate" value={idFormData.birthDate} onChange={handleInputChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-normal text-[#2d2d2d] shadow-sm" />
                        </div>
                    </div>
                    
                    <div className="pt-6 border-t border-slate-100 flex justify-end">
                        <button onClick={() => setStep(2)} className="px-10 py-4 bg-[#1e419c] text-white rounded-2xl font-normal text-xs uppercase tracking-widest flex items-center gap-3 shadow-xl hover:opacity-90 transition-all">
                            Next: Attach Medical Proof <ArrowRight size={18} />
                        </button>
                    </div>
                </div>
            </div>
        )}

        {step === 2 && (
             <div className="bg-white rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] border border-slate-100 overflow-hidden">
                <div className="bg-[#1e419c] px-8 py-6 text-white flex justify-between items-center">
                    <div className="flex items-center gap-3"><FileText size={24} className="text-white/40" /><h2 className="text-xl font-normal uppercase tracking-widest">Medical Documentation</h2></div>
                </div>
                <div className="p-8 space-y-6">
                    <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100"><p className="text-xs font-normal text-blue-800">Please attach a copy of your Medical Certificate or clinical abstract indicating your disability category.</p></div>
                    <div className="border-2 border-dashed border-slate-200 rounded-2xl p-10 flex flex-col items-center justify-center bg-slate-50 group hover:bg-slate-100 cursor-pointer relative shadow-inner">
                         <input type="file" multiple onChange={(e) => { if(e.target.files) setFiles([...files, ...Array.from(e.target.files).map((f: any) => f.name)]); }} className="absolute inset-0 opacity-0 cursor-pointer" />
                         <Upload size={32} className="text-slate-300 mb-2" /><p className="font-normal text-slate-400">Upload Certificate</p>
                    </div>
                    <div className="flex justify-end gap-3 pt-6"><button onClick={() => setStep(1)} className="px-8 py-3 text-slate-400 font-normal uppercase tracking-widest text-[10px]">Back</button><button onClick={() => setStep(3)} className="px-10 py-3 bg-[#1e419c] text-white rounded-xl font-normal uppercase tracking-widest text-[10px] shadow-md">Continue</button></div>
                </div>
             </div>
        )}

        {step === 3 && (
             <div className="bg-white rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] border border-slate-100 overflow-hidden">
                <div className="bg-[#1e419c] px-8 py-6 text-white flex justify-between items-center">
                    <div className="flex items-center gap-3"><Camera size={24} className="text-white/40" /><h2 className="text-xl font-normal uppercase tracking-widest">Biometric Selfie</h2></div>
                </div>
                <div className="p-10 flex flex-col items-center gap-8">
                     <div className="w-64 h-64 bg-slate-100 rounded-[2.5rem] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center relative overflow-hidden group shadow-inner">
                        {capturedImage ? <img src={capturedImage} className="absolute inset-0 w-full h-full object-cover" /> : <button onClick={() => { setIsCameraOpen(true); startCamera(); }} className="flex flex-col items-center gap-2"><Camera size={40} className="text-slate-300"/><span className="text-[10px] font-normal text-slate-400 uppercase tracking-widest">Take Bio Capture</span></button>}
                     </div>
                     <button onClick={handleSubmit} disabled={!capturedImage} className="w-full py-5 bg-[#1e419c] text-white rounded-2xl font-normal text-sm uppercase tracking-widest shadow-xl disabled:opacity-50">Submit Official PWD Application</button>
                </div>
             </div>
        )}

        {isCameraOpen && (
            <div className="fixed inset-0 z-[100] bg-slate-900/95 flex flex-col items-center justify-center p-4">
                <div className="w-full max-w-xl bg-black rounded-3xl overflow-hidden relative border-4 border-white/10 shadow-2xl">
                    <video ref={videoRef} autoPlay playsInline className="w-full h-auto" />
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center"><div className="w-[300px] h-[300px] border-4 border-white/50 rounded-lg shadow-[0_0_0_9999px_rgba(0,0,0,0.6)]"></div></div>
                    <div className="absolute top-6 left-6 right-6 flex justify-between items-start"><div className="bg-[#1e419c] text-white px-4 py-2 rounded-xl text-[10px] font-normal uppercase tracking-widest shadow-lg">Scan Active</div><button onClick={() => { setIsCameraOpen(false); if(videoRef.current?.srcObject) (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop()); }} className="p-3 bg-white/20 text-white rounded-full hover:bg-white/30 transition-all"><X size={24}/></button></div>
                    <div className="absolute bottom-8 left-0 right-0 flex justify-center"><button onClick={capturePhoto} className="p-1 bg-white rounded-full shadow-[0_0_40px_rgba(255,255,255,0.3)] hover:scale-105 transition-all"><div className="w-16 h-16 rounded-full border-4 border-slate-900 flex items-center justify-center"><div className="w-12 h-12 bg-slate-900 rounded-full"></div></div></button></div>
                </div>
            </div>
        )}
        <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};
