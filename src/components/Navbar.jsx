// src/components/Navbar.jsx
import { Link, useNavigate } from 'react-router-dom';
import { useAdmin } from '../context/AdminContext';

export default function Navbar() {
  const { admin, logout } = useAdmin();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!admin) return null;

  return (
    <nav className="bg-indigo-800 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/dashboard" className="font-bold text-xl">
            Admin Panel – Farmer Harvest Connect
          </Link>

          <div className="flex items-center space-x-4">
            <span className="text-indigo-200">Admin</span>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-md text-sm font-medium transition"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}