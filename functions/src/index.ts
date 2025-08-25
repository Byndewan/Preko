import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import { distanceMeters } from './geoutils';

admin.initializeApp();

export const attendanceCheckIn = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User tidak terautentikasi');
  }

  const { type, lat, lng, accuracy } = data;
  const uid = context.auth.uid;

  if (!type || !lat || !lng || !accuracy) {
    throw new functions.https.HttpsError('invalid-argument', 'Data tidak lengkap');
  }

  try {
    const settingsDoc = await admin.firestore().doc('settings/global').get();
    if (!settingsDoc.exists) {
      throw new functions.https.HttpsError('failed-precondition', 'Settings belum dikonfigurasi');
    }

    const settings = settingsDoc.data();
    const schoolLocation = settings?.schoolLocation;
    const geofenceRadius = settings?.geofenceRadiusMeters || 150;
    const maxAccuracy = settings?.maxLocationAccuracyMeters || 100;

    if (accuracy > maxAccuracy) {
      return {
        success: false,
        message: `Akurasi lokasi terlalu rendah (${accuracy}m). Harus ≤ ${maxAccuracy}m`
      };
    }

    const distance = distanceMeters(
      { lat, lng },
      { lat: schoolLocation.lat, lng: schoolLocation.lng }
    );

    if (distance > geofenceRadius) {
      return {
        success: false,
        message: `Anda berada di luar radius sekolah (${Math.round(distance)}m > ${geofenceRadius}m)`
      };
    }

    const today = new Date().toISOString().split('T')[0].replace(/-/g, '');
    const attendanceId = `${today}_${uid}`;

    const existingAttendance = await admin.firestore().doc(`attendance/${attendanceId}`).get();

    if (type === 'in' && existingAttendance.exists) {
      return {
        success: false,
        message: 'Anda sudah melakukan absensi masuk hari ini'
      };
    }

    if (type === 'out' && !existingAttendance.exists) {
      return {
        success: false,
        message: 'Anda belum melakukan absensi masuk hari ini'
      };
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

    const attendanceData: any = {
      uid,
      date: today,
      class: '',
      [`checkIn${type === 'in' ? 'At' : 'Out'}`]: admin.firestore.FieldValue.serverTimestamp(),
      [`checkIn${type === 'in' ? 'Pos' : 'OutPos'}`]: { lat, lng, accuracy },
      distanceMeters: distance,
      status: type === 'in' ? status : existingAttendance.data()?.status,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };

    if (type === 'in') {
      const userDoc = await admin.firestore().doc(`users/${uid}`).get();
      if (userDoc.exists) {
        attendanceData.class = userDoc.data()?.class;
      }

      await admin.firestore().doc(`attendance/${attendanceId}`).set(attendanceData);
    } else {
      await admin.firestore().doc(`attendance/${attendanceId}`).update(attendanceData);
    }

    return {
      success: true,
      message: `Absensi ${type === 'in' ? 'masuk' : 'pulang'} berhasil`,
      recordId: attendanceId
    };

  } catch (error: any) {
    console.error('Error dalam attendanceCheckIn:', error);
    throw new functions.https.HttpsError('internal', 'Terjadi kesalahan server: ' + error.message);
  }
});

export const distanceMeters = (a: { lat: number, lng: number }, b: { lat: number, lng: number }) => {
  const toRad = (v: number) => (v * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s1 = Math.sin(dLat / 2) ** 2 +
            Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s1));
};