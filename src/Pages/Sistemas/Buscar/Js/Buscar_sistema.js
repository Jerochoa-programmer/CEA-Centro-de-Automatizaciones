import React, { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import '../css/Buscar_sistema.css'; /*Importa únicamente los estilos especificos de la página */
import '../../../CSS/styles.css';//Importa los estilos generales. 
import '../../../CSS/media.css';
import { listSystems, validateSession} from "../../../../apiService"; //Importa métodos para consumir la api necesarios

function Buscar_sistema(){
    const navigate = useNavigate();
    const [systems, setSystems] = useState([]); //Instancia una variable para el manejo de los sistemas
    const [searchTerm, setSearchTerm] = useState(''); //Instancia variable para gestionar la búsqueda de sistemas en la tabla.
    const [isLoading, setIsLoading] = useState(true); //Instancia una variable para la gestión de la página de carga 
    const [error, setError] = useState(null); //Instancia una variable para el manejo de errores.

    useEffect(() => {
        const fetchUsersData = async () => {
            try {
                //Evalúa si existe un token en la sesión 
                const token = localStorage.getItem('jwtToken'); 
                const session = await validateSession(token);

                //En caso de que no exista un token en la sesión, redirige al usuario a la página de Login.
                if (!token || !session.isSuccess) {
                    navigate('/');
                }

                //Llama a listSystems para obtener los sistemas registrados en el sistema. 
                const data = await listSystems(token);
                //En caso de que si existan sistemas en la base de datos, modifica la variable systems con la lista de sistemas.
                if (data.isSuccess) {
                    setSystems(data.systems);
                } else {
                    setError(data.message || 'La API devolvió un error desconocido al listar sistemas.');
                }
            } catch (err) {
                console.error("Error al obtener la lista de sistemas:", err);
                setError(err.message || 'No se pudo conectar con el servidor para listar sistemas.');
            } finally {
                setIsLoading(false);
            }
        };

        fetchUsersData();
    }, [navigate]);

    
    const handleSearchChange = (event) => {
        setSearchTerm(event.target.value);
    };

    /*Actualiza la lista de sistemas en la tabla según la búsqueda en la caja de texto*/
    const filteredSystems = systems.filter ( system =>{
        const lowerCaseSearchTerm = searchTerm.toLowerCase();
        const nameMatches = system?.nameSystem?.toLowerCase().includes(lowerCaseSearchTerm);
        const linkMatches = system?.linkSystems?.toLowerCase().includes(lowerCaseSearchTerm);
        return nameMatches || linkMatches;
        }
    );


    /*Establece la p´´agina de carga para el momento en que se están cargando los sistemas. */
    if (isLoading) {
        return (
            <div className="MAIN-container">
                <div className="FT-formulario">
                    <div className="MAIN-Header">
                        <h1 id="MAIN-title">CEA</h1>
                        <h6 id="MAIN-subtitle">Cargando sistemas...</h6>
                    </div>
                </div>
            </div>
        );
    }
   

    return(
    //Establece el contenedor principal para la página de búsqueda de sistemas.
    <div className="MAIN-container">
            <form className="FT-formulario">
            {/*Establece el contenedor dónde se encuentra el título y subtitulo de la página */}
            <div className="MAIN-Header">
                {/*Establece titulo y subtitulo */}
                <h1 id="MAIN-title">CEA</h1>
                <h6 id="MAIN-subtitle">Búsqueda de sistemas</h6>
            </div>
            {/*Establece el contenedor donde está el formulario de búsqueda */}
            <div className="MAIN-main-container">
                {/*Establece la primera línea dónde se ubica la caja de búsqueda y la tabla*/}
                <div className="BS-first-line">
                    {/*Establece la caja de búsqueda */}
                    <div className="MAIN-search-container"> 
                                <input
                                    type="text"
                                    placeholder="Buscar por nombre o link..."
                                    /*Asocia la variable searchTerm a la caja de búsqueda. */
                                    value={searchTerm}
                                    /*Llama al método handleSerchChange cuando se genere un cámbio en la caja de texto
                                    para actualizar el valor de la variable.*/
                                    onChange={handleSearchChange}
                                    className="MAIN-search-input" 
                                />
                            </div>
                        </div>

                        {/*Establece la tabla donde serán visualizados los sistemas registrados. */}
                        <table className="MAIN-user-table" id="ID-table"> 
                            <thead>
                                <tr>
                                    {/*Establece las columnas de la tabla */}
                                    <th>Nombre</th>
                                    <th>Link</th>
                                </tr>
                            </thead>
                            <tbody>
                                {/*Actualiza la página según la búsqueda realizada */}
                                {filteredSystems.length > 0 ? (
                                    filteredSystems.map(system => (
                                        //Entrega cómo valor de la fila el id del sistema y visualiza el nombre y el link
                                        <tr key={system.idSystem}>
                                            <td>{system.nameSystem}</td>
                                            <td>{system.linkSystems}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5" style={{ textAlign: 'center' }}>No se encontraron sistemas.</td> {/* Ajustado colSpan */}
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </form>
            </div>
    );
}
export default Buscar_sistema;