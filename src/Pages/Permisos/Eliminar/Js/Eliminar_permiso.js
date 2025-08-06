import React, { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import '../Css/Eliminar-permiso.css';
import '../../../CSS/styles.css';
import { listPermission, listSystems, deletePermission, validateSession } from "../../../../apiService";

function Eliminar_permiso(){
    //Estados para manejar los datos
    const navigate = useNavigate();
    const [permissions, setPermissions] = useState([]);// Almacena la lista de permisos disponibles
    const [searchTerm, setSearchTerm] = useState('');// Término de búsqueda para filtrar permisos en la tabla
    const [isLoading, setIsLoading] = useState(true); // Indica si el componente está cargando datos iniciales
    const [error, setError] = useState(null); // Almacena mensajes de error para mostrar al usuario
    const [systems, setSystems] = useState([]); // Almacena la lista de sistemas disponibles para el dropdown
    const [selectedPermission, setSelectedPermission] = useState(null); // Almacena el permiso seleccionado de la tabla
    const [editPermissionCode, setEditPermissionCode] = useState(''); // Almacena el código del permiso para mostrar/editar (aunque aquí es solo para mostrar)
    const [editSelectedSystemId, setEditSelectedSystemId] = useState(''); // Almacena el ID del sistema asociado para mostrar/editar
    const [successMessage, setSuccessMessage] = useState(''); // Almacena mensajes de éxito para mostrar al usuario


    useEffect(() => {
            const fetchData = async () => {
                try {
                    //Obtiene el token de la sesión
                    const token = localStorage.getItem('jwtToken'); 
                    const session = await validateSession(token);
                    if (!token || !session.isSuccess) {
                        //En caso de que no haya un token en la sesión envía al usuario al login
                        navigate('/');
                        return;
                    }
    
                    //Obtiene la lista de los permisos
                    const permissionData = await listPermission(token);
                    if (permissionData.isSuccess) {
                        //Si la api devuelve la lista de los permisos, actualiza el estado de los permisos
                        setPermissions(permissionData.permissions);
                    } else {
                        setError('La API devolvió un error desconocido al listar permisos.');
                    }
                    //Obtiene la lista de los sistemas
                    const systemsResponse = await listSystems(token);
                    if (systemsResponse.isSuccess && systemsResponse.systems) {
                        //Si la api devuelve la lista de los sistemas, mapea los sistemas a un formato { value, label } para el componente <select>
                        const fetchedSystems = systemsResponse.systems.map(sys => ({
                            value: String(sys.idSystem), // Convierte el ID a String para el atributo 'value' del <option>
                            label: sys.nameSystem
                        }));
                        // Añade una opción predeterminada al inicio de la lista de sistemas
                        setSystems([{ value: '', label: 'Selecciona un sistema' }, ...fetchedSystems]);
                    } else {
                        // Si falla la obtención de sistemas, establece el mensaje de error
                        setError('');
                    }
                } catch (err) {
                    // Captura errores de red o errores inesperados durante la carga de datos
                    console.error("Error al obtener datos");
                    setError('No se pudo conectar con el servidor.');
                } finally {
                    setIsLoading(false);  // Finaliza el estado de carga, independientemente del resultado
                }
            };
            fetchData(); // Llama a la función para iniciar la carga de datos
        }, [navigate]); // La dependencia 'navigate' asegura que el efecto se ejecute si la función de navegación cambia

    // Maneja los cambios en el input de búsqueda
    const handleSearchChange = (event) => {
        setSearchTerm(event.target.value);// Actualiza el término de búsqueda
    };
    // Maneja los cambios en el input del código de permiso (para mostrar el valor del permiso seleccionado)
    const handleEditPermissionCodeChange = (event) => {
        setEditPermissionCode(event.target.value);
    };
    // Maneja los cambios en el select del sistema asociado (para mostrar el valor del permiso seleccionado)
    const handleEditSystemChange = (event) => {
        setEditSelectedSystemId(event.target.value);
    };
    
    // Maneja el clic en una fila de la tabla de permisos
    const handleRowClick = (permission) => {
        setError(null); // Limpia cualquier mensaje de error anterior
        setSuccessMessage('');// Limpia cualquier mensaje de éxito anterior
        setSelectedPermission(permission); // Establece el permiso seleccionado
        setEditPermissionCode(permission.codePermission); // Rellena el input de código con el valor del permiso seleccionado
        setEditSelectedSystemId(String(permission.idSystemPermission));  // Rellena el select de sistema con el ID del sistema asociado
    };

    const filteredPermission = permissions.filter ( permission =>{
        const lowerCaseSearchTerm = searchTerm.toLowerCase(); // Convierte el término de búsqueda a minúsculas
        // Comprueba si el código del permiso o el nombre del sistema incluyen el término de búsqueda
        const codeMatches = permission?.codePermission?.toLowerCase().includes(lowerCaseSearchTerm);
        const nameSystemMatches = permission?.nameSystem?.toLowerCase().includes(lowerCaseSearchTerm);
        return codeMatches || nameSystemMatches; // Devuelve true si hay coincidencia en alguno de los campos
        }
    );

    const handleSubmit =async (event) => {
            event.preventDefault(); // Evita el comportamiento predeterminado del formulario (recargar la página)
            setError(null); // Limpia mensajes de error
            setSuccessMessage(''); // Limpia mensajes de éxito
    
            // Obtiene el token JWT
            const token = localStorage.getItem('jwtToken');
            const session = await validateSession(token);
            if(!token || !session.isSuccess){
                // Muestra error si no hay token
                setError('Sesión caducada');
                // Redirige a la página de login
                navigate('/')
            }
    
            if (!selectedPermission) {
                // Muestra un error si no se ha seleccionado ningún permiso para eliminar
                setError('Por favor, selecciona un permiso de la tabla para modificar.'); 
                return;
            }
            // Llama a la función de la apiservice para eliminar el permiso
            const data = await deletePermission(
                selectedPermission.idPermission,// ID del permiso a eliminar
                token);
        if (data.isSuccess) {
            setSuccessMessage(`Permiso eliminado correctamente`);
           
            try {
                const permissionData = await listPermission(token);
                if (permissionData.isSuccess) {
                    setPermissions(permissionData.permissions); // Actualiza la lista de permisos en el estado
                } else {
                    setError('Error al recargar permisos después de la modificación.');
                }
            } catch (reloadErr) {
                console.error("Error al recargar permisos");
                setError('Permiso modificado, pero hubo un error al recargar la lista.');
            }
        } else {
            // Si la eliminación falla, muestra el mensaje de error de la API
            setError('No se pudo modificar el permiso'); 
        }
        // Limpia los estados de selección y edición después de la operación
            setSelectedPermission(null);
            setEditPermissionCode('');
            setEditSelectedSystemId('');
            setSearchTerm(''); // También limpia el término de búsqueda para mostrar la lista completa actualizada
        };
    
        //Establece la página de carga, se mostrará mientras cargan los permisos
        if (isLoading) {
            return (
                <div className="MAIN-container">
                    <div className="MAIN-formulario">
                        <div className="MAIN-Header">
                            <h1 id="MAIN-title">CEA</h1>
                            <h6 id="MAIN-subtitle">Cargando permisos...</h6>
                        </div>
                    </div>
                </div>
            );
        }
    
    
        return (
            <div className="MAIN-container">
                {/* Formulario que se envía con handleSubmit al hacer clic en el botón "Eliminar permiso" */}
                <form className="FT-formulario" onSubmit={handleSubmit}>
                    <div className="MAIN-Header">
                        <h1 id="MAIN-title">CEA</h1>
                        <h6 id="MAIN-subtitle">Eliminar de permiso</h6>
                    </div>
                    <div className="MAIN-main-container">
                        {/* Sección para el campo de búsqueda */}
                        <div className="EP-first-line">
                            <div className="MAIN-search-container">
                                <input
                                    type="text"
                                    placeholder="Buscar por código o sistema..."
                                    value={searchTerm}
                                    onChange={handleSearchChange}
                                    className="MAIN-search-input"
                                />
                            </div>
                        </div>
                        {/* Sección para la tabla de permisos */}
                        <div className="EP-second-line">
                            <table className="MAIN-user-table">
                                <thead>
                                    <tr>
                                        <th>Código</th>
                                        <th>Sistema</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {/* Mapea los permisos filtrados para mostrarlos en la tabla */}
                                    {filteredPermission.length > 0 ? (
                                        filteredPermission.map(permission => (
                                            <tr
                                                key={permission.idPermission} // Key única para cada fila
                                                onClick={() => handleRowClick(permission)} // Maneja el clic para seleccionar la fila
                                               // Aplica la clase 'selected-row' si esta fila está seleccionada
                                                className={selectedPermission && selectedPermission.idPermission === permission.idPermission ? 'selected-row' : ''}
                                            >
                                                <td>{permission.codePermission}</td>
                                                <td>{permission.nameSystem}</td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                             {/* Mensaje si no hay permisos que coincidan con la búsqueda */}
                                            <td colSpan="2" style={{ textAlign: 'center' }}>No se encontraron permisos.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                        {/* Campos para mostrar el permiso seleccionado (solo lectura para eliminar) */}
                        <div className="EP-third-line">
                            <div className="MAIN-mat-input-1">
                                <label htmlFor="permissionCodeEdit">Código del permiso</label>
                                <input
                                    id="permissionCodeEdit" 
                                    type="text"
                                    placeholder="SINT-01"
                                    //Establece la variable permissionCode al input
                                    value={editPermissionCode}
                                    //Relaciona el método handleEditPermissionCodeChange para actualizar el valor del a variable cada que ocurra un cambio
                                    onChange={handleEditPermissionCodeChange} 
                                    required
                                    disabled={true}
                                />
                            </div>
                        </div>
                        <div className="EP-fourth-line">
                            <div className="MAIN-mat-select-1">
                                <label htmlFor="systemSelect">Sistema asociado</label>
                                <select
                                    id="systemSelect"
                                    //Establece la variable editSelectSystemId a el select
                                    value={editSelectedSystemId} 
                                    //Relaciona el método handleEditSystemChange al select para actualizar el valor de la variable cada que haya un cambio
                                    onChange={handleEditSystemChange}
                                    required
                                    disabled={true}
                                >
                                    {/* Mapea las opciones de sistemas para el select */}
                                    {systems.map(option => (
                                        <option key={option.value} value={option.value} disabled={option.value === ''}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        {/* Establece la posición donde se mostrarán los mensajes de error y éxito*/}
                        {error && <p style={{ color: 'red', textAlign: 'center', marginTop: '10px' }}>{error}</p>}
                        {successMessage && <p style={{ color: 'green', textAlign: 'center', marginTop: '10px' }}>{successMessage}</p>}
                        
                        {/*Establece el botón para enviar el formularío. */}
                        <div className="EP-fifth-line">
                            <button type="submit" className="MAIN-button-name" >Eliminar permiso</button>
                        </div>
                    </div>
                </form>
            </div>
        );
}
export default Eliminar_permiso;