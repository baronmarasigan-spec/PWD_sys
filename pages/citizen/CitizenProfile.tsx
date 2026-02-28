
import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  User, Mail, Calendar, MapPin, Phone, Heart, 
  X, ShieldCheck, Banknote, 
  Info, Plus, Upload, FileCheck, CheckCircle2,
  Fingerprint, RefreshCw, Camera
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ApplicationStatus } from '../../types';

export const CitizenProfile: React.FC = () => {
  const { currentUser, applications } = useApp();
  const navigate = useNavigate();

  if (!currentUser) return null;

  return (
    <div className="max-w-5xl mx-auto space-y-6 pt-12 relative pb-20">
      {/* Floating Close Button */}
      <button 
        onClick={() => navigate('/citizen/dashboard')}
        className="absolute top-8 right-0 p-2.5 bg-white hover:bg-slate-50 rounded-lg shadow-md border border-slate-200 transition-all group z-20"
        aria-label="Close"
      >
        <X size={20} className="text-slate-400 group-hover:text-red-600" />
      </button>

      <header className="pb-4 border-b border-slate-200">
        <h1 className="text-3xl font-normal text-slate-900 tracking-tight uppercase">Citizen Profile</h1>
        <p className="text-slate-600 font-normal">Official registration data and welfare eligibility records.</p>
      </header>

      <div className="space-y-6">
        {/* Profile Header Card */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-fade-in">
          <div className="h-24 bg-[#1e419c] relative">
            <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
          </div>
          <div className="px-8 pb-8 flex flex-col md:flex-row items-center md:items-end gap-6 -mt-10 relative z-10">
            <img 
              src={currentUser.avatarUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Senior'} 
              alt="Profile" 
              className="w-32 h-32 rounded-xl border-4 border-white shadow-xl object-cover bg-white"
            />
            <div className="text-center md:text-left mb-2 flex-1">
              <h2 className="text-2xl font-normal text-slate-900 uppercase tracking-tight">{currentUser.name}</h2>
              <div className="flex flex-wrap justify-center md:justify-start gap-2 mt-2">
                <span className="px-3 py-1 bg-primary-50 text-primary-700 text-[10px] font-normal uppercase tracking-widest rounded border border-primary-100 flex items-center gap-1.5">
                  <ShieldCheck size={12} /> {currentUser.pwdIdNumber || 'ID Issuance Pending'}
                </span>
                <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-normal uppercase tracking-widest rounded border border-emerald-100">
                  Active Account
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Info Column */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 space-y-8 animate-fade-in-up">
              <div className="flex items-center gap-2 border-b border-slate-50 pb-4">
                <Fingerprint size={20} className="text-primary-500" />
                <h3 className="font-normal text-slate-800 uppercase tracking-widest text-sm">Personal Records</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                <div className="space-y-1">
                  <p className="text-[10px] font-normal text-slate-400 uppercase tracking-widest">Full Legal Name</p>
                  <p className="text-sm font-normal text-slate-800">{currentUser.name}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-normal text-slate-400 uppercase tracking-widest">Birth Date</p>
                  <p className="text-sm font-normal text-slate-800 flex items-center gap-2">
                    <Calendar size={14} className="text-slate-300" /> {currentUser.birthDate}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-normal text-slate-400 uppercase tracking-widest">Home Address</p>
                  <p className="text-sm font-normal text-slate-800 flex items-start gap-2">
                    <MapPin size={14} className="text-slate-300 shrink-0 mt-0.5" /> {currentUser.address}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-normal text-slate-400 uppercase tracking-widest">Civil Status</p>
                  <p className="text-sm font-normal text-slate-800">{currentUser.civilStatus || 'Married'}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-normal text-slate-400 uppercase tracking-widest">Mobile Number</p>
                  <p className="text-sm font-normal text-slate-800 flex items-center gap-2 font-mono">
                    <Phone size={14} className="text-slate-300" /> {currentUser.contactNumber || '0917 000 0000'}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-normal text-slate-400 uppercase tracking-widest">Email Identity</p>
                  <p className="text-sm font-normal text-slate-800 flex items-center gap-2">
                    <Mail size={14} className="text-slate-300" /> {currentUser.email}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
              <div className="flex items-center gap-2 border-b border-slate-50 pb-4 mb-6">
                <Heart size={20} className="text-red-500" />
                <h3 className="font-normal text-slate-800 uppercase tracking-widest text-sm">Health & Pension Profile</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="p-5 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-4">
                  <div className="p-2.5 bg-emerald-100 text-emerald-600 rounded-lg">
                    <Banknote size={20} />
                  </div>
                  <div>
                    <p className="text-[9px] font-normal text-slate-400 uppercase tracking-widest">Economic Status</p>
                    <p className="text-sm font-normal text-slate-800 mt-0.5">Verified Pensioner ({currentUser.pensionSource || 'SSS'})</p>
                    <p className="text-xs text-slate-500 font-normal mt-1">Monthly Stipend: ₱{currentUser.pensionAmount || '5,000'}.00</p>
                  </div>
                </div>
                <div className="p-5 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-4">
                  <div className="p-2.5 bg-red-100 text-red-600 rounded-lg">
                    <Heart size={20} />
                  </div>
                  <div>
                    <p className="text-[9px] font-normal text-slate-400 uppercase tracking-widest">Medical Record</p>
                    <p className="text-sm font-normal text-slate-800 mt-0.5">{currentUser.hasIllness ? currentUser.illnessDetails : 'No declared conditions'}</p>
                    <p className="text-xs text-slate-500 font-normal mt-1">Priority Healthcare Level 1</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar Column */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-[#1e419c] rounded-xl p-6 text-white shadow-xl relative overflow-hidden animate-fade-in-up" style={{ animationDelay: '200ms' }}>
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <ShieldCheck size={100} />
              </div>
              <div className="relative z-10">
                <h3 className="text-xs font-normal text-primary-400 uppercase tracking-[0.2em] mb-4">Registry Information</h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-[9px] font-normal text-white/40 uppercase tracking-widest">Control Number</p>
                    <p className="text-sm font-normal font-mono tracking-wider">{currentUser.id.toUpperCase()}</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-normal text-white/40 uppercase tracking-widest">Member Since</p>
                    <p className="text-sm font-normal">January 15, 2024</p>
                  </div>
                  <div className="pt-4 border-t border-white/10 mt-4">
                     <p className="text-[10px] text-white/60 leading-relaxed font-normal">This profile is synced with the Local Civil Registry (LCR) of San Juan City.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 rounded-xl border border-blue-100 p-6 flex items-start gap-4 animate-fade-in-up" style={{ animationDelay: '300ms' }}>
              <div className="p-2 bg-blue-100 text-blue-600 rounded-lg shrink-0">
                <Info size={18} />
              </div>
              <div>
                <h4 className="text-xs font-normal text-blue-800 uppercase tracking-widest mb-1">Data Privacy Notice</h4>
                <p className="text-[10px] text-blue-600 font-normal leading-relaxed">
                  Your personal information is protected under the Data Privacy Act of 2012. Only authorized OSCA personnel can access full record details for benefit verification.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
