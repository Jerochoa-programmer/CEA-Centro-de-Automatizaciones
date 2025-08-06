import React, { useState, useEffect } from "react";
import {useNavigate } from 'react-router-dom';
import '../Css/Buscar-permiso.css';
import '../../../CSS/styles.css'; 
import { listPermission, validateSession} from "../../../../apiService";

function Buscar_permiso(){
const navigate = useNavigate();
    // Estados para manejar los datos
    const [permissions, setPermissions] = useState([]); // Almacena la lista de permisos obtenida de la API
    const [searchTerm, setSearchTerm] = useState(''); // Almacena el término de búsqueda ingresado por el usuario
    const [isLoading, setIsLoading] = useState(true); // Indica si los datos están siendo cargados
    const [error, setError] = useState(null); // Almacena cualquier error que ocurra durante la carga de datos

    // useEffect se ejecuta una vez al montar el componente para cargar los permisos
useEffect(() => {
        const fetchPermissionData = async () => {
            try {
                // Si no hay token, redirige al usuario a la página de inicio de sesión
                const token = localStorage.getItem('jwtToken'); 
                const session = await validateSession(token);
                if (!token || !session.isSuccess) {
                    navigate('/');
                    return; //Sale de la función para evitar continuar sin token
                }
                // Llama a la API para obtener la lista de permisos
                const data = await listPermission(token);
                // Verifica si la llamada a la API fue exitosa
                if (data.isSuccess) {
                    setPermissions(data.permissions); // Actualiza el estado con los permisos obtenidos
                } else {
                    // Si la API devuelve un error, lo almacena en el estado 'error'
                    setError('La API devolvió un error desconocido al listar permisos.');
                }
            } catch (err) {
                // Captura cualquier error de red o de la promesa
                setError('No se pudo conectar con el servidor para listar permisos.');
            } finally {
                // Una vez finalizada la operación (éxito o error), se detiene el estado de carga
                setIsLoading(false);
            }
        };

        fetchPermissionData(); // Ejecuta la función de obtención de datos
    }, [navigate]);

    //Establece un manejador para el cambio de valor de SearchTerm
    const handleSearchChange = (event) => {
        setSearchTerm(event.target.value);
    };

    //Filtra los permisos basandose en el término de búsqueda
    const filteredPermission = permissions.filter ( permission =>{ 
        const lowerCaseSearchTerm = searchTerm.toLowerCase();// Convierte el término de búsqueda a minúsculas
        // Verifica si el código del permiso o el nombre del sistema incluyen el término de búsqueda
        const codeMatches = permission?.codePermission?.toLowerCase().includes(lowerCaseSearchTerm);
        const nameSystemMatches = permission?.nameSystem?.toLowerCase().includes(lowerCaseSearchTerm);
        return codeMatches || nameSystemMatches; // Devuelve true si coincide con el código O con el nombre del sistema
        }
    );

    //Establece la página para cuando esté cargando
    if (isLoading) {
        return (
            <div className="MAIN-container">
                <div className="FT-formulario">
                    <div className="MAIN-header">
                        <h1 id="MAIN-title">CEA</h1>
                        <h6 id="MAIN-subtitle">Cargando permisos...</h6>
                    </div>
                </div>
            </div>
        );
    }
    //Establece la página para cuando 
    return(
    //Establece el contenedor principal de la página
    <div className="MAIN-container">
        {/*Establece el formulario de búsqueda */}
        <form className="FT-formulario">
            {/*Establece el titulo (CEA) y subtitulo (Búsqueda de permisos) */}
            <div className="MAIN-Header">
                <h1 id="MAIN-title">CEA</h1>
                <h6 id="MAIN-subtitle">Búsqueda de permisos</h6>
            </div>
            {/*Establece el contenedor donde se encontrarán la caja de texto y la tabla */}
            <div className="FT-main-container">
                {/*Establece la primera línea que contendrá la caja de búsqueda */}
                <div className="BP-first-line">
                    {/*Establece la caja de búsqueda */} 
                    <div className="MAIN-search-container"> 
                                <input
                                    type="text"
                                    placeholder="Buscar por código o sistema..."
                                    //Establece la variable que controla el valor del input 
                                    value={searchTerm}
                                    //Establece el método que actualiza el valor de la variable searchTerm
                                    onChange={handleSearchChange} 
                                    className="MAIN-search-input" 
                                />
                    </div>
                </div>
                {/*Establece la segunda línea del contenedor donde se encontrará la tabla */}
                <div className="BP-second-line">
                        {/*Establece la tabla para mostrar los permisos */}
                        <table className="MAIN-user-table"> 
                            <thead>
                                <tr>
                                    {/*Establece las columnas de la tabla */}
                                    <th>Código</th>
                                    <th>Sistema</th>
                                </tr>
                            </thead>
                            <tbody>
                                {/* Establece que si hay permisos los muestra, de lo contrario el mensaje de alerta */}
                                {filteredPermission.length > 0 ? (
                                    filteredPermission.map(permission => (
                                        <tr key={permission.idPermission}> 
                                            <td>{permission.codePermission}</td>
                                            <td>{permission.nameSystem}</td> 
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        {/* Mensaje cuando no se encuentran permisos */}
                                        <td colSpan="3" style={{ textAlign: 'center' }}>No se encontraron permisos.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                </div>
            </div>
        </form>
    </div>
    );
}
export default Buscar_permiso;