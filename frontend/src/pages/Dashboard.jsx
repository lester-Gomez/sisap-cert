import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaExclamationTriangle, FaCheckCircle, FaClock, FaBuilding } from 'react-icons/fa';

const API_URL = 'http://localhost:3001/api';

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    axios.get(`${API_URL}/dashboard/estadisticas`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => setStats(res.data.data))
    .catch(err => console.error(err))
    .finally(() => setCargando(false));
  }, []);

  if (cargando) return <div className="text-center p-5"><div className="spinner-border" /></div>;

  const statCards = [
    { title: 'Total Incidentes', value: stats?.resumen?.total_incidentes || 0, icon: <FaExclamationTriangle />, color: 'primary' },
    { title: 'Pendientes', value: stats?.resumen?.pendientes || 0, icon: <FaClock />, color: 'warning' },
    { title: 'En Proceso', value: stats?.resumen?.en_proceso || 0, icon: <FaClock />, color: 'info' },
    { title: 'Resueltos', value: stats?.resumen?.resueltos || 0, icon: <FaCheckCircle />, color: 'success' },
  ];

  return (
    <div>
      <h2 className="mb-4">Dashboard</h2>

      <div className="row g-4 mb-4">
        {statCards.map((card, i) => (
          <div className="col-md-3" key={i}>
            <div className={`card border-${card.color} h-100`}>
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="text-muted">{card.title}</h6>
                    <h3 className="mb-0">{card.value}</h3>
                  </div>
                  <div className={`text-${card.color} fs-2`}>{card.icon}</div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header bg-white">
          <h5 className="mb-0">Incidentes Recientes</h5>
        </div>
        <div className="card-body">
          <table className="table table-hover">
            <thead>
              <tr>
                <th>Código</th>
                <th>Título</th>
                <th>Tipo</th>
                <th>Prioridad</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {stats?.recientes?.map(inc => (
                <tr key={inc.id}>
                  <td><span className="badge bg-secondary">{inc.codigo}</span></td>
                  <td>{inc.titulo}</td>
                  <td>{inc.tipo}</td>
                  <td>
                    <span className={`badge bg-${inc.prioridad === 'critica' ? 'danger' : inc.prioridad === 'alta' ? 'warning' : 'info'}`}>
                      {inc.prioridad}
                    </span>
                  </td>
                  <td>
                    <span className="badge" style={{ backgroundColor: inc.estado_color }}>
                      {inc.estado_nombre}
                    </span>
                  </td>
                </tr>
              )) || <tr><td colSpan="5" className="text-center">No hay incidentes</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;