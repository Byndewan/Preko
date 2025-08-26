import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, updateDoc, deleteDoc, query, where } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { toast } from 'react-hot-toast';

interface Student {
  id: string;
  fullName: string;
  email?: string;
  class: string;
  role: string;
}

const ManageStudents: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const q = query(
        collection(db, 'users'),
        where('role', '==', 'student')
      );
      
      const querySnapshot = await getDocs(q);
      const studentsList: Student[] = [];
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        studentsList.push({
          id: doc.id,
          fullName: data.fullName,
          email: data.email,
          class: data.class,
          role: data.role
        });
      });
      
      setStudents(studentsList);
    } catch (error) {
      console.error('Error fetching students:', error);
      toast.error('Gagal memuat data siswa');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (student: Student) => {
    setEditingStudent(student);
  };

  const handleSave = async () => {
    if (!editingStudent) return;

    try {
      await updateDoc(doc(db, 'users', editingStudent.id), {
        fullName: editingStudent.fullName,
        class: editingStudent.class
      });

      toast.success('Data siswa berhasil diperbarui');
      setEditingStudent(null);
      fetchStudents();
    } catch (error) {
      console.error('Error updating student:', error);
      toast.error('Gagal memperbarui data siswa');
    }
  };

  const handleDelete = async (studentId: string) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus siswa ini?')) return;

    try {
      await deleteDoc(doc(db, 'users', studentId));
      toast.success('Siswa berhasil dihapus');
      fetchStudents();
    } catch (error) {
      console.error('Error deleting student:', error);
      toast.error('Gagal menghapus siswa');
    }
  };

  const filteredStudents = students.filter(student =>
    student.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.class.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-12 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Kelola Siswa</h1>
        <p className="text-gray-600 mt-1">Daftar semua siswa yang terdaftar dalam sistem</p>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Cari siswa berdasarkan nama, kelas, atau email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Nama Lengkap
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Kelas
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredStudents.map((student) => (
                <tr key={student.id}>
                  <td className="px-4 py-4 whitespace-nowrap">
                    {editingStudent?.id === student.id ? (
                      <input
                        type="text"
                        value={editingStudent.fullName}
                        onChange={(e) => setEditingStudent({
                          ...editingStudent,
                          fullName: e.target.value
                        })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    ) : (
                      <div className="text-sm font-medium text-gray-900">
                        {student.fullName}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    {editingStudent?.id === student.id ? (
                      <input
                        type="text"
                        value={editingStudent.class}
                        onChange={(e) => setEditingStudent({
                          ...editingStudent,
                          class: e.target.value
                        })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    ) : (
                      <div className="text-sm text-gray-900">{student.class}</div>
                    )}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                    {student.email}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                    {editingStudent?.id === student.id ? (
                      <div className="flex space-x-2">
                        <button
                          onClick={handleSave}
                          className="px-3 py-1 bg-green-600 text-white rounded-md hover:bg-green-700 text-xs"
                        >
                          Simpan
                        </button>
                        <button
                          onClick={() => setEditingStudent(null)}
                          className="px-3 py-1 bg-gray-600 text-white rounded-md hover:bg-gray-700 text-xs"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEdit(student)}
                          className="px-3 py-1 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 text-xs"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(student.id)}
                          className="px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700 text-xs"
                        >
                          Hapus
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredStudents.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            {searchTerm ? 'Tidak ada siswa yang sesuai dengan pencarian' : 'Tidak ada data siswa'}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageStudents;