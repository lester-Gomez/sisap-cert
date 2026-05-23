import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:3001/api';

function Departamentos() {
  const [departamentos, setDepartamentos] = useState([]);
  const [organizaciones, setOrganizaciones] = useState([]);
  const [orgId, setOrgId] = useState('');
  const [nombre, setNombre] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    axios.get(`${API_URL}/organizaciones`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => setOrganizaciones(res.data.data));
  }, []);

  const cargarDepartamentos = async (id) => {
    const token = localStorage.getItem('token');
    const res = await axios.get(`${API_URL}/departamentos/organizacion/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setDepartamentos(res.data.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    await axios.post(`${API_URL}/departamentos`, { 
      organizacion_id: orgId, nombre 
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setNombre('');
    cargarDepartamentos(orgId);
  };

  return (
    <div>
      <h2 className="mb-4">Departamentos</h2>
      
      <div className="card mb-4">
        <div className="card-body">
          <h5 className="card-title">Nuevo Departamento</h5>
          <form onSubmit={handleSubmit}>
            <div className="row">
              <div className="col-md-4">
                <select className="form-select" value={orgId} onChange={e => {
                  setOrgId(e.target.value);
                  cargarDepartamentos(e.target.value);
                }} required>
                  <option value="">Seleccionar Organización</option>
                  {organizaciones.map(org => (
                    <option key={org.id} value={org.id}>{org.nombre}</option>
                  ))}
                </select>
              </div>
              <div className="col-md-4">
                <input type="text" className="form-control" placeholder="Nombre" 
                  value={nombre} onChange={e => setNombre(e.target.value)} required />
              </div>
              <div className="col-md-4">
                <button type="submit" className="btn btn-primary">Crear</button>
              </div>
            </div>
          </form>
        </div>
      </div>

      <table className="table table-striped">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Organización</th>
          </tr>
        </thead>
        <tbody>
          {departamentos.map(dep => (
            <tr key={dep.id}>
              <td>{dep.id}</td>
              <td>{dep.nombre}</td>
              <td>{dep.organizacion_nombre || 'N/A'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Departamentos;