import { doc, setDoc, updateDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { distanceMeters } from './geoutils';

export const processAttendance = async (
  uid: string, 
  type: 'in' | 'out', 
  lat: number, 
  lng: number, 
  accuracy: number
) => {
  try {
    const settingsDoc = await getDoc(doc(db, 'settings/global'));
    if (!settingsDoc.exists()) {
      throw new Error('Settings belum dikonfigurasi');
    }

    const settings = settingsDoc.data();
    const schoolLocation = settings.schoolLocation;
    const geofenceRadius = settings.geofenceRadiusMeters || 150;
    const maxAccuracy = settings.maxLocationAccuracyMeters || 100;

    if (accuracy > maxAccuracy) {
      throw new Error(`Akurasi lokasi terlalu rendah (${accuracy}m). Harus ≤ ${maxAccuracy}m`);
    }

    const distance = distanceMeters(
      { lat, lng },
      { lat: schoolLocation.lat, lng: schoolLocation.lng }
    );

    if (distance > geofenceRadius) {
      throw new Error(`Anda berada di luar radius sekolah (${Math.round(distance)}m > ${geofenceRadius}m)`);
    }

    const today = new Date().toISOString().split('T')[0].replace(/-/g, '');
    const attendanceId = `${today}_${uid}`;

    const existingAttendance = await getDoc(doc(db, `attendance/${attendanceId}`));

    if (type === 'in' && existingAttendance.exists()) {
      throw new Error('Anda sudah melakukan absensi masuk hari ini');
    }

    if (type === 'out' && !existingAttendance.exists()) {
      throw new Error('Anda belum melakukan absensi masuk hari ini');
    }

    const now = new Date();
    const checkInWindow = settings.checkInWindow;
    const [startHour, startMinute] = checkInWindow.start.split(':').map(Number);
    const [endHour, endMinute] = checkInWindow.end.split(':').map(Number);
    
    const startTime = new Date(now);
    startTime.setHours(startHour, startMinute, 0, 0);
    
    const endTime = new Date(now);
    endTime.setHours(endHour, endMinute, 0, 0);

    let status = 'hadir';
    if (now > endTime) {
      status = 'telat';
    }

    const userDoc = await getDoc(doc(db, `users/${uid}`));
    const userData = userDoc.exists() ? userDoc.data() : {};

    const attendanceData: any = {
      uid,
      date: today,
      class: userData.class || '',
      distanceMeters: distance,
      updatedAt: serverTimestamp()
    };

    if (type === 'in') {
      attendanceData.checkInAt = serverTimestamp();
      attendanceData.checkInPos = { lat, lng, accuracy };
      attendanceData.status = status;
      
      await setDoc(doc(db, `attendance/${attendanceId}`), attendanceData);
    } else {
      attendanceData.checkOutAt = serverTimestamp();
      attendanceData.checkOutPos = { lat, lng, accuracy };
      
      await updateDoc(doc(db, `attendance/${attendanceId}`), attendanceData);
    }

    return {
      success: true,
      message: `Absensi ${type === 'in' ? 'masuk' : 'pulang'} berhasil`,
      recordId: attendanceId
    };

  } catch (error: any) {
    console.error('Error dalam processAttendance:', error);
    return {
      success: false,
      message: error.message || 'Terjadi kesalahan saat proses absensi'
    };
  }
};
