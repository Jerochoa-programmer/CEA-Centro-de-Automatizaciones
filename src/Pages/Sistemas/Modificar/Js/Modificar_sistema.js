import React, { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import '../css/Modificar_sistema.css'; //Importa estilos propios de la página
import '../../../CSS/styles.css'; //Importa estilos generales
import '../../../CSS/media.css'; //Importa estilos responsive
import { listSystems, modifySystem, validateSession } from "../../../../apiService"; //Importa métodos para consumir la api

function Modificar_sistema() {
    const navigate = useNavigate();
    const [systems, setSystems] = useState([]); //Instancia una variable para el manejo de los sistemas
    const [searchTerm, setSearchTerm] = useState(''); //Instancia una variable para las búsaquedas de sistemas
    const [isLoading, setIsLoading] = useState(true); //Instancia una variable para el manejo de la página de carga
    const [error, setError] = useState(''); //Instancia una variable para el manejo de errores
    const [successMessage, setSuccessMessage] = useState(''); //Instancia una variable para los mensajes de éxito
    const [selectedSystem, setSelectedSystem] = useState(null); //Instancia una variable para el manejo de los sistemas seleccionados.
    const [editName, setEditName] = useState(''); //Instancia una variable para el manejo del nombre de sistema seleccionado
    const [editLink, setEditLink] = useState(''); //Instancia una variable para el manejo del link del sistema seleccionado.

    useEffect(() => {
            
            const fetchSystemsData = async () => {
                try {
                    //Evalúa que exista un token en la sesión
                    const token = localStorage.getItem('jwtToken');
                    const session = await validateSession(token);

                    //En caso de que no haya token en la sesión, redirige al usuario al login
                    if(!token || !session.isSuccess){
                        navigate('/');
                        return;
                    } 
                    //Llama a listSystems para cargar los sistemas registrados.
                    const data = await listSystems(token);
                    //En caso de que si devuelva sistemas carga los sistemas a la variable Systems.
                    if (data.isSuccess) {
                        setSystems(data.systems);
                    } else {
                        setError('La API devolvió un error desconocido al listar sistemas.');
                    }
                } catch (err) {
                    console.error("Error al obtener la lista de sistemas:", err);
                    setError('No se pudo conectar con el servidor para listar sistemas.');
                } finally {
                    setIsLoading(false);
                }
                };
    
            fetchSystemsData();
        }, [navigate]);
    
    //Establece un método para actualizar el valor de la variable searchTerm
    const handleSearchChange = (event) => {
        setSearchTerm(event.target.value);
    };

    /*Establece un método para la funcionalidad de cargar la información a las cajas de texto cuando 
    selecciona una fila*/
    const handleRowClick = (system) => {
        setSelectedSystem(system);
        setEditName(system.nameSystem);
        setEditLink(system.linkSystems);
        setError(''); 
        setSuccessMessage('');
    };

    /*Establece un método para actualizar la tabla basado en la búsqueda de la caja de búsqueda */
    const filteredSystems = systems.filter(system =>{
        const lowerCaseSearchTerm = searchTerm.toLowerCase();
        const nameMatches = system?.nameSystem?.toLowerCase().includes(lowerCaseSearchTerm);
        const linkMatches = system?.linkSystems?.toLowerCase().includes(lowerCaseSearchTerm);
        return nameMatches || linkMatches;
        }
    );

    /*Establece método para actualizar la variable editName */
    const handleEditNameChange = (e) => {
        setEditName(e.target.value);
    };

    /*Establece método para actualizar la variable editLink */
    const handleEditLinkChange = (e) => {
        setEditLink(e.target.value);
    };

    /*Establece método para modificar los sistemas */
    const handleModifySystem = async (e) => {
        //Restablece los valores
        e.preventDefault();
        setError('');
        setSuccessMessage('');

        //Evalúa si existe un sistema seleccionado en la tabla
        if (selectedSystem) {
            //En caso de que no haya sistema seleccionado, solicita al usuario seleccionar un sistema
            if (selectedSystem.idSystem === undefined || selectedSystem.idSystem === null) {
                 setError('Seleccione un sistema.');
                 return;
            }
            try {
                //Evalúa si hay un token en la sesión
                const token = localStorage.getItem('jwtToken');
                const session = await validateSession(token);

                //En caso de que no haya un token en la sesión, redirige al usuario al login
                if (!token || !session.isSuccess) {
                    navigate('/');
                    return;
                }

                /*Llama al método modifySystem para modificar el sistema.
                Entrega id del sistema, nombre nuevo, link nuevo y token de la sesión*/
                const data = await modifySystem(
                    selectedSystem.idSystem,
                    editName,
                    editLink,
                    token
                );

                /*Si la modificación fue exitosa, notifica al usuario, actualiza la tabla de sistemas
                 y restablece los campos*/
                if (data.isSuccess) {
                    setSuccessMessage('Sistema modificado correctamente.');
                    setSystems(prevSystems => prevSystems.map(system =>
                        system.idSystem === selectedSystem.idSystem
                            ? { ...system, nameSystem: editName, linkSystems: editLink}
                            : system
                    ));
                    setSelectedSystem(null);
                    setEditName('');
                    setEditLink('');
                } else {
                    setError('Error desconocido al modificar el sistema.');
                }
            } catch (err) {
                setError('No se pudo conectar con el servidor para modificar el sistema.');
            }
        } else {
            setError('Por favor, selecciona un sistema para modificar.');
        }
    };
    //Establece la página de carga.
    if (isLoading) {
        return (
            <div className="MAIN-container">
                <div className="FT-formulario">
                    <div className="MAIN-Header">
                        <h1 id="MAIN-title">CEA</h1>
                        <h6 id="MAIN-subtitle">Cargando sistema...</h6>
                    </div>
                </div>
            </div>
        );
    }
    return (
        //Establece el contenedor principal
        <div className="MAIN-container">
            <form className="FT-formulario" onSubmit={handleModifySystem}> 
                {/*Establece el contenedor dónde está el titulo y subtitulo*/}
                <div className="MAIN-Header">
                    {/*Establece el título y subtitulo */}
                    <h1 id="MAIN-title">CEA</h1>
                    <h6 id="MAIN-subtitle">Modificación de sistemas</h6>
                </div>
                {/* Establece el contenedor donde está el formulario. */}
                <div className="MAIN-main-container" id="ID-main-container">
                    {/*Establece la primera linea dónde está la caja de búsqueda */}
                    <div className="MS-first-line">
                        {/*Establece la caja de búsqueda */}
                        <div className="MAIN-search-container">
                            <input
                                type="text"
                                placeholder="Buscar por nombre o link..."
                                //Asocia la variablae searchTerm a la caja de búsqueda
                                value={searchTerm}
                                //Asocia el método handleSearchChange para actualizar el valor de la variable searchTerm
                                onChange={handleSearchChange}
                                className="MAIN-search-input"
                            />
                        </div>
                    </div>
                    {/*Establece la segunda linea del contenedor donde está la tabla. */}
                    <div className="MS-second-line">
                        {/*Establece la tabla */}
                        <table className="MAIN-user-table" id="ID-table">
                            <thead>
                                <tr>
                                    <th>Nombre</th>
                                    <th>Link</th>
                                </tr>
                            </thead>
                            <tbody>
                                {/*Carga los sistemas en la tabla basado en la búsqueda */}
                                {filteredSystems.length > 0 ? (
                                    filteredSystems.map(system => (
                                        <tr
                                            //Establece como valor el id del sistema y visualiza el nombre y link del sistema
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
                    {/*Establece la tercera linea del contendor dónde están las cajas de texto de nombre y link del sistema */}
                    <div className="MS-thrid-line">
                        {/*Establece la caja de texto para el nombre del usuario */}
                        <div className="MAIN-mat-input-1" id="ID-input">
                            <label htmlFor="name">Nombre</label>
                            <input
                                id="name"
                                type="text"
                                placeholder="Pedro Gonzalez"
                                //Asocia la variable editName a la caja de texto de nombre
                                value={editName} 
                                //Llama al método handleEditNameChange para actualizar el valor de la variable editName
                                onChange={handleEditNameChange} 
                                required
                            />
                        </div>
                        {/*Establece la caja de texto para el link del sistema */}
                        <div className="MAIN-mat-input-1" id="ID-input">
                            <label htmlFor="link">Link</label>
                            <input
                                id="link"
                                type="text"
                                placeholder="https://Link.com"
                                //Asocia la variable editLink a la caja de texto de link
                                value={editLink} 
                                //Llama al método handleEditLinkChange para actualizar la variable editLink
                                onChange={handleEditLinkChange} 
                                required
                            />
                        </div>
                    </div>
                    {/*Establece la posición de los mensajes de error y éxito */}
                    {error && <p style={{ color: 'red', textAlign: 'center', marginTop: '10px' }}>{error}</p>}
                    {successMessage && <p style={{ color: 'green', textAlign: 'center', marginTop: '10px' }}>{successMessage}</p>}
                    {/*Establece la última línea del contenedor donde está el botón del formulario */}
                    <div className="MS-fifth-line">
                        {/*Establece el botón del formulario */}
                        <button type="submit" className="MAIN-button-name" >Modificar sistema</button>
                    </div>
                </div>
            </form>
        </div>
    );
}

export default Modificar_sistema;