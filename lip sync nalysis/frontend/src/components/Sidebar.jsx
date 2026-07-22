import React from 'react';
import { Home, Mic, BarChart2, Settings2, LogOut, Zap, Calendar } from 'lucide-react';

const tabItems = [
  { id: 'dashboard', label: 'Dashboard',  icon: Home },
  { id: 'practice',  label: 'Practice',   icon: Mic },
  { id: 'history',   label: 'History',    icon: Calendar },
  { id: 'results',   label: 'Results',    icon: BarChart2 },
  { id: 'settings',  label: 'Settings',   icon: Settings2 },
];

const Sidebar = ({ activeTab, onSelect, onLogout }) => {
  return (
    <aside
      className="hidden lg:flex lg:h-screen lg:w-56 lg:flex-col lg:sticky lg:top-0"
      style={{
        background: 'rgba(255, 255, 255, 0.5)',
        borderRight: '2px solid rgba(37, 99, 235, 0.1)',
        backdropFilter: 'blur(35px)',
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-6">
        <div className="h-10 w-10 rounded-xl flex items-center justify-center shadow-lg"
             style={{ background: 'linear-gradient(135deg,#2563EB,#1E40AF)' }}>
          <Zap size={20} className="text-white fill-white" />
        </div>
        <div>
          <p className="text-base font-black text-[#0F172A] tracking-tight">LipSync <span className="text-[#2563EB]">AI</span></p>
          <p className="text-[10px] text-[#1E40AF] font-bold">Blue Edition</p>
        </div>
      </div>

      {/* Divider */}
      <div className="mx-4 mb-3 h-px" style={{ background: 'rgba(37,99,235,0.1)' }} />

      {/* Nav */}
      <nav className="flex flex-1 flex-col px-4 gap-1">
        {tabItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelect(item.id)}
              className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-left text-xs font-black transition-all duration-200"
              style={isActive ? {
                background: 'linear-gradient(135deg,#2563EB,#1E40AF)',
                color: 'white',
                boxShadow: '0 8px 25px rgba(37,99,235,0.25)',
              } : {
                background: 'transparent',
                color: '#475569',
              }}
              onMouseEnter={(e) => { 
                  if (!isActive) {
                    e.currentTarget.style.background = 'rgba(37,99,235,0.1)';
                    e.currentTarget.style.color = '#2563EB';
                  }
              }}
              onMouseLeave={(e) => { 
                  if (!isActive) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = '#475569';
                  }
              }}
            >
              <Icon size={18} />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="px-4 pb-8 pt-3">
        <div className="mb-4 mx-0 h-px" style={{ background: 'rgba(37,99,235,0.1)' }} />
        <button
          onClick={onLogout}
          className="flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-4 text-sm font-black text-slate-600 transition-all border border-slate-200 bg-white shadow-sm hover:bg-slate-50"
        >
          <LogOut size={16} /> Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
