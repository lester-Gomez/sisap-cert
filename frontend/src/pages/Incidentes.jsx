import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:3001/api';

function Incidentes() {
  const [incidentes, setIncidentes] = useState([]);
  const [organizaciones, setOrganizaciones] = useState([]);
  const [orgId, setOrgId] = useState('');
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [tipo, setTipo] = useState('otro');
  const [prioridad, setPrioridad] = useState('media');

  useEffect(() => {
    const token = localStorage.getItem('token');
    axios.get(`${API_URL}/organizaciones`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => setOrganizaciones(res.data.data));
    
    cargarIncidentes();
  }, []);

  const cargarIncidentes = async () => {
    const token = localStorage.getItem('token');
    const res = await axios.get(`${API_URL}/incidentes`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setIncidentes(res.data.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    await axios.post(`${API_URL}/incidentes`, {
      organizacion_id: orgId,
      titulo,
      descripcion,
      tipo,
      prioridad
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setTitulo('');
    setDescripcion('');
    cargarIncidentes();
  };

  const getPrioridadColor = (p) => {
    if (p === 'critica') return 'danger';
    if (p === 'alta') return 'warning';
    if (p === 'media') return 'info';
    return 'secondary';
  };

  return (
    <div>
      <h2 className="mb-4">Incidentes</h2>
      
      <div className="card mb-4">
        <div className="card-body">
          <h5 className="card-title">Nuevo Incidente</h5>
          <form onSubmit={handleSubmit}>
            <div className="row mb-2">
              <div className="col-md-3">
                <select className="form-select" value={orgId} onChange={e => setOrgId(e.target.value)} required>
                  <option value="">Organización</option>
                  {organizaciones.map(org => (
                    <option key={org.id} value={org.id}>{org.nombre}</option>
                  ))}
                </select>
              </div>
              <div className="col-md-3">
                <select className="form-select" value={tipo} onChange={e => setTipo(e.target.value)}>
                  <option value="seguridad">Seguridad</option>
                  <option value="operativo">Operativo</option>
                  <option value="tecnico">Técnico</option>
                  <option value="administrativo">Administrativo</option>
                  <option value="otro">Otro</option>
                </select>
              </div>
              <div className="col-md-3">
                <select className="form-select" value={prioridad} onChange={e => setPrioridad(e.target.value)}>
                  <option value="baja">Baja</option>
                  <option value="media">Media</option>
                  <option value="alta">Alta</option>
                  <option value="critica">Crítica</option>
                </select>
              </div>
              <div className="col-md-3">
                <button type="submit" className="btn btn-primary">Crear</button>
              </div>
            </div>
            <div className="row">
              <div className="col-md-6">
                <input type="text" className="form-control" placeholder="Título" 
                  value={titulo} onChange={e => setTitulo(e.target.value)} required />
              </div>
              <div className="col-md-6">
                <input type="text" className="form-control" placeholder="Descripción" 
                  value={descripcion} onChange={e => setDescripcion(e.target.value)} />
              </div>
            </div>
          </form>
        </div>
      </div>

      <table className="table table-striped">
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
          {incidentes.map(inc => (
            <tr key={inc.id}>
              <td><span className="badge bg-secondary">{inc.codigo}</span></td>
              <td>{inc.titulo}</td>
              <td>{inc.tipo}</td>
              <td><span className={`badge bg-${getPrioridadColor(inc.prioridad)}`}>{inc.prioridad}</span></td>
              <td><span className="badge" style={{backgroundColor: inc.estado_color}}>{inc.estado_nombre}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Incidentes;