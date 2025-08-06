import React, { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import '../Css/Modificar-usuario.css'; //Importa estilos propios de la página
import '../../../CSS/styles.css'; //Importa estilos generales
import '../../../CSS/media.css'; //Importa estilos responsive generales
//Importa los métodos utilizados para consumir la api
import { listUsers, modifyUser,SendDynamicPass ,SendEmailValidation, updateEmailState, validateSession } from "../../../../apiService";

function Modificar_usuario() {
    const navigate = useNavigate();
    const [users, setUsers] = useState([]); //Instancia una variable para el manejo de los usuarios 
    const [searchTerm, setSearchTerm] = useState(''); //Instancia una variable para el manejo de la variable de búsqueda
    const [isLoading, setIsLoading] = useState(true); //Instancia una variable para la gestión de la pantalla de carga. 
    const [error, setError] = useState(''); //Instancia una variable para la gestión de errores
    const [successMessage, setSuccessMessage] = useState(''); //Instancia una variable para la gestión de mensajes de éxito
    const [selectedRole, setSelectedRole] = useState('comun'); //Instancia una variable para la gestión del rol seleccionado
    const [selectedUser, setSelectedUser] = useState(null); //Instancia una variable para la gestión de los usuarios seleccionados
    const [editName, setEditName] = useState(''); //Instancia una variable para la gestión del nombre de usuario
    const [editEmail, setEditEmail] = useState(''); //Instancia una variable para la gestión del correo de usuario

    useEffect(() => {
            const fetchUsersData = async () => {
                try {
                    //Evalúa si existe un token en la sesión
                    const token = localStorage.getItem('jwtToken');
                    const session = await validateSession(token);
                    //En caso de que no haya token en la sesión, redirige al usuario a login
                    if(!token || !session.isSuccess){
                        navigate('/');
                        return;
                    } 
                    //Llama a listUsers para obtener los usuarios registrados en la base de datos
                    const data = await listUsers(token);
                    //En caso de que la api devuelva la lista de usuarios, actualiza la variable de usuarios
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

    //Método para actualizar el valor del a variabvle searchTerm
    const handleSearchChange = (event) => {
        setSearchTerm(event.target.value);
    };

    //Método para llenar las cajas de texto y radio buttons cuando se seleccione un usuario
    const handleRowClick = (user) => {
        setSelectedUser(user);
        setEditName(user.nameUser); 
        setEditEmail(user.emailUser);
        //Guarda en la memoria local el email inicial
        localStorage.setItem('emailUser', user.emailUser);
        if (user.idUsersRolUser === 1) {
            setSelectedRole('administrador');
        } else {
            setSelectedRole('comun'); 
        }
        setError(''); 
        setSuccessMessage('');
    };

    //Método que actualiza la tabla de usuarios basado en la búsqueda
    const filteredUsers = users.filter(user =>{
        const lowerCaseSearchTerm = searchTerm.toLowerCase();
        const nameMatches = user?.nameUser?.toLowerCase().includes(lowerCaseSearchTerm);
        const emailMatches = user?.emailUser?.toLowerCase().includes(lowerCaseSearchTerm);
        return nameMatches || emailMatches;
        }
    );

    //Método que actualiza el valor de la variable editName
    const handleEditNameChange = (e) => {
        setEditName(e.target.value);
    };

    //Método que actualiza el valor de la variable editEmail
    const handleEditEmailChange = (e) => {
        setEditEmail(e.target.value);
    };


    //Método que envía la clave dinámica
    const handleSendDynamicCode = async (e) => {
        //Restablece valores
        e.preventDefault();
        setError('');
        setSuccessMessage('');

        //Evalúa si hay un token en la sesión
        const token = localStorage.getItem('jwtToken');
        const session = await validateSession(token);

        //Si no hay token en la sesión, redirige al usuario al login
        if(!token || !session.isSuccess){
            navigate('/');
        }

        //Evalúa si hay un usuario seleccionado
        if (selectedUser) {
            if (selectedUser.idUser === undefined || selectedUser.idUser === null) {
                 setError('Seleccione un usuario.');
                 return;
            }
            try{
                //Envía clave dinámica al correo del usuario
                const data = await SendDynamicPass(editEmail, token);
                if(data.isSuccess){
                    setSuccessMessage('Se envió correctamente la clave dinamica para restablecer el acceso.');
                }
                else{
                    setError('No se pudo enviar la clave dinámica.');
                }
            }
            catch(err){
                setError(err.message || 'No se pudo enviar la clave dinámica.');
            }
        }
        else {
            setError('Por favor, selecciona un usuario para modificar.');
        }
    }

    //Método que modifica el usuario
    const handleModifyUser = async (e) => {
        //Restablece los valores
        e.preventDefault();
        setError('');
        setSuccessMessage('');

        //Evalúa si hay un usuario seleccionado
        if (selectedUser) {
            if (selectedUser.idUser === undefined || selectedUser.idUser === null) {
                 setError('Seleccione un usuario.');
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

                //Evalúa si el rol del usuario es administrador o común
                const IdRolUser = selectedRole === 'administrador' ? 1 : 2;

                //Toma de la memoria local el email inicial del usuario
                const initialEmail = localStorage.getItem('emailUser');

                //Llama a modifyUser para modificar el usuario seleccionado
                const data = await modifyUser(
                    selectedUser.idUser,
                    editName,
                    editEmail,
                    IdRolUser,
                    token
                );

                if (data.isSuccess) {
                    //Si el proceso fue exitoso evalúa si el correo inicial es diferente del correo modificado
                    if(initialEmail !== editEmail){
                        //En caso de que se haya modificaod el usuario, se envia un correo de verificación.
                        const dataSend = await SendEmailValidation(editEmail, token);
                        if(dataSend.isSuccess){
                            //Si el proceso termina bien, el sistema notifica al usuario
                            setSuccessMessage('Usuario modificado correctamente, se ha enviado un nuevo correo de verificación.');
                            //Actualiza el estado del correo del usuario
                            const EmailState = false;
                            await updateEmailState(selectedUser.idUser, EmailState, token);
                        }
                        else{
                            //En caso de que no se haya podido enviar el correo de verificación, notifica al usuario
                            setSuccessMessage('Usuario modificado correctamente, no se pudo enviar el correo de verificación.');
                        }
                    }
                    else{
                        //En caso de uqe no se haya modificado el correo del usuario, el sistema notifica al usuario
                        setSuccessMessage('Usuario modificado correctamente.');
                    }
                    //Actualiza la tabla de usuarios
                    setUsers(prevUsers => prevUsers.map(user =>
                        user.idUser === selectedUser.idUser
                            ? { ...user, nameUser: editName, emailUser: editEmail, idUsersRolUser: IdRolUser }
                            : user
                    ));
                    //Restablece valores
                    setSelectedUser(null);
                    setEditName('');
                    setEditEmail('');
                    setSelectedRole('comun');
                    setSearchTerm('');
                } else {
                    setError('Error desconocido al modificar el usuario.');
                }
            } catch (err) {
                setError('No se pudo conectar con el servidor para modificar el usuario.');
            }
        } else {
            setError('Por favor, selecciona un usuario para modificar.');
        }
    };

    //Establece la página de carga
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
        //Establece el contenedor principal de la página
        <div className="MAIN-container">
            <form className="FT-formulario" onSubmit={handleModifyUser}> 
                {/*Establece el contenedor del titulo y subtitulo */}
                <div className="MAIN-Header">
                    {/*Establece el titulo y subtitulo */}
                    <h1 id="MAIN-title">CEA</h1>
                    <h6 id="MAIN-subtitle">Modificación de usuarios</h6>
                </div>
                {/*Establece el contenedor del formulario */}
                <div className="MAIN-main-container">
                    {/*Establece la primera linea del contenedor donde está la caja de búsqueda */}
                    <div className="MU-first-line">
                        {/*Establece la caja de búsqueda */}
                        <div className="MAIN-search-container">
                            <input
                                type="text"
                                placeholder="Buscar por nombre o correo..."
                                //Asocia la variable searchTerm a la caja de búsqueda
                                value={searchTerm}
                                //Llama a handleSearchChange para actualizar el valor de searchTerm 
                                onChange={handleSearchChange}
                                className="MAIN-search-input"
                            />
                        </div>
                    </div>

                    {/*Establece la segunda linea del contenedor dónde está la tabla */}
                    <div className="MU-second-line">
                        {/*Establece la tabla de usuarios */}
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
                                {/*Actualiza los usuarios de la tabla basado en la búsqueda */}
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
                    {/*Establece la tercera linea donde están las cajas de texto */}
                    <div className="MU-thrid-line">
                        {/*Establece la caja de texto para el nombre del usuario */}
                        <div className="MAIN-mat-input-1" id="ID-input-MU">
                            <label htmlFor="name">Nombre</label>
                            <input
                                id="name"
                                type="text"
                                placeholder="Pedro Gonzalez"
                                //Asocia la variable editName a la caja de texto del nombre
                                value={editName} 
                                //Llama a handleEditNameChange para actualizar el valor de la variable editName
                                onChange={handleEditNameChange} 
                                required
                            />
                        </div>
                        {/*Establece la caja de texto para el correo del usuario */}
                        <div className="MAIN-mat-input-1" id="ID-input-MU">
                            <label htmlFor="email">Correo</label>
                            <input
                                id="email"
                                type="email"
                                placeholder="ejemplo@dominio.com"
                                //Asocia la variable editEmail a la caja de texto
                                value={editEmail} 
                                //Llama a handleEditEmailChange para actualizar el valor de la variable editEmail
                                onChange={handleEditEmailChange} 
                                required
                            />
                        </div>
                    </div>
                    {/*Establece la cuarta linea dónde están los radio button y el botón de clave dinamica */}
                    <div className="MU-fourth-line">
                        {/*Establece el radio button para el rol administrador */}
                        <div className="MAIN-role-option">
                            <input
                                type="radio"
                                id="isAdmin"
                                name="userRole"
                                value="Administrador"
                                checked={selectedRole === 'administrador'}
                                onChange={() => setSelectedRole('administrador')}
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
                            />
                            <label htmlFor="common">Común</label>
                        </div>
                        {/*Establece el botón de generar clave dinamica */}
                        <button 
                            type="button" 
                            className="MAIN-button-name" 
                            //llama a handleSendDynamicCode para enviar la clave dinamica al usuario seleccionado
                            onClick={handleSendDynamicCode}
                            >Generar contraseña dinámica</button>
                    </div>
                    {/*Establece la posición de los mensajes de error y éxito */}
                    {error && <p style={{ color: 'red', textAlign: 'center', marginTop: '10px' }}>{error}</p>}
                    {successMessage && <p style={{ color: 'green', textAlign: 'center', marginTop: '10px' }}>{successMessage}</p>}
                    {/*Establece la quinta linea del contenedor dónde está el botón del formulario */}
                    <div className="MU-fifth-line">
                        {/*Establece el botón del formulario. */}
                        <button type="submit" className="MAIN-button-name" >Modificar usuario</button>
                    </div>
                </div>
            </form>
        </div>
    );
}

export default Modificar_usuario;