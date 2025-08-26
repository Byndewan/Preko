import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ProfileSetup from './pages/ProfileSetup';
import Dashboard from './pages/Dashboard';
import History from './pages/History';
import Leave from './pages/Leave';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageStudents from './pages/admin/ManageStudents';
import ManageLeaveRequests from './pages/admin/ManageLeaveRequests';
import AdminSettings from './pages/admin/AdminSettings';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import AdminLayout from './layouts/AdminLayout';
import { useState } from 'react';

function App() {
  const { currentUser, userData } = useAuth()!;
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isAdmin = userData?.role === 'admin';

  return (
    <Router>
      <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
        {currentUser && !isAdmin && (
          <>
            {/* Mobile sidebar backdrop */}
            {sidebarOpen && (
              <div 
                className="fixed inset-0 bg-gray-900 bg-opacity-50 z-20 md:hidden"
                onClick={() => setSidebarOpen(false)}
              ></div>
            )}
            
            {/* Sidebar - Only for non-admin users */}
            <div className={`
              fixed md:static inset-y-0 left-0 z-30 w-64 transform
              ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} 
              md:translate-x-0 transition duration-200 ease-in-out
            `}>
              <Sidebar onClose={() => setSidebarOpen(false)} />
            </div>
          </>
        )}
        
        <div className="flex-1 flex flex-col">
          {currentUser && !isAdmin && (
            <Navbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
          )}
          
          <main className="flex-1 overflow-y-auto p-4 md:p-6">
            <Routes>
              {/* Public Routes */}
              <Route 
                path="/login" 
                element={!currentUser ? <Login /> : <Navigate to={isAdmin ? "/admin" : "/dashboard"} />} 
              />
              <Route 
                path="/signup" 
                element={!currentUser ? <Signup /> : <Navigate to={isAdmin ? "/admin" : "/dashboard"} />} 
              />
              
              {/* Student Routes */}
              <Route 
                path="/profile-setup" 
                element={currentUser && !isAdmin ? <ProfileSetup /> : <Navigate to="/login" />} 
              />
              <Route 
                path="/dashboard" 
                element={currentUser && !isAdmin ? <Dashboard /> : <Navigate to="/login" />} 
              />
              <Route 
                path="/history" 
                element={currentUser && !isAdmin ? <History /> : <Navigate to="/login" />} 
              />
              <Route 
                path="/leave" 
                element={currentUser && !isAdmin ? <Leave /> : <Navigate to="/login" />} 
              />
              
              {/* Admin Routes */}
              <Route 
                path="/admin" 
                element={currentUser && isAdmin ? <AdminLayout><AdminDashboard /></AdminLayout> : <Navigate to="/dashboard" />} 
              />
              <Route 
                path="/admin/students" 
                element={currentUser && isAdmin ? <AdminLayout><ManageStudents /></AdminLayout> : <Navigate to="/dashboard" />} 
              />
              <Route 
                path="/admin/leave-requests" 
                element={currentUser && isAdmin ? <AdminLayout><ManageLeaveRequests /></AdminLayout> : <Navigate to="/dashboard" />} 
              />
              <Route 
                path="/admin/settings" 
                element={currentUser && isAdmin ? <AdminLayout><AdminSettings /></AdminLayout> : <Navigate to="/dashboard" />} 
              />
              
              {/* Default Route */}
              <Route 
                path="/" 
                element={<Navigate to={currentUser ? (isAdmin ? "/admin" : "/dashboard") : "/login"} />} 
              />
            </Routes>
          </main>
        </div>
        
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
            success: {
              duration: 3000,
              iconTheme: {
                primary: '#10B981',
                secondary: '#fff',
              },
            },
            error: {
              iconTheme: {
                primary: '#EF4444',
                secondary: '#fff',
              },
            },
          }}
        />
      </div>
    </Router>
  );
}

export default App;