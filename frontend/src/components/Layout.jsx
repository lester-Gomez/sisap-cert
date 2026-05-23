import React from 'react';
import { Outlet, useNavigate, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaHome, FaBuilding, FaUsers, FaExclamationTriangle, FaUserCog, FaSignOutAlt } from 'react-icons/fa';

function Layout() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  if (!usuario) {
    navigate('/login');
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { path: '/', icon: <FaHome />, label: 'Dashboard' },
    { path: '/organizaciones', icon: <FaBuilding />, label: 'Organizaciones' },
    { path: '/departamentos', icon: <FaUsers />, label: 'Departamentos' },
    { path: '/incidentes', icon: <FaExclamationTriangle />, label: 'Incidentes' },
    { path: '/usuarios', icon: <FaUserCog />, label: 'Usuarios' },
  ];

  return (
    <div className="d-flex" style={{ minHeight: '100vh' }}>
      {/* Sidebar */}
      <div className="bg-dark text-white p-3" style={{ width: '250px', minHeight: '100vh' }}>
        <h4 className="mb-4 text-center">SISAP-CERT</h4>
        <div className="mb-3 text-center">
          <small>{usuario.nombres} {usuario.apellidos}</small>
          <br />
          <small className="text-muted">Rol ID: {usuario.rol_id}</small>
        </div>
        <hr className="text-white" />
        <nav className="nav flex-column">
          {menuItems.map(item => (
            <NavLink key={item.path} to={item.path}
              className={({ isActive }) => `nav-link text-white ${isActive ? 'bg-primary rounded' : ''}`}>
              {item.icon} <span className="ms-2">{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <hr className="text-white mt-auto" />
        <button onClick={handleLogout} className="btn btn-outline-danger w-100">
          <FaSignOutAlt /> Salir
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-grow-1 p-4" style={{ backgroundColor: '#f8f9fa' }}>
        <Outlet />
      </div>
    </div>
  );
}

export default Layout;