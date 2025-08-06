import React, { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import '../css/Eliminar_sistema.css'; //Importa estilos propios de la página
import '../../../CSS/styles.css';//Importa estilos generales.
import '../../../CSS/media.css'; //Importa estilos responsive.
import { listSystems, deleteSystem, validateSession } from "../../../../apiService";

function Eliminar_sistema() {
    const navigate = useNavigate();
    const [systems, setSystems] = useState([]); //Instancia una variable para le manejo de los sistemas.
    const [searchTerm, setSearchTerm] = useState(''); //Instancia una variable para el manejo de las búsquedas de los sistemas en la caja de búsqueda.
    const [isLoading, setIsLoading] = useState(true); //Instancia una variable para el manejo de la página de carga
    const [error, setError] = useState(''); //Instancia una variable para el manejo de errores
    const [successMessage, setSuccessMessage] = useState(''); //Instancia una variable para el manejo de mensajes de éxito.
    const [selectedSystem, setSelectedSystem] = useState(null); //Instancia una variable para el manejo del id del sistema a eliminar.
    const [editName, setEditName] = useState(''); //Instancia una variable para el menajo de la caja de texto del nombre del sistema
    const [editLink, setEditLink] = useState(''); //Instancia una variable para el manejo de la caja de texto del link del sistema. 
    
    useEffect(() => {
        const fetchSystemsData = async () => {
            try {
                //Evalúa si existe un token en la sesión
                const token = localStorage.getItem('jwtToken');
                const session = await validateSession(token);

                //Si no existe token en la sesíon, redirige al usuario al login
                if(!token || !session.isSuccess){
                    navigate('/');
                    return;
                } 

                //Llama a la función listSystems para obtener la lista de sistemas registrados.
                const data = await listSystems(token);
                //Evalúa si se entregaron sistemas registrados, de ser correcto, actualiza la variable systems.
                if (data.isSuccess) {
                    setSystems(data.systems);
                } else {
                    setError(data.message || 'La API devolvió un error desconocido al listar sistemas.');
                }
            } catch (err) {
                setError('No se pudo conectar con el servidor para listar sistemas.');
            } finally {
                setIsLoading(false);
            }
        };
        
        fetchSystemsData();
    }, [navigate]);

    //Método que actualiza el estado de  la variable de búsqueda
    const handleSearchChange = (event) => {
        setSearchTerm(event.target.value);
    };

    //Método que establece la funcionalidad de llenar las cajas de texto cuando se selecciona una fila.       
    const handleRowClick = (system) => {
        setSelectedSystem(system);
        setEditName(system.nameSystem); 
        setEditLink(system.linkSystems);
        setError(''); 
        setSuccessMessage('');
    };

    /*Método que establece la funcionalidad de actualizar los sistemas en la tabla según la búsqueda. */
    const filteredSystems = systems.filter(system =>{
        const lowerCaseSearchTerm = searchTerm.toLowerCase();
        const nameMatches = system?.nameSystem?.toLowerCase().includes(lowerCaseSearchTerm);
        const linkMatches = system?.linkSystems?.toLowerCase().includes(lowerCaseSearchTerm);
        return nameMatches || linkMatches;
        }
    );

    //Método que actualiza el estado de la variable editName
    const handleEditNameChange = (e) => {
        setEditName(e.target.value);
    };

    //Método que actualiza el estado de la variable editLink
    const handleEditLinkChange = (e) => {
        setEditLink(e.target.value);
    };

    //Método que establece la funcionalidad de eliminar un sistema.
    const handledeleteSystem = async (e) => {
        e.preventDefault();
        setError(''); 
        setSuccessMessage(''); 
    
        //Evalúa si una fila fue seleccionada (Si hay un sistema seleccionado para eliminar)
        if (selectedSystem) {
            if (selectedSystem.idSystem === undefined || selectedSystem.idSystem === null) {
                 setError('Seleccione un sistema.');
                 return;
            }
            //En caso de que si haya un sistema seleccionado, solicita una segunda validación al movimiento de eliminación.
            const confirmation = window.confirm(`¿Estás seguro de que quieres eliminar el sistema ${selectedSystem.nameSystem}?`);
            if (!confirmation) {
            return;
        }
            try {
                //Evalúa si existe un token en la sesión
                const token = localStorage.getItem('jwtToken');
                const session = await validateSession(token);

                //Si no existe token en la sesión, redirige al usuario al login
                if (!token || !session.isSuccess) {
                    navigate('/');
                    return;
                }
                //Llama a la función deleteSystem para eliminar el sistema seleccionado.
                const data = await deleteSystem(
                    selectedSystem.idSystem,
                    token
                );
                /*Si deleteSystem devuelve isSuccess = true, notifica al usuario de la eliminación exitosa
                actualiza la tabla y limpia los campos*/
                if (data.isSuccess) {
                    setSuccessMessage('Sistema eliminado correctamente.');
                    setSystems(prevSystems => prevSystems.filter(system => system.idSystem !== selectedSystem.idSystem));
                    setSelectedSystem(null); 
                    setEditName(''); 
                    setEditLink(''); 
                    setSearchTerm('');
                } else {
                    setError(data.message || 'Error desconocido al modificar el sistema.');
                }
            } catch (err) {
                console.error("Error al eliminar el sistema:", err);
                setError(err.message || 'No se pudo conectar con el servidor para modificar el sistema.');
            }
    } else {
            setError('Por favor, selecciona un sistema para modificar.');
        }
    };

    //Establece la página de carga
    if (isLoading) {
        return (
            <div className="MAIN-container">
                <div className="FT-formulario">
                    <div className="MAIN-Header">
                        <h1 id="MAIN-title">CEA</h1>
                        <h6 id="MAIN-subtitle">Cargando Sistemas...</h6>
                    </div>
                </div>
            </div>
        );
    }

    return (
        /*Establece el contenedor principal de la página */
        <div className="MAIN-container">
            <form className="FT-formulario" onSubmit={handledeleteSystem}> 
                {/*Establece el contenedor dónde está título y subtítulo */}
                <div className="MAIN-Header"> 
                    {/*Establece el título y subtitulo de la página */}
                    <h1 id="MAIN-title">CEA</h1>
                    <h6 id="MAIN-subtitle">Eliminación de sistemas</h6>
                </div>
                {/*Establece el contenedor del formulario */}
                <div className="MAIN-main-container">
                    {/*Establece la primera linea del contenedor que es donde está la caja de búsqueda */}
                    <div className="ES-first-line">
                        <div className="MAIN-search-container">
                            <input
                                type="text"
                                placeholder="Buscar por nombre o link..."
                                //Asocia la variable searchTerm a la caja de búsqueda
                                value={searchTerm}
                                //Asocia el método handleSearchChange a la caja de texto para actualizar la variable searchTerm
                                onChange={handleSearchChange}
                                className="MAIN-search-input"
                            />
                        </div>
                    </div>
                    {/*Establece la segunda línea del contenedor que es donde está la tabla */}
                    <div className="ES-second-line">
                        <table className="MAIN-user-table" id="ID-table">
                            <thead>
                                <tr>
                                    {/*Establece las columnas de la tabla */}
                                    <th>Nombre</th>
                                    <th>Link</th>
                                </tr>
                            </thead>
                            <tbody>
                                {/*Rellena la tabla según la filtración de búsqueda realizada */}
                                {filteredSystems.length > 0 ? (
                                    filteredSystems.map(system => (
                                        <tr
                                        //Establece como valor el id del sistema y visualiza el nombre y el link
                                            key={system.idSystem} 
                                            onClick={() => handleRowClick(system)}
                                            className={selectedSystem && selectedSystem.idSystem === system.idSystem ? 'selected-row' : ''}
                                        >
                                            <td>{system.nameSystem}</td>
                                            <td>{system.linkSystems}</td>
                                            
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="3" style={{ textAlign: 'center' }}>No se encontraron sistemas.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    {/*Establece la tercera linea del contendor que es donde está las cajas de texto de nombre y link */}
                    <div className="ES-thrid-line">
                        {/*Establece la caja de texto de nombre */}
                        <div className="MAIN-mat-input-1" id="ID-input">
                            <label htmlFor="name">Nombre</label>
                            <input
                                id="name"
                                type="text"
                                placeholder="ASAP"
                                value={editName} 
                                onChange={handleEditNameChange} 
                                required
                                disabled={true}
                            />
                        </div>
                        {/*Establece la caja de texto del link */}
                        <div className="MAIN-mat-input-1" id="ID-input">
                            <label htmlFor="link">Link</label>
                            <input
                                id="link"
                                type="link"
                                placeholder="https://link.com"
                                value={editLink} 
                                onChange={handleEditLinkChange} 
                                required
                                disabled={true}
                            />
                        </div>
                    </div>
                    {/*Establece la posición de los mensajes de error y éxito */}
                    {error && <p style={{ color: 'red', textAlign: 'center', marginTop: '10px' }}>{error}</p>}
                    {successMessage && <p style={{ color: 'green', textAlign: 'center', marginTop: '10px' }}>{successMessage}</p>}
                    {/*Establece la ultima linea del contendor que es donde está ubicado el botón de envío del formulario. */}
                    <div className="ES-fifth-line">
                        {/*Establece el botón del formulario. */}
                        <button type="submit" className="MAIN-button-name">Eliminar sistema</button>
                    </div>
                </div>
            </form>
        </div>
    );
    
}

export default Eliminar_sistema;