import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, updateDoc, query, where, orderBy } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

interface LeaveRequest {
  id: string;
  uid: string;
  date: string;
  type: 'izin' | 'sakit';
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: any;
  userFullName?: string;
  userClass?: string;
}

const ManageLeaveRequests: React.FC = () => {
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending'>('pending');

  useEffect(() => {
    fetchLeaveRequests();
  }, [filter]);

  const fetchLeaveRequests = async () => {
    try {
      let q = query(
        collection(db, 'leaves'),
        orderBy('createdAt', 'desc')
      );

      if (filter === 'pending') {
        q = query(q, where('status', '==', 'pending'));
      }

      const querySnapshot = await getDocs(q);
      const requestsList: LeaveRequest[] = [];
      
      for (const doc of querySnapshot.docs) {
        const data = doc.data();
        const request: LeaveRequest = {
          id: doc.id,
          uid: data.uid,
          date: data.date,
          type: data.type,
          reason: data.reason,
          status: data.status,
          createdAt: data.createdAt
        };

        // Get user data
        try {
          const userDoc = await getDocs(query(
            collection(db, 'users'),
            where('__name__', '==', data.uid)
          ));
          
          if (!userDoc.empty) {
            const userData = userDoc.docs[0].data();
            request.userFullName = userData.fullName;
            request.userClass = userData.class;
          }
        } catch (error) {
          console.error('Error fetching user data:', error);
        }

        requestsList.push(request);
      }
      
      setRequests(requestsList);
    } catch (error) {
      console.error('Error fetching leave requests:', error);
      toast.error('Gagal memuat data pengajuan izin');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (requestId: string) => {
    try {
      await updateDoc(doc(db, 'leaves', requestId), {
        status: 'approved'
      });
      
      toast.success('Pengajuan izin disetujui');
      fetchLeaveRequests();
    } catch (error) {
      console.error('Error approving request:', error);
      toast.error('Gagal menyetujui pengajuan');
    }
  };

  const handleReject = async (requestId: string) => {
    try {
      await updateDoc(doc(db, 'leaves', requestId), {
        status: 'rejected'
      });
      
      toast.success('Pengajuan izin ditolak');
      fetchLeaveRequests();
    } catch (error) {
      console.error('Error rejecting request:', error);
      toast.error('Gagal menolak pengajuan');
    }
  };

  const formatDisplayDate = (dateStr: string): string => {
    const year = dateStr.substring(0, 4);
    const month = dateStr.substring(4, 6);
    const day = dateStr.substring(6, 8);
    return format(new Date(`${year}-${month}-${day}`), 'dd MMMM yyyy', { locale: id });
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

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-20 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Kelola Pengajuan Izin/Sakit</h1>
        <p className="text-gray-600 mt-1">Approve atau reject pengajuan izin/sakit dari siswa</p>
      </div>

      <div className="mb-6">
        <div className="flex space-x-2">
          <button
            onClick={() => setFilter('pending')}
            className={`px-4 py-2 rounded-lg ${
              filter === 'pending' 
                ? 'bg-indigo-600 text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            } transition-colors duration-200`}
          >
            Menunggu
          </button>
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg ${
              filter === 'all' 
                ? 'bg-indigo-600 text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            } transition-colors duration-200`}
          >
            Semua
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {requests.map((request) => (
          <div key={request.id} className="bg-white shadow rounded-lg p-4 md:p-6">
            <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {request.userFullName || 'Unknown User'}
                </h3>
                <p className="text-sm text-gray-600">{request.userClass}</p>
              </div>
              <div className="md:text-right">
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(request.status)}`}>
                  {getStatusText(request.status)}
                </span>
                <p className="text-sm text-gray-500 mt-1">
                  {formatDisplayDate(request.date)}
                </p>
              </div>
            </div>

            <div className="mb-4">
              <p className="text-gray-700">{request.reason}</p>
              <p className="text-sm text-gray-500 mt-1 capitalize">
                Tipe: {request.type}
              </p>
            </div>

            {request.status === 'pending' && (
              <div className="flex space-x-2">
                <button
                  onClick={() => handleApprove(request.id)}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors duration-200"
                >
                  Setujui
                </button>
                <button
                  onClick={() => handleReject(request.id)}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors duration-200"
                >
                  Tolak
                </button>
              </div>
            )}
          </div>
        ))}

        {requests.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            {filter === 'pending' 
              ? 'Tidak ada pengajuan yang menunggu persetujuan' 
              : 'Tidak ada data pengajuan'}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageLeaveRequests;