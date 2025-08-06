import React, { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import '../Css/Eliminar-usuario.css'; //Importa estilos propios de la página
import '../../../CSS/styles.css'; //Importa estilos generales
import '../../../CSS/media.css'; //Importa estilos responsive generales
import { listUsers, deleteUser, validateSession } from "../../../../apiService"; //Importa métodos para consumir la api

function Eliminar_usuario() {
    const navigate = useNavigate();
    const [users, setUsers] = useState([]); //Instancia variable para la gestión de usuarios.
    const [searchTerm, setSearchTerm] = useState(''); //Instancia variable para la gestión de las búsquedas
    const [isLoading, setIsLoading] = useState(true); //Intancia variable para la gestión de la página de carga
    const [error, setError] = useState(''); //Instancia variable para la gestión de mensajes de error
    const [successMessage, setSuccessMessage] = useState(''); //Instancia variable para la gestión de mensajes de éxito
    const [selectedRole, setSelectedRole] = useState('comun'); //Instancia varibles para la gestión del rol de usuario
    const [selectedUser, setSelectedUser] = useState(null); //Instancia variable para la gestión de la selección de usuario
    const [editName, setEditName] = useState(''); //Instancia variable para la gestión del nombre de usuario
    const [editEmail, setEditEmail] = useState(''); //Instancia variable para la gestión del correo de usuario. 
    
    useEffect(() => {
        const fetchUsersData = async () => {
            try {
                /*Evalúa que haya un token en la sesión*/
                const token = localStorage.getItem('jwtToken');
                const session = await validateSession(token);
                /*Si no hay token en la sesión, redirige al usuario al login*/
                if(!token || !session.isSuccess){
                    navigate('/');
                    return;
                } 

                /*Llama a listUsers para cargar los usuarios registrados en el sistema */
                const data = await listUsers(token);
                /*En caso de uqe hayan usuarios registrados, actualiza la variable users con la lista de usuarios */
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

    /*Método para actualizar el valor de la variable searchTerm */
    const handleSearchChange = (event) => {
        setSearchTerm(event.target.value);
    };

    /*Método para cargar la información del usuario cuando se selecciona una fila */
    const handleRowClick = (user) => {
        setSelectedUser(user);
        setEditName(user.nameUser); 
        setEditEmail(user.emailUser);
        if (user.idUsersRolUser === 1) {
            setSelectedRole('administrador');
        } else {
            setSelectedRole('comun'); 
        }
        setError(''); 
        setSuccessMessage('');
    };

    /*Método que actualiza los usuarios de la tabla basado en la búsqueda */
    const filteredUsers = users.filter(user =>{
        const lowerCaseSearchTerm = searchTerm.toLowerCase();
        const nameMatches = user?.nameUser?.toLowerCase().includes(lowerCaseSearchTerm);
        const emailMatches = user?.emailUser?.toLowerCase().includes(lowerCaseSearchTerm);
        return nameMatches || emailMatches;
        }
    );

    //Método para actualizar la variable editName
    const handleEditNameChange = (e) => {
        setEditName(e.target.value);
    };

    //Método para actualizar la variable editEmail
    const handleEditEmailChange = (e) => {
        setEditEmail(e.target.value);
    };

    //Método para eliminar el usuario seleccionado
    const handledeleteUser = async (e) => {
        //Restablece campos
        e.preventDefault();
        setError(''); 
        setSuccessMessage(''); 

        //Evalúa si hay un usuario seleccionado
        if (selectedUser) {
            //En caso de que no haya un usuario seleccionado, notifica al usuario que debe de hacer una selección
            if (selectedUser.idUser === undefined || selectedUser.idUser === null) {
                 setError('Seleccione un usuario.');
                 return;
            }
            //En caso de que si haya un usuario seleccionado, solicita una segunda validación a la eliminación
            const confirmation = window.confirm(`¿Estás seguro de que quieres eliminar al usuario ${selectedUser.nameUser}?`);
            if (!confirmation) {
                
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

                //Llama a deleteUser para eliminar el usuario seleccionado
                const data = await deleteUser(
                    selectedUser.idUser,
                    token
                );
                /*Si la respuesta a la eliminación fue exitosa, notifica al usuario, actualiza la tabla y 
                restablece todos los campos*/
                if (data.isSuccess) {
                    setSuccessMessage('Usuario eliminado correctamente.');
                    setUsers(prevUsers => prevUsers.filter(user => user.idUser !== selectedUser.idUser));
                    setSelectedUser(null); 
                    setEditName(''); 
                    setEditEmail(''); 
                    setSelectedRole('comun');
                    setSearchTerm('');
                } else {
                    setError('Error desconocido al modificar el usuario.');
                }
            } catch (err) {
                console.error("Error al eliminar el usuario:", err);
                setError('No se pudo conectar con el servidor para modificar el usuario.');
            }
    } else {
            setError('Por favor, selecciona un usuario para modificar.');
        }
    };

    //Establece la pantalla de carga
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

    return (
        //Establece el contenedor principal
        <div className="MAIN-container">
            <form className="FT-formulario" onSubmit={handledeleteUser}> 
                {/*Establece el contenedor del titulo y subtitulo */}
                <div className="MAIN-Header">
                    {/*Establece el titulo y el subtitulo */}
                    <h1 id="MAIN-title">CEA</h1>
                    <h6 id="MAIN-subtitle">Eliminación de usuarios</h6>
                </div>
                {/*Establece el contenedor del formulario */}
                <div className="MAIN-main-container">
                    {/*Establece la primera línea del contenedor dónde se encuentra la caja de búsqueda */}
                    <div className="EU-first-line">
                        {/*Establece la caja de búsqueda */}
                        <div className="MAIN-search-container">
                            <input
                                type="text"
                                placeholder="Buscar por nombre o correo..."
                                //Asocia la variable searchTerm a la caja de búsqueda
                                value={searchTerm}
                                //Llama al método handleSearchChange para actualizar el valor de la variable searchTerm
                                onChange={handleSearchChange}
                                className="MAIN-search-input"
                            />
                        </div>
                    </div>
                    {/*Establece la segunda línea del contenedor donde está la tabla de usuarios */}
                    <div className="EU-second-line">
                        {/*Establece la tabla de usuarios. */}
                        <table className="MAIN-user-table" id="ID-table">
                            <thead>
                                <tr>
                                    {/*Establece las columnas de la tabla */}
                                    <th>Nombre</th>
                                    <th>Correo</th>
                                    <th>Tipo de Usuario</th>
                                </tr>
                            </thead>
                            <tbody>
                                {/*Actualiza la tabla de los usuarios según la búsqueda */}
                                {filteredUsers.length > 0 ? (
                                    filteredUsers.map(user => (
                                        <tr
                                            key={user.IdUser} 
                                            onClick={() => handleRowClick(user)}
                                            className={selectedUser && selectedUser.IdUser === user.IdUser ? 'selected-row' : ''}
                                        >
                                            <td>{user.nameUser}</td>
                                            <td>{user.emailUser}</td>
                                            <td>
                                            {user.idUsersRolUser === 1 ? 'Administrador' :
                                             user.idUsersRolUser === 2 ? 'Común' : 
                                             'Común'}
                                            </td>
                                            
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="3" style={{ textAlign: 'center' }}>No se encontraron usuarios.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    {/*Establece la tercera línea del contenedor dónde están las cajas de texto */}
                    <div className="EU-thrid-line">
                        {/*Establece la caja de texto para el nombre del usuario */}
                        <div className="MAIN-mat-input-1">
                            <label htmlFor="name">Nombre</label>
                            <input
                                id="name"
                                type="text"
                                placeholder="Pedro Gonzalez"
                                //Asocia la variable editName a la caja de texto
                                value={editName} 
                                //llama a handleEditNameChange para actualizar la variable editname
                                onChange={handleEditNameChange} 
                                required
                                disabled={true}
                            />
                        </div>
                        {/*Establece la caja de texto para el correo del usuario */}
                        <div className="MAIN-mat-input-1">
                            <label htmlFor="email">Correo</label>
                            <input
                                id="email"
                                type="email"
                                placeholder="ejemplo@dominio.com"
                                //Asocia la variable editEmail a la caja de texto
                                value={editEmail} 
                                //Llama a handleEditEmailChange para actualizar la variable editEmail
                                onChange={handleEditEmailChange} 
                                required
                                disabled={true}
                            />
                        </div>
                    </div>
                    {/*Establece la cuarta linea del contenedor donde están los radio button */}
                    <div className="EU-fourth-line">
                        {/*Establece el radio button para el rol administrador */}
                        <div className="MAIN-role-option">
                            <input
                                type="radio"
                                id="isAdmin"
                                name="userRole"
                                value="Administrador"
                                checked={selectedRole === 'administrador'}
                                onChange={() => setSelectedRole('administrador')}
                                disabled={true}
                            />
                            <label htmlFor="admin">Administrador</label>
                        </div>
                        {/*Establece el radio button para el rol común */}
                        <div className="MAIN-role-option">
                            <input
                                type="radio"
                                id="isCommon"
                                name="userRole"
                                value="Común"
                                checked={selectedRole === 'comun'}
                                onChange={() => setSelectedRole('comun')}
                                disabled={true}
                            />
                            <label htmlFor="common">Común</label>
                        </div>
                    </div>
                    {/*Establece la posición de los mensajes de error y éxito */}
                    {error && <p style={{ color: 'red', textAlign: 'center', marginTop: '10px' }}>{error}</p>}
                    {successMessage && <p style={{ color: 'green', textAlign: 'center', marginTop: '10px' }}>{successMessage}</p>}
                    {/*Establece la quinta linea del contenedor donde está el botón del formulario */}
                    <div className="EU-fifth-line">
                        {/*Establece el botón del formulario */}
                        <button type="submit" className="MAIN-button-name" >Eliminar usuario</button>
                    </div>
                </div>
            </form>
        </div>
    );
    
}

export default Eliminar_usuario;