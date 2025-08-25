import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase/config';
import { format, isToday } from 'date-fns';
import { id } from 'date-fns/locale';

const TodayStatusCard: React.FC = () => {
  const { currentUser } = useAuth();
  const [todayAttendance, setTodayAttendance] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;

    const today = new Date();
    const todayId = `${format(today, 'yyyyMMdd')}_${currentUser.uid}`;

    const unsubscribe = onSnapshot(
      doc(db, 'attendance', todayId),
      (doc) => {
        if (doc.exists()) {
          setTodayAttendance(doc.data());
        } else {
          setTodayAttendance(null);
        }
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching today attendance:', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [currentUser]);

  const getStatusMessage = () => {
    if (loading) return 'Memuat status...';
    
    if (!todayAttendance) {
      return 'Belum absen hari ini';
    }

    if (todayAttendance.status === 'hadir') {
      return 'Sudah absen masuk';
    } else if (todayAttendance.status === 'telat') {
      return 'Absen terlambat';
    } else if (todayAttendance.checkOutAt) {
      return 'Sudah absen pulang';
    }

    return 'Sudah absen masuk';
  };

  const getStatusColor = () => {
    if (loading) return 'bg-gray-100 text-gray-800';
    
    if (!todayAttendance) {
      return 'bg-yellow-100 text-yellow-800';
    }

    if (todayAttendance.status === 'hadir') {
      return 'bg-green-100 text-green-800';
    } else if (todayAttendance.status === 'telat') {
      return 'bg-orange-100 text-orange-800';
    } else if (todayAttendance.checkOutAt) {
      return 'bg-blue-100 text-blue-800';
    }

    return 'bg-green-100 text-green-800';
  };

  const formatTime = (timestamp: any) => {
    if (!timestamp) return '-';
    return format(timestamp.toDate(), 'HH:mm', { locale: id });
  };

  return (
    <div className="bg-white rounded-lg shadow p-4 md:p-6">
      <h2 className="text-lg md:text-xl font-semibold mb-4">Status Hari Ini</h2>
      
      <div className={`rounded-lg p-4 mb-4 ${getStatusColor()}`}>
        <p className="text-center font-medium">{getStatusMessage()}</p>
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <p className="text-gray-600">Tanggal</p>
          <p className="font-medium">{format(new Date(), 'dd MMM yyyy', { locale: id })}</p>
        </div>
        
        <div>
          <p className="text-gray-600">Hari</p>
          <p className="font-medium">{format(new Date(), 'EEEE', { locale: id })}</p>
        </div>
        
        <div>
          <p className="text-gray-600">Masuk</p>
          <p className="font-medium">{todayAttendance ? formatTime(todayAttendance.checkInAt) : '-'}</p>
        </div>
        
        <div>
          <p className="text-gray-600">Pulang</p>
          <p className="font-medium">{todayAttendance ? formatTime(todayAttendance.checkOutAt) : '-'}</p>
        </div>
      </div>

      {todayAttendance && todayAttendance.distanceMeters && (
        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-600">Jarak dari sekolah saat absen:</p>
          <p className="font-medium">{Math.round(todayAttendance.distanceMeters)} meter</p>
        </div>
      )}
    </div>
  );
};

export default TodayStatusCard;