import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';
import { startOfMonth, endOfMonth, format } from 'date-fns';
import { id } from 'date-fns/locale';

interface Stats {
  hadir: number;
  telat: number;
  izin: number;
  sakit: number;
  alpa: number;
}

const QuickStats: React.FC = () => {
  const { currentUser } = useAuth();
  const [stats, setStats] = useState<Stats>({ hadir: 0, telat: 0, izin: 0, sakit: 0, alpa: 0 });
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState(new Date());

  useEffect(() => {
    if (!currentUser) return;
    fetchStats();
  }, [currentUser, month]);

  const fetchStats = async () => {
    if (!currentUser) return;

    setLoading(true);
    try {
      const monthStart = startOfMonth(month);
      const monthEnd = endOfMonth(month);

      // Query untuk attendance bulan ini
      const q = query(
        collection(db, 'attendance'),
        where('uid', '==', currentUser.uid),
        where('date', '>=', formatDate(monthStart)),
        where('date', '<=', formatDate(monthEnd))
      );

      const querySnapshot = await getDocs(q);
      
      const newStats: Stats = { hadir: 0, telat: 0, izin: 0, sakit: 0, alpa: 0 };
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        if (data.status === 'hadir') newStats.hadir++;
        else if (data.status === 'telat') newStats.telat++;
        else if (data.status === 'izin') newStats.izin++;
        else if (data.status === 'sakit') newStats.sakit++;
        else if (data.status === 'alpa') newStats.alpa++;
      });

      setStats(newStats);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date: Date): string => {
    return date.toISOString().split('T')[0].replace(/-/g, '');
  };

  const formatMonth = (date: Date): string => {
    return format(date, 'MMMM yyyy', { locale: id });
  };

  const changeMonth = (direction: 'prev' | 'next') => {
    const newMonth = new Date(month);
    if (direction === 'prev') {
      newMonth.setMonth(newMonth.getMonth() - 1);
    } else {
      newMonth.setMonth(newMonth.getMonth() + 1);
    }
    setMonth(newMonth);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-4 md:p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg md:text-xl font-semibold">Statistik Bulanan</h2>
          <div className="flex items-center space-x-2">
            <div className="h-8 w-8 bg-gray-200 rounded-md"></div>
            <div className="h-6 w-24 bg-gray-200 rounded-md"></div>
            <div className="h-8 w-8 bg-gray-200 rounded-md"></div>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-20 bg-gray-100 rounded-lg animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  const totalDays = stats.hadir + stats.telat + stats.izin + stats.sakit + stats.alpa;
  const presentDays = stats.hadir + stats.telat;
  const attendanceRate = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0;

  return (
    <div className="bg-white rounded-lg shadow p-4 md:p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
        <h2 className="text-lg md:text-xl font-semibold">Statistik Bulanan</h2>
        <div className="flex items-center space-x-2">
          <button 
            onClick={() => changeMonth('prev')}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
            aria-label="Bulan sebelumnya"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <span className="text-sm font-medium min-w-[120px] text-center">{formatMonth(month)}</span>
          <button 
            onClick={() => changeMonth('next')}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
            aria-label="Bulan berikutnya"
            disabled={month >= new Date()}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Attendance Rate Summary */}
      <div className="mb-4 p-3 bg-indigo-50 rounded-lg">
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-indigo-800">Tingkat Kehadiran</span>
          <span className="text-lg font-bold text-indigo-800">{attendanceRate}%</span>
        </div>
        <div className="w-full bg-indigo-200 rounded-full h-2 mt-2">
          <div 
            className="bg-indigo-600 h-2 rounded-full transition-all duration-300" 
            style={{ width: `${attendanceRate}%` }}
          ></div>
        </div>
        <div className="flex justify-between text-xs text-indigo-600 mt-1">
          <span>{presentDays} hadir</span>
          <span>{totalDays} hari</span>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <div className="bg-green-50 p-3 rounded-lg flex flex-col">
          <div className="flex items-center mb-1">
            <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
            <p className="text-green-800 text-sm font-medium">Hadir</p>
          </div>
          <p className="text-2xl font-bold text-green-800">{stats.hadir}</p>
          {totalDays > 0 && (
            <p className="text-xs text-green-600 mt-1">
              {Math.round((stats.hadir / totalDays) * 100)}%
            </p>
          )}
        </div>
        
        <div className="bg-orange-50 p-3 rounded-lg flex flex-col">
          <div className="flex items-center mb-1">
            <div className="w-3 h-3 bg-orange-500 rounded-full mr-2"></div>
            <p className="text-orange-800 text-sm font-medium">Terlambat</p>
          </div>
          <p className="text-2xl font-bold text-orange-800">{stats.telat}</p>
          {totalDays > 0 && (
            <p className="text-xs text-orange-600 mt-1">
              {Math.round((stats.telat / totalDays) * 100)}%
            </p>
          )}
        </div>
        
        <div className="bg-blue-50 p-3 rounded-lg flex flex-col">
          <div className="flex items-center mb-1">
            <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
            <p className="text-blue-800 text-sm font-medium">Izin</p>
          </div>
          <p className="text-2xl font-bold text-blue-800">{stats.izin}</p>
          {totalDays > 0 && (
            <p className="text-xs text-blue-600 mt-1">
              {Math.round((stats.izin / totalDays) * 100)}%
            </p>
          )}
        </div>
        
        <div className="bg-purple-50 p-3 rounded-lg flex flex-col">
          <div className="flex items-center mb-1">
            <div className="w-3 h-3 bg-purple-500 rounded-full mr-2"></div>
            <p className="text-purple-800 text-sm font-medium">Sakit</p>
          </div>
          <p className="text-2xl font-bold text-purple-800">{stats.sakit}</p>
          {totalDays > 0 && (
            <p className="text-xs text-purple-600 mt-1">
              {Math.round((stats.sakit / totalDays) * 100)}%
            </p>
          )}
        </div>
        
        <div className="bg-red-50 p-3 rounded-lg flex flex-col">
          <div className="flex items-center mb-1">
            <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
            <p className="text-red-800 text-sm font-medium">Alpa</p>
          </div>
          <p className="text-2xl font-bold text-red-800">{stats.alpa}</p>
          {totalDays > 0 && (
            <p className="text-xs text-red-600 mt-1">
              {Math.round((stats.alpa / totalDays) * 100)}%
            </p>
          )}
        </div>
        
        <div className="bg-gray-50 p-3 rounded-lg flex flex-col">
          <div className="flex items-center mb-1">
            <div className="w-3 h-3 bg-gray-500 rounded-full mr-2"></div>
            <p className="text-gray-800 text-sm font-medium">Total</p>
          </div>
          <p className="text-2xl font-bold text-gray-800">{totalDays}</p>
          <p className="text-xs text-gray-600 mt-1">hari kerja</p>
        </div>
      </div>

      {/* Legend for small screens */}
      <div className="mt-4 pt-3 border-t border-gray-200">
        <p className="text-xs text-gray-500 text-center">
          Statistik kehadiran untuk bulan {formatMonth(month)}
        </p>
      </div>
    </div>
  );
};

export default QuickStats;