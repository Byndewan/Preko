import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const ProfileSetup: React.FC = () => {
  const [fullName, setFullName] = useState('');
  const [classRoom, setClassRoom] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    setIsLoading(true);
    try {
      await setDoc(doc(db, 'users', currentUser.uid), {
        fullName,
        class: classRoom,
        role: 'student',
        createdAt: new Date()
      });

      toast.success('Profil berhasil disimpan!');
      navigate('/dashboard');
    } catch (error: any) {
      toast.error('Error menyimpan profil: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-4 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="max-w-md w-full space-y-6">
        <div>
          <div className="flex justify-center">
            <div className="rounded-full bg-indigo-100 p-3">
              <svg className="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
          </div>
          <h2 className="mt-4 text-center text-2xl md:text-3xl font-bold text-gray-900">
            Lengkapi Profil Anda
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Silakan isi data diri Anda untuk melanjutkan
          </p>
        </div>
        
        <form className="mt-2 space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-3">
            <div>
              <label htmlFor="full-name" className="block text-sm font-medium text-gray-700 mb-1">
                Nama Lengkap ( Masukan Kembali Nama Lengkap Anda )
              </label>
              <input
                id="full-name"
                name="fullName"
                type="text"
                required
                className="appearance-none block w-full px-4 py-3 border border-gray-300 rounded-lg placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                placeholder="Masukkan nama lengkap"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="class" className="block text-sm font-medium text-gray-700 mb-1">
                Kelas
              </label>
              <input
                id="class"
                name="class"
                type="text"
                required
                className="appearance-none block w-full px-4 py-3 border border-gray-300 rounded-lg placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                placeholder="Contoh: X RPL 1"
                value={classRoom}
                onChange={(e) => setClassRoom(e.target.value)}
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 transition-colors duration-200"
            >
              {isLoading ? 'Menyimpan...' : 'Simpan dan Lanjutkan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfileSetup;