import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:3001/api';

function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [nombres, setNombres] = useState('');
  const [apellidos, setApellidos] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const cargarUsuarios = async () => {
    const token = localStorage.getItem('token');
    const res = await axios.get(`${API_URL}/usuarios`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setUsuarios(res.data.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    await axios.post(`${API_URL}/usuarios`, {
      rol_id: 2,
      nombres,
      apellidos,
      email,
      password
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setNombres('');
    setApellidos('');
    setEmail('');
    setPassword('');
    cargarUsuarios();
  };

  return (
    <div>
      <h2 className="mb-4">Usuarios</h2>
      
      <div className="card mb-4">
        <div className="card-body">
          <h5 className="card-title">Nuevo Usuario</h5>
          <form onSubmit={handleSubmit}>
            <div className="row">
              <div className="col-md-3">
                <input type="text" className="form-control" placeholder="Nombres" 
                  value={nombres} onChange={e => setNombres(e.target.value)} required />
              </div>
              <div className="col-md-3">
                <input type="text" className="form-control" placeholder="Apellidos" 
                  value={apellidos} onChange={e => setApellidos(e.target.value)} required />
              </div>
              <div className="col-md-3">
                <input type="email" className="form-control" placeholder="Email" 
                  value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
              <div className="col-md-2">
                <input type="password" className="form-control" placeholder="Contraseña" 
                  value={password} onChange={e => setPassword(e.target.value)} required />
              </div>
              <div className="col-md-1">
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
            <th>Nombres</th>
            <th>Email</th>
            <th>Rol</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          {usuarios.map(u => (
            <tr key={u.id}>
              <td>{u.id}</td>
              <td>{u.nombres} {u.apellidos}</td>
              <td>{u.email}</td>
              <td>{u.rol_nombre}</td>
              <td><span className="badge bg-success">{u.estado}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Usuarios;