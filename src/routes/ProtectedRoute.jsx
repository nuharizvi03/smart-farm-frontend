
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const ProtectedRoute = ({ allowedRoles }) => {
  const { isAuthenticated, role, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f2f8f4]">
        <p className="text-[#1b5e37] font-medium">
          Checking authentication...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Users with temporary passwords must change them first.
  if (user?.must_change_password) {
    return <Navigate to="/change-password" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    if (role === 'admin') {
      return <Navigate to="/admin/dashboard" replace />;
    }

    if (role === 'extension_officer') {
      return <Navigate to="/extension-officer/dashboard" replace />;
    }

    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;

// import { Navigate, Outlet } from 'react-router-dom';
// import { useAuth } from '../hooks/useAuth';

// const ProtectedRoute = ({ allowedRoles }) => {
//   const { isAuthenticated, role, loading } = useAuth();

//   // Wait until authentication verification is complete.
//   if (loading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-[#f2f8f4]">
//         <p className="text-[#1b5e37] font-medium">
//           Checking authentication...
//         </p>
//       </div>
//     );
//   }

//   // Redirect unauthenticated users to login.
//   if (!isAuthenticated) {
//     return <Navigate to="/login" replace />;
//   }

//   // Restrict access based on the user's role.
//   if (allowedRoles && !allowedRoles.includes(role)) {
//     if (role === 'admin') {
//       return <Navigate to="/admin/dashboard" replace />;
//     }

//     if (role === 'extension_officer') {
//       return <Navigate to="/extension-officer/dashboard" replace />;
//     }

//     return <Navigate to="/dashboard" replace />;
//   }

//   return <Outlet />;

  
// };

// export default ProtectedRoute;
