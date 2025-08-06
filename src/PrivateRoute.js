import React, { useState, useEffect } from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const API_BASE_URL = 'Dirección de la api';

const PrivateRoute = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(null); 

  useEffect(() => {
    const validateToken = async () => {
      const token = localStorage.getItem('jwtToken'); 

      if (!token) {
        setIsAuthenticated(false); 
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/api/Validation/Validate`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
          },
        });

        if (response.ok) {
          const data = await response.json();
          if (data.isSuccess) {
            setIsAuthenticated(true); 
          } else {
            setIsAuthenticated(false); 
            localStorage.removeItem('jwtToken'); 
          }
        } else {
          console.error('Error al validar el token en el servidor:', response.status);
          setIsAuthenticated(false);
          localStorage.removeItem('jwtToken'); 
        }
      } catch (error) {
        console.error('Error de red o de la API al validar el token:', error);
        setIsAuthenticated(false); 
        localStorage.removeItem('jwtToken'); 
      }
    };

    validateToken();
  }, []); 

  if (isAuthenticated === null) {
    return <div>Cargando...</div>; 
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/" />;
};

export default PrivateRoute;