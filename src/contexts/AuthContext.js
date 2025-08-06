import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { listPermissionsAccess } from '../apiService';
import { useNavigate } from 'react-router-dom'; 

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [userSystems, setUserSystems] = useState([]);
    const navigate = useNavigate(); 

    const fetchUserSystems = useCallback(async () => {
        const token = localStorage.getItem('jwtToken');
        const userId = localStorage.getItem('userId');

        if (!token || !userId || userId === 'undefined' || userId === 'null') {
            console.warn("AuthContext: Token o ID de usuario no encontrados o inválidos.");
            setIsAuthenticated(false);
            setUserSystems([]);
            return;
        }

        try {
            const data = await listPermissionsAccess(token, userId);

            if (data.isSuccess && data.system && Array.isArray(data.system)) {
                const uniqueSystems = Array.from(new Set(data.system.map(s => s.idSystem)))
                                            .map(id => data.system.find(s => s.idSystem === id))
                                            .filter(Boolean); 

                setUserSystems(uniqueSystems);
                setIsAuthenticated(true); 
                console.log("AuthContext: Sistemas de usuario cargados:", uniqueSystems);
            } else {
                console.error("AuthContext: No se pudieron cargar los sistemas o respuesta inválida:", data.message);
                setUserSystems([]);
                setIsAuthenticated(false);
            }
        } catch (error) {
            console.error("AuthContext: Error al obtener sistemas del usuario:", error);
            setUserSystems([]);
            setIsAuthenticated(false);
        }
    }, [navigate]); 

    useEffect(() => {
        fetchUserSystems();
    }, [fetchUserSystems]); 

    const reloadUserSystems = () => {
        fetchUserSystems();
    };

    const contextValue = {
        isAuthenticated,
        setIsAuthenticated, 
        userSystems,      
        reloadUserSystems,  
    };

    return (
        <AuthContext.Provider value={contextValue}>
            {children} 
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};