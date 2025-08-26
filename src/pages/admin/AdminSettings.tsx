import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { toast } from 'react-hot-toast';

interface Settings {
  schoolLocation: {
    lat: number;
    lng: number;
  };
  geofenceRadiusMeters: number;
  checkInWindow: {
    start: string;
    end: string;
  };
  checkOutWindow: {
    start: string;
    end: string;
  };
  maxLocationAccuracyMeters: number;
}

const AdminSettings: React.FC = () => {
  const [settings, setSettings] = useState<Settings>({
    schoolLocation: { lat: -6.9, lng: 107.6 },
    geofenceRadiusMeters: 150,
    checkInWindow: { start: '06:00', end: '08:00' },
    checkOutWindow: { start: '14:00', end: '16:00' },
    maxLocationAccuracyMeters: 100
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const docRef = doc(db, 'settings', 'global');
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        setSettings(docSnap.data() as Settings);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
      toast.error('Gagal memuat pengaturan');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await setDoc(doc(db, 'settings', 'global'), settings);
      toast.success('Pengaturan berhasil disimpan');
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('Gagal menyimpan pengaturan');
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (path: string, value: any) => {
    const paths = path.split('.');
    setSettings(prev => {
      const newSettings = { ...prev };
      let current: any = newSettings;
      
      for (let i = 0; i < paths.length - 1; i++) {
        current = current[paths[i]];
      }
      
      current[paths[paths.length - 1]] = value;
      return newSettings;
    });
  };

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
        <div className="space-y-4">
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
        <h1 className="text-2xl font-bold text-gray-900">Pengaturan Sistem</h1>
        <p className="text-gray-600 mt-1">Konfigurasi pengaturan sistem absensi</p>
      </div>

      <div className="bg-white shadow rounded-lg p-4 md:p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Latitude Sekolah
            </label>
            <input
              type="number"
              step="any"
              value={settings.schoolLocation.lat}
              onChange={(e) => handleInputChange('schoolLocation.lat', parseFloat(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Longitude Sekolah
            </label>
            <input
              type="number"
              step="any"
              value={settings.schoolLocation.lng}
              onChange={(e) => handleInputChange('schoolLocation.lng', parseFloat(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Radius Absensi (meter)
          </label>
          <input
            type="number"
            value={settings.geofenceRadiusMeters}
            onChange={(e) => handleInputChange('geofenceRadiusMeters', parseInt(e.target.value))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Maksimal Akurasi Lokasi (meter)
          </label>
          <input
            type="number"
            value={settings.maxLocationAccuracyMeters}
            onChange={(e) => handleInputChange('maxLocationAccuracyMeters', parseInt(e.target.value))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-6">
          <div>
            <h3 className="text-lg font-semibold mb-3">Window Absensi Masuk</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mulai
                </label>
                <input
                  type="time"
                  value={settings.checkInWindow.start}
                  onChange={(e) => handleInputChange('checkInWindow.start', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Selesai
                </label>
                <input
                  type="time"
                  value={settings.checkInWindow.end}
                  onChange={(e) => handleInputChange('checkInWindow.end', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* <div>
            <h3 className="text-lg font-semibold mb-3">Window Absensi Pulang</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mulai
                </label>
                <input
                  type="time"
                  value={settings.checkOutWindow.start}
                  onChange={(e) => handleInputChange('checkOutWindow.start', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Selesai
                </label>
                <input
                  type="time"
                  value={settings.checkOutWindow.end}
                  onChange={(e) => handleInputChange('checkOutWindow.end', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div> */}
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 transition-colors duration-200"
        >
          {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
        </button>
      </div>
    </div>
  );
};

export default AdminSettings;