import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Organizaciones from './pages/Organizaciones';
import Departamentos from './pages/Departamentos';
import Incidentes from './pages/Incidentes';
import Usuarios from './pages/Usuarios';

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="organizaciones" element={<Organizaciones />} />
          <Route path="departamentos" element={<Departamentos />} />
          <Route path="incidentes" element={<Incidentes />} />
          <Route path="usuarios" element={<Usuarios />} />
        </Route>
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;