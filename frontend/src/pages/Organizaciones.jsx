import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:3001/api';

function Organizaciones() {
  const [organizaciones, setOrganizaciones] = useState([]);
  const [nombre, setNombre] = useState('');
  const [ruc, setRuc] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    axios.get(`${API_URL}/organizaciones`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => setOrganizaciones(res.data.data))
    .catch(err => console.error(err));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    await axios.post(`${API_URL}/organizaciones`, { nombre, ruc }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setNombre('');
    setRuc('');
    // Recargar lista
    const res = await axios.get(`${API_URL}/organizaciones`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setOrganizaciones(res.data.data);
  };

  return (
    <div>
      <h2 className="mb-4">Organizaciones</h2>
      
      <div className="card mb-4">
        <div className="card-body">
          <h5 className="card-title">Nueva Organización</h5>
          <form onSubmit={handleSubmit}>
            <div className="row">
              <div className="col-md-4">
                <input type="text" className="form-control" placeholder="Nombre" 
                  value={nombre} onChange={e => setNombre(e.target.value)} required />
              </div>
              <div className="col-md-4">
                <input type="text" className="form-control" placeholder="RUC" 
                  value={ruc} onChange={e => setRuc(e.target.value)} />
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
            <th>RUC</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          {organizaciones.map(org => (
            <tr key={org.id}>
              <td>{org.id}</td>
              <td>{org.nombre}</td>
              <td>{org.ruc}</td>
              <td><span className="badge bg-success">{org.estado}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Organizaciones;