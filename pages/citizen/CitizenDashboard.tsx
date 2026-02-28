
import React from 'react';
import { useApp } from '../../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { 
  User as UserIcon, 
  HeartHandshake, 
  IdCard, 
  Megaphone,
  Circle,
  ShieldCheck,
  Zap,
  Activity,
  Plus,
  ArrowUpRight,
  LogOut
} from 'lucide-react';

export const CitizenDashboard: React.FC = () => {
  const { currentUser, logout } = useApp();
  const navigate = useNavigate();

  const menuItems = [
    { 
      label: 'My Profile', 
      desc: 'Review and update your personal profile, home address, and contact records.',
      icon: <UserIcon size={24} className="text-emerald-500" />, 
      path: '/citizen/profile',
      pillText: 'Verified'
    },
    { 
      label: 'Benefits', 
      desc: 'Browse and apply for healthcare programs, financial aid, and mandatory discounts.',
      icon: <HeartHandshake size={24} className="text-amber-500" />, 
      path: '/citizen/benefits', 
      pillText: 'Active'
    },
    { 
      label: 'ID Services', 
      desc: 'Apply for a new PWD ID card, process renewals, or track your application status.',
      icon: <IdCard size={24} className="text-blue-500" />, 
      path: '/citizen/id', 
      pillText: 'Digital'
    },
    { 
      label: 'Citizen Concerns', 
      desc: 'Submit feedback, report accessibility issues, or request assistance from our office.',
      icon: <Megaphone size={24} className="text-orange-500" />, 
      path: '/citizen/complaints', 
      pillText: 'Support'
    },
  ];

  return (
    <div className="animate-fade-in flex flex-col items-center justify-start relative overflow-hidden pt-12 pb-2">
      
      {/* Decorative Background Glows */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-100 rounded-full mix-blend-multiply filter blur-3xl opacity-20 pointer-events-none -z-10"></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-red-100 rounded-full mix-blend-multiply filter blur-3xl opacity-10 pointer-events-none -z-10"></div>

      {/* Unified Header Row - Reduced bottom margin to bring tiles closer */}
      <div className="w-full flex flex-col md:flex-row items-start md:items-center justify-between gap-8 md:gap-6 mb-10 px-8 md:px-20 lg:px-32 xl:px-40">
        <div className="space-y-1 text-left">
          <h1 className="text-slate-900 text-4xl md:text-5xl font-light tracking-tight">
            Welcome, {currentUser?.name?.split(' ')[0]}!
          </h1>
          <p className="text-slate-500 text-lg md:text-xl font-light opacity-70">
            How can we assist you today?
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="flex flex-col items-start md:items-end">
            <span className="text-slate-800 font-normal text-lg leading-tight tracking-tight">{currentUser?.name}</span>
            <button 
              onClick={logout}
              className="text-[10px] font-normal text-red-600 uppercase tracking-[0.25em] hover:text-red-800 transition-colors mt-1 flex items-center gap-1 group/logout"
            >
              <LogOut size={10} className="group-hover/logout:-translate-x-0.5 transition-transform" />
              Sign Out
            </button>
          </div>
          <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center text-slate-400 shadow-sm border border-slate-100 overflow-hidden shrink-0">
            {currentUser?.avatarUrl ? (
                <img src={currentUser.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
                <UserIcon size={24} />
            )}
          </div>
        </div>
      </div>

      {/* Grid of Tiles - Spaced away from edges as requested */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full px-8 md:px-20 lg:px-32 xl:px-40">
        {menuItems.map((item, index) => (
          <button 
            key={index}
            onClick={() => navigate(item.path)}
            className="group flex flex-col items-start text-left w-full h-full outline-none"
          >
            {/* Tile Container: Uniform Primary Blue with improved shadow */}
            <div className="w-full p-8 md:p-10 rounded-[2.5rem] bg-[#1E419C] shadow-[0_30px_60px_-15px_rgba(30,65,156,0.35)] transition-all duration-500 
                            group-hover:scale-[1.015] group-hover:shadow-[0_40px_80px_-15px_rgba(30,65,156,0.5)] relative overflow-hidden flex flex-col h-full border border-white/10">
              
              {/* Bottom Right Decorative Circle - Sharp quadrant style */}
              <div className="absolute -bottom-24 -right-16 w-64 h-64 bg-white/[0.12] rounded-full pointer-events-none z-0"></div>

              {/* Decorative Header */}
              <div className="flex justify-between items-start mb-10 w-full relative z-10">
                <div className="w-14 h-14 bg-white rounded-2xl shadow-lg flex items-center justify-center transform group-hover:rotate-3 transition-transform duration-500">
                  {item.icon}
                </div>
                <div className="text-white/20">
                  <Circle size={20} strokeWidth={1} />
                </div>
              </div>
              
              {/* Title */}
              <h3 className="text-2xl md:text-3xl font-normal text-white mb-4 tracking-tight leading-tight relative z-10">
                {item.label}
              </h3>

              {/* Description - Simplified to one easy sentence */}
              <p className="text-[13px] md:text-[14px] text-white/70 font-normal leading-relaxed mb-10 flex-1 relative z-10">
                {item.desc}
              </p>

              {/* Footer Pill */}
              <div className="flex justify-end w-full relative z-10">
                <div className="px-4 py-2 bg-black/20 backdrop-blur-md text-white rounded-full text-[9px] font-normal uppercase tracking-[0.2em] flex items-center gap-2 border border-white/5 group-hover:bg-black/30 transition-colors">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
                  {item.pillText}
                </div>
              </div>

              {/* Hover indicator */}
              <div className="absolute bottom-8 left-8 opacity-0 group-hover:opacity-40 transition-all duration-300 transform group-hover:translate-x-1 z-10">
                <ArrowUpRight size={18} className="text-white" />
              </div>

              {/* Subtle radial glow effect on hover */}
              <div className="absolute inset-0 bg-radial-gradient from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
