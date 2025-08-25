import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface SidebarProps {
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onClose }) => {
  const location = useLocation();
  const { userData } = useAuth();
  
  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: '📊' },
    { name: 'Riwayat', href: '/history', icon: '📝' },
    { name: 'Izin', href: '/leave', icon: '📋' },
  ];
  
  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="h-full bg-indigo-700 text-white flex flex-col">
      <div className="flex items-center justify-center h-16 px-4 shadow-md">
        <h1 className="text-xl font-bold">Sistem Absensi</h1>
      </div>
      
      <div className="flex-1 overflow-y-auto py-5 px-4">
        <div className="mb-6 px-4">
          <div className="text-sm font-medium text-indigo-200 mb-1">Selamat datang</div>
          <div className="text-lg font-bold truncate">{userData?.fullName || 'Pengguna'}</div>
          <div className="text-sm text-indigo-300 truncate">{userData?.kelas || 'Kelas'}</div>
        </div>
        
        <nav className="space-y-1">
          {navigation.map((item) => (
            <Link
              key={item.name}
              to={item.href}
              onClick={onClose}
              className={`flex items-center px-4 py-3 text-base font-medium rounded-lg transition-colors duration-200 ${
                isActive(item.href)
                  ? 'bg-indigo-800 text-white'
                  : 'text-indigo-200 hover:bg-indigo-600 hover:text-white'
              }`}
            >
              <span className="mr-3 text-lg">{item.icon}</span>
              {item.name}
            </Link>
          ))}
        </nav>
      </div>
      
      <div className="p-4 border-t border-indigo-600">
        <div className="text-xs text-indigo-300 text-center">
          © 2023 Sistem Absensi Sekolah
        </div>
      </div>
    </div>
  );
};

export default Sidebar;