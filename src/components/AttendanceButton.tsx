import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { processAttendance } from '../utils/attendanceUtils';
import { toast } from 'react-hot-toast';

interface Props {
  hasCheckedIn: boolean;
  hasCheckedOut: boolean;
}

const AttendanceButton: React.FC<Props> = ({ hasCheckedIn, hasCheckedOut }) => {
  const [isLoading, setIsLoading] = useState(false);
  const { currentUser } = useAuth();

  const handleAttendance = async (type: 'in' | 'out') => {
    if (!currentUser) {
      toast.error('Anda harus login terlebih dahulu');
      return;
    }

    setIsLoading(true);

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        });
      });

      const { latitude, longitude, accuracy } = position.coords;

      const result = await processAttendance(
        currentUser.uid,
        type,
        latitude,
        longitude,
        accuracy
      );

      if (result.success) {
        toast.success(result.message);
        // tombol otomatis hilang karena Dashboard update dari Firestore onSnapshot
      } else {
        toast.error(result.message);
      }
    } catch (error: any) {
      if (error.code === error.PERMISSION_DENIED) {
        toast.error('Izin akses lokasi diperlukan untuk absensi');
      } else if (error.code === error.TIMEOUT) {
        toast.error('Timeout saat mengambil lokasi');
      } else {
        toast.error('Error: ' + error.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row gap-3">
      {!hasCheckedIn && (
        <button
          onClick={() => handleAttendance('in')}
          disabled={isLoading}
          className="flex-1 py-3 px-4 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors duration-200 text-sm md:text-base font-medium"
        >
          {isLoading ? 'Memproses...' : 'Absen Masuk'}
        </button>
      )}
      {!hasCheckedOut && (
        <button
          onClick={() => handleAttendance('out')}
          disabled={isLoading}
          className="flex-1 py-3 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors duration-200 text-sm md:text-base font-medium"
        >
          {isLoading ? 'Memproses...' : 'Absen Pulang'}
        </button>
      )}
    </div>
  );
};

export default AttendanceButton;
