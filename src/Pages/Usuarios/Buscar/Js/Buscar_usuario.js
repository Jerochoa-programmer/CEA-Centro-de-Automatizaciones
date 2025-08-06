import React, { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import '../Css/Buscar-usuario.css'; //Importa los estilos propios de la página
import '../../../CSS/styles.css'; //Importa los estilos generales
import '../../../CSS/media.css'; //Importa los estilos responsive generales
import { listUsers, validateSession} from "../../../../apiService"; //Importa métodos para consumir la api

function Buscar_usuario(){
    const navigate = useNavigate();
    const [users, setUsers] = useState([]); //Instancia una variable para el manejo de usuarios
    const [searchTerm, setSearchTerm] = useState(''); //Instancia una variable para la gestión de las búsquedas.
    const [isLoading, setIsLoading] = useState(true); //Instancia una variable para la gestión de la página de carga.
    const [error, setError] = useState(null); //Instancia una variable para la gestión de errores

    useEffect(() => {
        const fetchUsersData = async () => {
            try {
                //Evalúa que exista un token en la sesión. 
                const token = localStorage.getItem('jwtToken'); 
                const session = await validateSession(token);

                //En caso de que no exista un token en la sesión, redirige al usuario al login
                if (!token || !session.isSuccess) {
                    navigate('/');
                }
                //Llama a listusers para cargar los usuarios registrados en la base de datos.
                const data = await listUsers(token);
                //Si la api devuelve usuarios, el sistema actualiza la variable users con la lista de usuarios
                if (data.isSuccess) {
                    setUsers(data.users);
                } else {
                    setError('La API devolvió un error desconocido al listar usuarios.');
                }
            } catch (err) {
                console.error("Error al obtener la lista de usuarios:", err);
                setError('No se pudo conectar con el servidor para listar usuarios.');
            } finally {
                setIsLoading(false);
            }
        };

        fetchUsersData();
    }, [navigate]);

    //Método para actualizar el valor de la variable SearchTerm
    const handleSearchChange = (event) => {
        setSearchTerm(event.target.value);
    };

    //Método para actualizar la tabla según la búsqueda. 
    const filteredUsers = users.filter ( user =>{
        const lowerCaseSearchTerm = searchTerm.toLowerCase();
        const nameMatches = user?.nameUser?.toLowerCase().includes(lowerCaseSearchTerm);
        const emailMatches = user?.emailUser?.toLowerCase().includes(lowerCaseSearchTerm);
        return nameMatches || emailMatches;
        }
    );


    //Establece la página de carga. 
    if (isLoading) {
        return (
            <div className="MAIN-container">
                <div className="FT-formulario">
                    <div className="MAIN-Header">
                        <h1 id="MAIN-title">CEA</h1>
                        <h6 id="MAIN-subtitle">Cargando usuarios...</h6>
                    </div>
                </div>
            </div>
        );
    }
   

    return(
    //Establece el contenedor principal de la página
    <div className="MAIN-container">
            <form className="FT-formulario">
            {/*Establece el contenedor donde están el titulo y subtitulo */}
            <div className="MAIN-Header">
                {/*Establece titulo y subtitulo */}
                <h1 id="MAIN-title">CEA</h1>
                <h6 id="MAIN-subtitle">Búsqueda de usuarios</h6>
            </div>
            {/*Establece el contendor del formulario */}
            <div className="MAIN-main-container">
                {/*Establece la primera linea donde está la caja de búsqueda */}
                <div className="BU-first-line">
                    {/*Establece la caja de búsqueda y la tabla.  */}
                    <div className="MAIN-search-container"> 
                                <input
                                    type="text"
                                    placeholder="Buscar por nombre o correo..."
                                    //Asocia la variable searchTerm a la caja de búsqueda
                                    value={searchTerm}
                                    //Llama el método handleSearchChange para actualizar la variable searchTerm
                                    onChange={handleSearchChange}
                                    className="MAIN-search-input" 
                                />
                            </div>
                        </div>
                        {/*Establece la tabla. */}
                        <table className="MAIN-user-table" id="ID-table"> 
                            <thead>
                                <tr>
                                    {/*Establece las columnas de la tabla */}
                                    <th>Nombre</th>
                                    <th>Correo</th>
                                    <th>Tipo de Usuario</th> 
                                    <th>Estado</th> 
                                    <th>Último login</th> 
                                </tr>
                            </thead>
                            <tbody>
                                {/*Actualiza la tabla basado en la búsqueda */}
                                {filteredUsers.length > 0 ? (
                                    filteredUsers.map(user => (
                                        <tr key={user.IdUser}>
                                            <td>{user.nameUser}</td>
                                            <td>{user.emailUser}</td>
                                            <td>
                                            {user.idUsersRolUser === 1 ? 'Administrador' :
                                             user.idUsersRolUser === 2 ? 'Común' : 
                                             'Común'}
                                            </td>
                                            <td>
                                                {
                                                    user.isActive === true ? 'Activo' :
                                                    user.isActive === false ? 'Inactivo' :
                                                    'Inactivo'
                                                }
                                            </td>
                                            <td>{user.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'N/A'}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5" style={{ textAlign: 'center' }}>No se encontraron usuarios.</td> {/* Ajustado colSpan */}
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </form>
            </div>
    );
}
export default Buscar_usuario;