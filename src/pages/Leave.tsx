import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { collection, addDoc, query, where, orderBy, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';
import { format, addDays } from 'date-fns';
import { id } from 'date-fns/locale';
import { toast } from 'react-hot-toast';

interface LeaveRequest {
  id?: string;
  date: string;
  type: 'izin' | 'sakit';
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: any;
}

const Leave: React.FC = () => {
  const { currentUser } = useAuth();
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [type, setType] = useState<'izin' | 'sakit'>('izin');
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (!currentUser) return;
    fetchRequests();
  }, [currentUser]);

  const fetchRequests = async () => {
    if (!currentUser) return;

    setLoading(true);
    try {
      const q = query(
        collection(db, 'leaves'),
        where('uid', '==', currentUser.uid),
        orderBy('createdAt', 'desc'),
        limit(10)
      );

      const querySnapshot = await getDocs(q);
      const newRequests: LeaveRequest[] = [];
      
      querySnapshot.forEach((doc) => {
        newRequests.push({
          id: doc.id,
          ...doc.data()
        } as LeaveRequest);
      });

      setRequests(newRequests);
    } catch (error) {
      console.error('Error fetching leave requests:', error);
      toast.error('Gagal memuat data izin');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    setSubmitting(true);
    try {
      // Validasi: tidak bisa mengajukan untuk tanggal yang sudah lewat
      const selectedDate = new Date(date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (selectedDate < today) {
        toast.error('Tidak bisa mengajukan izin untuk tanggal yang sudah lewat');
        return;
      }

      // Minta izin lokasi untuk validasi
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        });
      });

      const { latitude, longitude, accuracy } = position.coords;

      // Simpan permintaan izin
      await addDoc(collection(db, 'leaves'), {
        uid: currentUser.uid,
        date: date.replace(/-/g, ''),
        type,
        reason,
        status: 'pending',
        requestPos: { lat: latitude, lng: longitude, accuracy },
        createdAt: new Date()
      });

      toast.success('Permintaan izin berhasil diajukan');
      setReason('');
      fetchRequests(); // Refresh list
    } catch (error: any) {
      if (error.code === error.PERMISSION_DENIED) {
        toast.error('Izin akses lokasi diperlukan untuk mengajukan izin');
      } else {
        console.error('Error submitting leave request:', error);
        toast.error('Gagal mengajukan izin: ' + error.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getStatusText = (status: string): string => {
    switch (status) {
      case 'approved': return 'Disetujui';
      case 'rejected': return 'Ditolak';
      default: return 'Menunggu';
    }
  };

  const formatDisplayDate = (dateStr: string): string => {
    const year = dateStr.substring(0, 4);
    const month = dateStr.substring(4, 6);
    const day = dateStr.substring(6, 8);
    return format(parseISO(`${year}-${month}-${day}`), 'dd MMM yyyy', { locale: id });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-4 md:py-6">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Pengajuan Izin/Sakit</h1>
        <p className="text-gray-600 mt-1">Ajukan izin atau sakit untuk ketidakhadiran</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {/* Form Pengajuan */}
        <div className="bg-white rounded-lg shadow p-4 md:p-6">
          <h2 className="text-xl font-semibold mb-4">Ajukan Izin/Sakit</h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tanggal
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                min={format(new Date(), 'yyyy-MM-dd')}
                max={format(addDays(new Date(), 30), 'yyyy-MM-dd')}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Jenis
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as 'izin' | 'sakit')}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                required
              >
                <option value="izin">Izin</option>
                <option value="sakit">Sakit</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Alasan
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Jelaskan alasan izin/sakit Anda"
                required
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors duration-200"
            >
              {submitting ? 'Mengajukan...' : 'Ajukan Izin/Sakit'}
            </button>
          </form>
        </div>

        {/* Daftar Pengajuan */}
        <div className="bg-white rounded-lg shadow p-4 md:p-6">
          <h2 className="text-xl font-semibold mb-4">Riwayat Pengajuan</h2>
          
          {loading ? (
            <div className="animate-pulse space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-gray-200 rounded-lg"></div>
              ))}
            </div>
          ) : requests.length === 0 ? (
            <p className="text-gray-500 text-center py-8">Belum ada pengajuan</p>
          ) : (
            <div className="space-y-3">
              {requests.map((request) => (
                <div key={request.id} className="border border-gray-200 rounded-lg p-3">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-medium text-sm">
                      {formatDisplayDate(request.date)}
                    </span>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(request.status)}`}>
                      {getStatusText(request.status)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm capitalize">{request.type}</span>
                    <span className="text-xs text-gray-500">
                      {request.createdAt && format(request.createdAt.toDate(), 'dd MMM', { locale: id })}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-2 line-clamp-2">{request.reason}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Leave;