import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase/config';
import { toast } from 'react-hot-toast';
import AttendanceButton from '../components/AttendanceButton';
import QuickStats from '../components/QuickStats';
import TodayStatusCard from '../components/TodayStatusCard';
import { useNavigate } from 'react-router-dom';

interface UserData {
  fullName: string;
  kelas: string;
  role: string;
}

const Dashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  const [hasCheckedIn, setHasCheckedIn] = useState(false);
  const [hasCheckedOut, setHasCheckedOut] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser) return;

    // ambil data profil
    const unsubscribeUser = onSnapshot(
      doc(db, 'users', currentUser.uid),
      (docSnap) => {
        if (docSnap.exists()) {
          setUserData(docSnap.data() as UserData);
        } else {
          toast.error('Data pengguna tidak ditemukan, silakan lengkapi profil.');
          navigate('/profile-setup');
        }
        setLoading(false);
      },
      (error) => {
        toast.error('Error mengambil data: ' + error.message);
        setLoading(false);
      }
    );

    // ambil status absensi hari ini
    const today = new Date().toISOString().split('T')[0];
    const unsubscribeAttendance = onSnapshot(
      doc(db, 'attendance', `${currentUser.uid}_${today}`),
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setHasCheckedIn(!!data.in);
          setHasCheckedOut(!!data.out);
        }
      }
    );

    return () => {
      unsubscribeUser();
      unsubscribeAttendance();
    };
  }, [currentUser, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-4 md:py-8">
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
          Selamat datang, {userData?.fullName}
        </h1>
        <p className="text-gray-600 mt-1">{userData?.kelas}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-6 md:mb-8">
        <TodayStatusCard />
        <QuickStats />
      </div>

      <div className="bg-white rounded-lg shadow p-4 md:p-6">
        <h2 className="text-xl font-semibold mb-4">Absensi Hari Ini</h2>
        <AttendanceButton
          hasCheckedIn={hasCheckedIn}
          hasCheckedOut={hasCheckedOut}
        />
      </div>
    </div>
  );
};

export default Dashboard;
