
import React from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import FarmerDashboardPage from './pages/FarmerDashboardPage';
import ChangePasswordPage from './pages/ChangePasswordPage';

import ProtectedRoute from './routes/ProtectedRoute';

import AdminLayout from './components/admin/AdminLayout';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminUserManagementPage from './pages/admin/AdminUserManagementPage';
import AdminCropLibraryPage from './pages/admin/AdminCropLibraryPage';
import AdminExtensionOfficerPage from './pages/admin/AdminExtensionOfficerPage';
import AdminAuditLogsPage from './pages/admin/AdminAuditLogsPage';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Pages */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          {/* Forced Password Change */}
          <Route
            path="/change-password"
            element={<ChangePasswordPage />}
          />

          {/* Farmer Portal */}
          <Route element={<ProtectedRoute allowedRoles={['farmer']} />}>
            <Route path="/dashboard" element={<FarmerDashboardPage />} />
            <Route path="/farmer/dashboard" element={<FarmerDashboardPage />} />
          </Route>

          
          {/* Admin Portal */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route
                path="dashboard"
                element={<AdminDashboardPage />}
              />

              <Route
                path="users"
                element={<AdminUserManagementPage />}
              />

              {/* FR-12.3: Crop Library & Expense Categories */}
              <Route
                path="crops"
                element={<AdminCropLibraryPage />}
              />

              {/* FR-12.4: Extension Officer Management */}
              <Route
                path="extension-officers"
                element={<AdminExtensionOfficerPage />}
              />

              <Route path="audit-logs" element={<AdminAuditLogsPage />} />
            </Route>
          </Route>


          {/* Unknown Routes */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;


// import React from 'react';
// import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// import { AuthProvider } from './context/AuthContext';

// import LandingPage from './pages/LandingPage';
// import LoginPage from './pages/LoginPage';
// import RegisterPage from './pages/RegisterPage';
// import ForgotPasswordPage from './pages/ForgotPasswordPage';
// import FarmerDashboardPage from './pages/FarmerDashboardPage';

// import ProtectedRoute from './routes/ProtectedRoute';
// import AdminLayout from './components/admin/AdminLayout';
// import AdminDashboardPage from './pages/admin/AdminDashboardPage';
// import AdminUserManagementPage from './pages/admin/AdminUserManagementPage';

// function App() {
//   return (
//     <AuthProvider>
//       <Router>
//         <Routes>
//           {/* Main Landing Page */}
//           <Route path="/" element={<LandingPage />} />

//           {/* Authentication Pages */}
//           <Route path="/login" element={<LoginPage />} />
//           <Route path="/register" element={<RegisterPage />} />
//           <Route path="/forgot-password" element={<ForgotPasswordPage />} />

//           {/* Farmer Portal */}
//           <Route path="/dashboard" element={<FarmerDashboardPage />} />
//           <Route path="/farmer/dashboard" element={<FarmerDashboardPage />} />

//           {/* Admin Portal - Admin Role Only */}
//           <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
//             <Route path="/admin" element={<AdminLayout />}>
//               <Route path="dashboard" element={<AdminDashboardPage />} />
//               <Route path="dashboard" element={<AdminDashboardPage />} />
//               <Route path="users" element={<AdminUserManagementPage />} />
//             </Route>
//           </Route>

//           {/* Unknown Routes */}
//           <Route path="*" element={<Navigate to="/" replace />} />
//         </Routes>
//       </Router>
//     </AuthProvider>
//   );
// }

// export default App;
