import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { collection, query, where, orderBy, getDocs, limit, startAfter } from 'firebase/firestore';
import { db } from '../firebase/config';
import { format, parseISO, startOfMonth, endOfMonth } from 'date-fns';
import { id } from 'date-fns/locale';

interface AttendanceRecord {
  id: string;
  date: string;
  checkInAt: any;
  checkOutAt: any;
  status: string;
  distanceMeters: number;
}

const History: React.FC = () => {
  const { currentUser } = useAuth();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const [hasMore, setHasMore] = useState(true);
  const [lastVisible, setLastVisible] = useState<any>(null);

  useEffect(() => {
    if (!currentUser) return;
    fetchRecords(true);
  }, [currentUser, selectedMonth]);

  const fetchRecords = async (reset: boolean = false) => {
    if (!currentUser) return;

    setLoading(true);
    try {
      const monthStart = startOfMonth(selectedMonth);
      const monthEnd = endOfMonth(selectedMonth);

      let q = query(
        collection(db, 'attendance'),
        where('uid', '==', currentUser.uid),
        where('date', '>=', formatDate(monthStart)),
        where('date', '<=', formatDate(monthEnd)),
        orderBy('date', 'desc'),
        limit(10)
      );

      if (!reset && lastVisible) {
        q = query(q, startAfter(lastVisible));
      }

      const querySnapshot = await getDocs(q);
      
      const newRecords: AttendanceRecord[] = [];
      querySnapshot.forEach((doc) => {
        newRecords.push({
          id: doc.id,
          ...doc.data()
        } as AttendanceRecord);
      });

      if (reset) {
        setRecords(newRecords);
      } else {
        setRecords([...records, ...newRecords]);
      }

      setLastVisible(querySnapshot.docs[querySnapshot.docs.length - 1]);
      setHasMore(querySnapshot.docs.length === 10);
    } catch (error) {
      console.error('Error fetching records:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date: Date): string => {
    return date.toISOString().split('T')[0].replace(/-/g, '');
  };

  const formatDisplayDate = (dateStr: string): string => {
    const year = dateStr.substring(0, 4);
    const month = dateStr.substring(4, 6);
    const day = dateStr.substring(6, 8);
    return format(parseISO(`${year}-${month}-${day}`), 'dd MMM yyyy', { locale: id });
  };

  const formatTime = (timestamp: any): string => {
    if (!timestamp) return '-';
    return format(timestamp.toDate(), 'HH:mm', { locale: id });
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'hadir': return 'bg-green-100 text-green-800';
      case 'telat': return 'bg-orange-100 text-orange-800';
      case 'izin': return 'bg-blue-100 text-blue-800';
      case 'sakit': return 'bg-purple-100 text-purple-800';
      case 'alpa': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const changeMonth = (direction: 'prev' | 'next') => {
    const newMonth = new Date(selectedMonth);
    if (direction === 'prev') {
      newMonth.setMonth(newMonth.getMonth() - 1);
    } else {
      newMonth.setMonth(newMonth.getMonth() + 1);
    }
    setSelectedMonth(newMonth);
    setLastVisible(null);
  };

  const loadMore = () => {
    fetchRecords(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-4 md:py-6">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Riwayat Absensi</h1>
        <p className="text-gray-600 mt-1">Lihat history absensi Anda</p>
      </div>

      <div className="bg-white rounded-lg shadow p-4 md:p-6 mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <h2 className="text-xl font-semibold">
            {format(selectedMonth, 'MMMM yyyy', { locale: id })}
          </h2>
          <div className="flex space-x-2">
            <button
              onClick={() => changeMonth('prev')}
              className="px-3 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors duration-200"
            >
              ←
            </button>
            <button
              onClick={() => setSelectedMonth(new Date())}
              className="px-3 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors duration-200"
            >
              Bulan Ini
            </button>
            <button
              onClick={() => changeMonth('next')}
              className="px-3 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors duration-200"
            >
              →
            </button>
          </div>
        </div>

        {records.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            {loading ? 'Memuat data...' : 'Tidak ada data absensi untuk bulan ini'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tanggal
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Masuk
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Pulang
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Jarak
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {records.map((record) => (
                  <tr key={record.id}>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {formatDisplayDate(record.date)}
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(record.status)}`}>
                        {record.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatTime(record.checkInAt)}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatTime(record.checkOutAt)}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                      {record.distanceMeters ? `${Math.round(record.distanceMeters)}m` : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {hasMore && (
          <div className="mt-6 text-center">
            <button
              onClick={loadMore}
              disabled={loading}
              className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 transition-colors duration-200"
            >
              {loading ? 'Memuat...' : 'Muat Lebih Banyak'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default History;