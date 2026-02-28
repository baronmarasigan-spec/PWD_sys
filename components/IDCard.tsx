
import React from 'react';
import { User } from '../types';

interface IDCardProps {
  user: User;
}

export const IDCard: React.FC<IDCardProps> = ({ user }) => {
  const calculateAge = (bday: string) => {
    if (!bday) return 'N/A';
    const today = new Date();
    const birth = new Date(bday);
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    return age;
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="w-[500px] h-[310px] bg-white rounded-xl shadow-2xl overflow-hidden relative flex flex-col font-sans select-none border border-slate-300">
      
      {/* Top Header - White Section with Logos */}
      <div className="bg-white px-4 py-2 flex items-center justify-between">
        <img 
          src="https://dev2.phoenix.com.ph/wp-content/uploads/2025/12/Seal_of_San_Juan_Metro_Manila.png" 
          alt="San Juan Seal" 
          className="h-12 w-12 object-contain"
        />
        <div className="text-center">
          <h4 className="text-[8px] font-bold text-slate-800 uppercase tracking-widest leading-tight">REPUBLIC OF THE PHILIPPINES</h4>
          <h1 className="text-xl font-extrabold text-slate-900 uppercase tracking-tight leading-none my-0.5">CITY OF SAN JUAN</h1>
          <h2 className="text-[8px] font-bold text-slate-700 uppercase tracking-tighter">PERSONS WITH DISABILITIES (PWD) OFFICE</h2>
        </div>
        <div className="flex gap-1 items-center">
          <img 
            src="https://www.phoenix.com.ph/wp-content/uploads/2025/12/Group-74.png" 
            alt="Bagong Pilipinas" 
            className="h-9 w-auto object-contain"
          />
          <img 
            src="https://dev2.phoenix.com.ph/wp-content/uploads/2025/12/Seal_of_San_Juan_Metro_Manila.png" 
            alt="PDAO" 
            className="h-8 w-auto object-contain grayscale opacity-50"
          />
          <div className="h-8 w-8 bg-blue-700 rounded-full flex items-center justify-center text-[6px] text-white font-bold text-center leading-[6px] px-1">
            MAKABAGONG SAN JUAN
          </div>
        </div>
      </div>

      {/* Name Section - Changed to RED as requested */}
      <div className="bg-[#dc2626] py-1.5 flex flex-col items-center">
        <span className="text-[7px] text-white/90 font-bold uppercase tracking-[0.4em] mb-0.5">FULL NAME</span>
        <h3 className="text-2xl font-black text-white uppercase tracking-wider leading-none drop-shadow-sm">
          {user.name}
        </h3>
      </div>

      {/* Main Details Section */}
      <div className="flex-1 px-4 pt-3 flex gap-4 relative">
        <div className="flex-1 flex flex-col">
          {/* Address Row */}
          <div className="text-center mb-3">
             <p className="text-[11px] font-bold text-slate-900 uppercase leading-tight">{user.address || 'SAN JUAN CITY, METRO MANILA'}</p>
             <div className="h-[1px] bg-slate-300 w-full mt-0.5"></div>
             <p className="text-[7px] font-bold text-slate-500 uppercase tracking-[0.3em] mt-0.5">ADDRESS</p>
          </div>

          {/* Grid Details Row (Birthday, Age, Gender, Signature) */}
          <div className="grid grid-cols-4 gap-x-2 text-center items-end flex-1 max-h-12">
            <div>
              <p className="text-[10px] font-bold text-slate-900">{formatDate(user.birthDate || '1990-01-01')}</p>
              <div className="h-[1px] bg-slate-300 w-full my-0.5"></div>
              <p className="text-[7px] font-bold text-slate-500 uppercase">BIRTHDAY</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-900">{calculateAge(user.birthDate || '1990-01-01')}</p>
              <div className="h-[1px] bg-slate-300 w-full my-0.5"></div>
              <p className="text-[7px] font-bold text-slate-500 uppercase">AGE</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-900">{user.sex || 'MALE'}</p>
              <div className="h-[1px] bg-slate-300 w-full my-0.5"></div>
              <p className="text-[7px] font-bold text-slate-500 uppercase">GENDER</p>
            </div>
            <div>
              <div className="h-3"></div>
              <div className="h-[1px] bg-slate-300 w-full my-0.5"></div>
              <p className="text-[7px] font-bold text-slate-500 uppercase">SIGNATURE</p>
            </div>
          </div>

          {/* Mayor Signature Section (Bottom Left) */}
          <div className="mt-auto mb-4 text-left">
            <h5 className="text-[12px] font-black text-slate-900 leading-none">HON. FRANCIS ZAMORA</h5>
            <p className="text-[9px] text-slate-700 font-bold leading-tight">City Mayor</p>
          </div>
        </div>

        {/* Right Photo Column */}
        <div className="w-28 shrink-0 flex flex-col items-end">
           <p className="text-[8px] font-bold text-slate-900 mb-1 whitespace-nowrap">
             PWD ID No.: <span className="font-black">{user.pwdIdNumber || 'PWD-2026-XXXX'}</span>
           </p>
           <div className="w-28 h-28 bg-slate-100 rounded-xl border-[1.5px] border-slate-900 overflow-hidden shadow-inner flex items-center justify-center">
             <img 
               src={user.avatarUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=PWD'} 
               alt="ID Photo" 
               className="w-full h-full object-cover" 
             />
           </div>
        </div>
      </div>

      {/* Bottom Footer Stripes - Swapped Blue/Red for Red dominance */}
      <div className="mt-auto flex flex-col">
        <div className="h-1.5 bg-[#1e419c]"></div>
        <div className="bg-[#dc2626] py-1.5 flex items-center justify-center">
          <p className="text-white font-extrabold text-[11px] uppercase tracking-[0.4em]">PERSONS WITH DISABILITY ID CARD</p>
        </div>
      </div>
    </div>
  );
};
