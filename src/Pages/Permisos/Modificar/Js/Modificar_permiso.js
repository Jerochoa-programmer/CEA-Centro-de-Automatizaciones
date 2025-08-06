import React, { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import '../Css/Modificar-permiso.css';
import '../../../CSS/styles.css'; 
import { listPermission, listSystems, updatePermission, validateSession } from "../../../../apiService";

function Modificar_permiso() {
    const navigate = useNavigate();
    const [permissions, setPermissions] = useState([]); // Almacena la lista completa de permisos
    const [searchTerm, setSearchTerm] = useState(''); // Término de búsqueda para filtrar la tabla de permisos
    const [isLoading, setIsLoading] = useState(true); // Indica si los datos iniciales están siendo cargados
    const [error, setError] = useState(null); // Almacena mensajes de error para mostrar al usuario
    const [systems, setSystems] = useState([]); // Almacena la lista de sistemas para el menú desplegable
    const [selectedPermission, setSelectedPermission] = useState(null); // Almacena el objeto del permiso seleccionado de la tabla
    const [editPermissionCode, setEditPermissionCode] = useState(''); // Almacena el código del permiso para el campo de edición
    const [editSelectedSystemId, setEditSelectedSystemId] = useState(''); // Almacena el ID del sistema seleccionado para el menú desplegable de edición
    const [successMessage, setSuccessMessage] = useState(''); // Almacena mensajes de éxito después de una operación


    useEffect(() => {
        const fetchData = async () => {
            try {
                // Obtener el token JWT del almacenamiento local para la autenticación
                const token = localStorage.getItem('jwtToken'); 
                const session = await validateSession(token);
                if (!token || !session.isSuccess) {
                    // Si no hay token, redirigir al usuario a la página de inicio de sesión
                    navigate('/');
                    return; // Detener la ejecución si el token no está presente
                }

                const permissionData = await listPermission(token);
                if (permissionData.isSuccess) {
                    setPermissions(permissionData.permissions); // Actualizar el estado con los permisos obtenidos
                } else {
                    // Si la API devuelve un error al listar permisos, establecer el mensaje de error
                    setError('La API devolvió un error desconocido al listar permisos.');
                }

                const systemsResponse = await listSystems(token);
                if (systemsResponse.isSuccess && systemsResponse.systems) {
                    // Mapear los datos de los sistemas a un formato adecuado para el elemento <select>
                    const fetchedSystems = systemsResponse.systems.map(sys => ({
                        value: String(sys.idSystem), // Convertir el ID a String porque el 'value' de <option> es String
                        label: sys.nameSystem
                    }));
                    // Añadir una opción predeterminada al inicio del array de sistemas
                    setSystems([{ value: '', label: 'Selecciona un sistema' }, ...fetchedSystems]);
                } else {
                    // Si la API devuelve un error al listar sistemas, establecer el mensaje de error
                    setError('');
                }
            } catch (err) {
                // Capturar errores de red o cualquier otra excepción durante la obtención de datos
                console.error("Error al obtener datos:", err);
                setError('No se pudo conectar con el servidor.');
            } finally {
                setIsLoading(false); // Indicar que la carga ha finalizado (ya sea con éxito o error)
            }
        };
        fetchData(); // Llamar a la función para iniciar la carga de datos
    }, [navigate]);

    // Maneja los cambios en el input de búsqueda
    const handleSearchChange = (event) => {
        setSearchTerm(event.target.value); // Actualiza el término de búsqueda en el estado
    };

    // Maneja los cambios en el input del código del permiso a editar
    const handleEditPermissionCodeChange = (event) => {
        setEditPermissionCode(event.target.value); // Actualiza el código del permiso en el estado
    };

    // Maneja los cambios en el select del sistema asociado a editar
    const handleEditSystemChange = (event) => {
        setEditSelectedSystemId(event.target.value); // Actualiza el ID del sistema seleccionado en el estado
    };

    // Maneja el clic en una fila de la tabla de permisos
    const handleRowClick = (permission) => {
        setError(null); // Limpiar cualquier mensaje de error anterior
        setSuccessMessage(''); // Limpiar cualquier mensaje de éxito anterior
        setSelectedPermission(permission); // Establecer el permiso seleccionado en el estado
        setEditPermissionCode(permission.codePermission); // Rellenar el input de código con el valor del permiso seleccionado
        setEditSelectedSystemId(String(permission.idSystemPermission)); // Rellenar el select de sistema con el ID del sistema del permiso seleccionado
    };

    // --- Lógica de filtrado de permisos para la tabla ---
    const filteredPermission = permissions.filter(permission => {
        const lowerCaseSearchTerm = searchTerm.toLowerCase(); // Convertir el término de búsqueda a minúsculas para una búsqueda insensible a mayúsculas
        // Comprobar si el código del permiso o el nombre del sistema incluyen el término de búsqueda
        const codeMatches = permission?.codePermission?.toLowerCase().includes(lowerCaseSearchTerm);
        const nameSystemMatches = permission?.nameSystem?.toLowerCase().includes(lowerCaseSearchTerm);
        return codeMatches || nameSystemMatches; // Retornar true si coincide en el código O en el nombre del sistema
    });

    const handleSubmit =async (event) => {
        event.preventDefault(); // Evitar el comportamiento predeterminado del formulario (recargar la página)
        setError(null); // Limpiar mensajes de error
        setSuccessMessage(''); // Limpiar mensajes de éxito

        //Obtiene el token de la sesión 
        const token = localStorage.getItem('jwtToken');
        const session = await validateSession(token);

        //Si no encuentra el token envía al usuario a el login
        if(!token || !session.isSuccess){
            setError('Sesión caducada');
            navigate('/')
            return;
        }

        //En caso de que no haya un permiso seleccionado retorna error.
        if (!selectedPermission) {
            setError('Por favor, selecciona un permiso de la tabla para modificar.'); 
            return;
        }
        //En caso de que los campos de modificación estén vacíos retorna error
        if (!editPermissionCode || !editSelectedSystemId) {
            setError('Por favor, completa todos los campos de modificación.'); 
            return;
        }

        //Llama a updatePermission de apiservice para modificar el permiso seleccionado
        const data = await updatePermission(
            //Entrega el id del permiso a modificar
            selectedPermission.idPermission,
            //El código del permiso a modificar
            editPermissionCode,
            //El sistema al que está asociado el permiso 
            Number(editSelectedSystemId),
            //El token de sesión
            token);
            //Si updatePermission retorna true entra al if
    if (data.isSuccess) {
        setSuccessMessage(`Permiso correctamente modificado"`);
        // **Recargar todos los permisos después de una actualización exitosa**
        try {
            //Llama a listar permisos para actualizar la tabla
            const permissionData = await listPermission(token);
            if (permissionData.isSuccess) {
                setPermissions(permissionData.permissions);
            } else {
                setError('Error al recargar permisos después de la modificación.');
            }
        } catch (reloadErr) {
            console.error("Error al recargar permisos");
            setError('Permiso modificado, pero hubo un error al recargar la lista.');
        }
    } else {
        setError('No se pudo modificar el permiso'); 
    }

        setSelectedPermission(null);
        setEditPermissionCode('');
        setEditSelectedSystemId('');
        setSearchTerm(''); 
    };

    //Establece la página de carga
    if (isLoading) {
        return (
            <div className="MAIN-container">
                <div className="FT-formulario">
                    <div className="MAIN-Header">
                        <h1 id="MAIN-title">CEA</h1>
                        <h6 id="MAIN-subtitle">Cargando permisos...</h6>
                    </div>
                </div>
            </div>
        );
    }


    return (
        //Establece el contenedor principal
        <div className="MAIN-container">
            {/*Establece el método que será llamado al enviar el formulario */}
            <form className="FT-formulario" onSubmit={handleSubmit}>
                {/*Establece el contenedor para el titulo y el subtitulo del formulario */}
                <div className="MAIN-Header">
                    {/*Establece el título y el subtitulo del formulario*/}
                    <h1 id="MAIN-title">CEA</h1>
                    <h6 id="MAIN-subtitle">Modificación de permiso</h6>
                </div>
                {/*Establece el contenedor donde se alojarán los objetos del formulario */}
                <div className="MAIN-main-container">
                    {/*Establece la linea donde se alojará la caja de búsqueda */}
                    <div className="MP-first-line">
                        {/*Establece la caja de búsqueda */}
                        <div className="MAIN-search-container">
                            <input
                                type="text"
                                placeholder="Buscar por código o sistema..."
                                //Establece la asociación del input con la variable searchTerm
                                value={searchTerm}
                                //Establece la asociación del input con el método handleSearchChange cuando se genere un cambio
                                onChange={handleSearchChange}
                                className="MAIN-search-input"
                            />
                        </div>
                    </div>
                    {/*Establece la línea donde está alojada la tabla de permisos */}
                    <div className="MP-second-line">
                        {/*Establece la tabla de permisos */}
                        <table className="MAIN-user-table">
                            <thead>
                                <tr>
                                    <th>Código</th>
                                    <th>Sistema</th>
                                </tr>
                            </thead>
                            <tbody>
                                {/*Si hay permisos cargados los muestra en la tabla, de lo contrarío muestra un mensaje de que no se encontraron permisos */}
                                {filteredPermission.length > 0 ? (
                                    //Filtra los permisos en la tabla
                                    filteredPermission.map(permission => (
                                        <tr
                                        //Establece que el key del input será el id del permiso
                                            key={permission.idPermission}
                                            //Relaciona la función que actualizará el estado del permiso
                                            onClick={() => handleRowClick(permission)}
                                           
                                            className={selectedPermission && selectedPermission.idPermission === permission.idPermission ? 'selected-row' : ''}
                                        >
                                            <td>{permission.codePermission}</td>
                                            <td>{permission.nameSystem}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="2" style={{ textAlign: 'center' }}>No se encontraron permisos.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    {/*Establece la línea donde se aloja la segunda caja de texto */}
                    <div className="MP-third-line">
                        {/*Establece la caja de texto para el código del permiso */}
                        <div className="MAIN-mat-input-1">
                            <label htmlFor="permissionCodeEdit">Código del permiso</label>
                            <input
                                id="permissionCodeEdit" 
                                type="text"
                                placeholder="SINT-01"
                                value={editPermissionCode}
                                onChange={handleEditPermissionCodeChange} 
                                required
                            />
                        </div>
                    </div>
                    {/*Establece la linea donde está alojado el dropdown*/}
                    <div className="MP-fourth-line">
                        {/*Establece el dropdown */}
                        <div className="MAIN-mat-select-1">
                            <label htmlFor="systemSelect">Sistema asociado</label>
                            <select
                                id="systemSelect"
                                value={editSelectedSystemId} 
                                onChange={handleEditSystemChange}
                                required
                            >
                                {systems.map(option => (
                                    <option key={option.value} value={option.value} disabled={option.value === ''}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                    {/*Establece la posición donde se monstrarán mensajes de error y éxito */}
                    {error && <p style={{ color: 'red', textAlign: 'center', marginTop: '10px' }}>{error}</p>}
                    {successMessage && <p style={{ color: 'green', textAlign: 'center', marginTop: '10px' }}>{successMessage}</p>}
                    
                    {/*Establece la linea donde está alojado el botón del formulario */}
                    <div className="MP-fifth-line">
                        {/*Establece el botón del formulario */}
                        <button type="submit" className="MAIN-button-name">Modificar permiso</button>
                    </div>
                </div>
            </form>
        </div>
    );
}

export default Modificar_permiso;