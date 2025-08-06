import React, { useState } from "react";
import '../css/Login.css';
import { useNavigate } from 'react-router-dom'; 
//Realiza las importaciones de apiservice
import { loginUser, updateLastLogin, validateEmailState, ValidateDynamicPass, validateUser, sendRestoreCode} from "../../../apiService";

    function Login(){
        const navigate = useNavigate();
        const [username, setUsername] = useState('');
        const [password, setPassword] = useState('');
        const [error, setError] = useState('');
        const [restoreValue, setRestoreValue] = useState('');

        //Establece la funcionalidad para actualizar la variable username cada que  se llame la función
        const handleUsernameChange = (e) => {
            setUsername(e.target.value);
        };

        //Establece la funcionalidad para actualizar la variable Password cada que se llame la función
        const handlePasswordChange = (e) => {
            setPassword(e.target.value);
        };
        //Establece la funcionalidad para actualizar la variable RestoreValue cada que se llame la función
        const handleRestoreValue = (e) => {
            setRestoreValue(e.target.value);
        }
        //Establece la funcionalidad para cuando se seleccione iniciar sesión
        const handleLogin = async (e) => {
            e.preventDefault();
            //Reinicia el valor del mensaje de error
            setError('');

            try {
                //Envia los datos usuario y contraseña al metodo LoginUser en apiservice
                const data = await loginUser(username, password);
                //Entra al if unicamente si loginUser retorna true
                if (data.isSuccess) {
                    console.log("Login Exitoso");
                    //Restablece los valores de las cajas de texto
                    setUsername('');
                    setPassword('');
                    //Almacena en la sesión los valores del token, el id del usuario y el rol del usuarios
                    localStorage.setItem('jwtToken', data.token);
                    localStorage.setItem('userId', data.idUser);
                    localStorage.setItem('idRol', data.idUsersRolUser);
                    //Llama al metodo HandleUpdateLastLogin para que actualice la ultima fecha de ingreso
                    await handleUpdateLastLogin();
                } else {
                    //En caso de no encuentre el usuario, recurre a buscar si el usuario está ingresando por clave dinámica
                    //Lllama al método ValidateDynamicPass para validar si existe una clave dinamica asociada al usuario
                    const dataDynamic = await ValidateDynamicPass(username, password);
                    if(dataDynamic.isSuccess){
                        //Si existe una clave dinamica asociada al usuario, limpia los campos
                        setUsername('');
                        setPassword('');
                        //Almacena en la sesión el token, el id de usuario y el rol de usuario
                        localStorage.setItem('jwtToken', dataDynamic.token);
                        localStorage.setItem('userId', dataDynamic.idUser);
                        localStorage.setItem('idRol', dataDynamic.idUsersRolUser);
                        //Envía al usuario a la página ForgotPassword para que cambie la contraseña
                        navigate('/validations/ForgotPassword');
                    }
                    else{
                        //Si no logra validar el usuario ni por credenciales ni por clave dinamica, niega la entrada.
                    console.error("Error en el login: Respuesta inesperada de la API de login.");
                    setError('Credenciales incorrectas');
                    setUsername('');
                    setPassword('');
                    }
                }
            } catch (err) {
                console.error("Error durante el login");
                setError('Error de red durante el login.');
                setUsername('');
                setPassword('');
            }
        };
        //Establece el método para actualizar la ultima hora de acceso del usuario
        const handleUpdateLastLogin = async () => {
            setError('');

            //llama el id del usuario y el token desde la sesión
            const userId = localStorage.getItem('userId');
            const token = localStorage.getItem('jwtToken');

            //En caso de que no haya usuario en la sesión retorna error
            if (!userId || userId === 'undefined' || userId === 'null') {
                console.error(`Cannot update Last Login.`);
                setError("No se pudo obtener el ID de usuario para actualizar Last Login. Intente iniciar sesión nuevamente.");
                return;
            }
            //En caso de que no haya token de sesión, retorna error
            if (!token) {
                setError("Token de autorización no encontrado. Por favor, inicie sesión.");
                return;
            }
            //Establece la fecha del inicio de sesión
            const newLastLogin = new Date().toISOString();

            try {
                //Llama a updateLastLogin de apiService
                await updateLastLogin(userId, token, newLastLogin);
                console.log('LastLogin actualizado exitosamente');
                //Llama a validateEmailState de apiService
                const dataMail = await validateEmailState(userId, token);
                //En caso de que el estado de email sea falso, envía al usuario a Validate_Email
                if(!dataMail.user.emailstate){
                     navigate('/validations/Validate_Email'); 
                }
                else{
                    //En caso de que el estado del email sea verdadero, manda al usuario a la página principal
                    navigate('/home'); 
                }
            } catch (err) {
                console.error('Fallo al actualizar LastLogin');
                setError('Ocurrió un error inesperado al actualizar Last Login.');
            }
        };

        //Establece el método para la recuperación de contraseña
        const handleTokenLinkClick = async (e) => {
            e.preventDefault();
            //En caso de que no se haya ingresado un correo o un usuario entra al if
            if(!restoreValue){
                setError('Ingresa un usuario o correo por favor')
                return;
            }
            try{
                /*Llama a validateUser de apiService, validateUser valida que exista un usuario 
                con la credencial suministrada*/
                const dataUserValidation = await validateUser(restoreValue);
                /*Si si existe un usuario con esa credencial almacena en la sesión el token 
                el id del usuario y el rol del usuario*/
                if(dataUserValidation.isSuccess){
                    localStorage.setItem('jwtToken', dataUserValidation.token);
                    localStorage.setItem('userId', dataUserValidation.idUser);
                    localStorage.setItem('idRol', dataUserValidation.idUsersRolUser);
                    /*Llama a sendRestoreCode, sendRestoreCode envía el código para
                    recuperar contraseña al correo del usuario*/
                    const dataSend = await sendRestoreCode(restoreValue);
                    if(dataSend.isSuccess){
                        /*En caso de que si haya enviado el correo exitosamente, envía al usuario
                        a recuperar contraseña*/
                        navigate('/usuarios/recuperar_pass');
                    }
                    else{
                        //Si no se pudo envíar el correo electrónico
                        setError('No se pudo enviar el código de restauración' );
                    }
                }
                else{
                    //Si no existe le usuario
                    setError('No se pudo encontrar el usuario');
                }
            }
            catch(err){
                setError("No se pudo encontrar el usuario");
            }

            
        };
    


    return(
        <div className="LG-container">
            <div className="LG-card-switch">
                {/*Establece el switch bottom para girar el card entre login y recuperar contraseña */}
                <input type="checkbox" id="LG-toggle" className="LG-toggle" />
                <label htmlFor="LG-toggle" className="LG-ui-switch">
                    <div className="LG-slider">
                        <div className="LG-circle"></div>
                    </div>
                </label>
                <label htmlFor="LG-toggle" className="LG-toggle-label"></label>
                <div className="LG-card-wrapper">
                    {/*Establece que el formularío cuando se envíe llame a handleLogin */}
                    <form className="LG-form" onSubmit={handleLogin}>
                        <div className="LG-titles">
                            {/*Establece el titulo del card */}
                            <h1 className="LG-title">CEA</h1>
                            <h6 className="LG-subtitle">Centro de automatizaciones</h6>
                        </div>
                        <p id="LG-heading">Iniciar Sesión.</p>
                        <div className="LG-field">
                            {/*Establece el icono @ en el input de usuario o correo */}
                            <svg className="LG-input-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                <path d="M13.106 7.222c0-2.967-2.249-5.032-5.482-5.032-3.35 0-5.646 2.318-5.646 5.702 0 3.493 2.235 5.708 5.762 5.708.862 0 1.689-.123 2.304-.335v-.862c-.43.199-1.354.328-2.29.328-2.926 0-4.813-1.88-4.813-4.798 0-2.844 1.921-4.881 4.594-4.881 2.735 0 4.608 1.688 4.608 4.156 0 1.682-.554 2.769-1.416 2.769-.492 0-.772-.28-.772-.76V5.206H8.923v.834h-.11c-.266-.595-.881-.964-1.6-.964-1.4 0-2.378 1.162-2.378 2.823 0 1.737.957 2.906 2.379 2.906.8 0 1.415-.39 1.709-1.087h.11c.081.67.703 1.148 1.503 1.148 1.572 0 2.57-1.415 2.57-3.643zm-7.177.704c0-1.197.54-1.907 1.456-1.907.93 0 1.524.738 1.524 1.907S8.308 9.84 7.371 9.84c-.895 0-1.442-.725-1.442-1.914z"></path>
                            </svg>
                            {/*Establece el input para el usuario o correo */}
                            <input 
                                autoComplete="off" 
                                placeholder="Usuario o Correo" 
                                id="login_user"
                                className="LG-input-field" 
                                type="text" 
                                //Asocia la variable username al input
                                value={username}
                                /*Llama a handleUsernameChange cada que se genere un
                                cambio en le input*/
                                onChange={handleUsernameChange}
                            />
                        </div>
                        <div className="LG-field">
                            {/*Establece el icono de candado para el input de contraseña */}
                            <svg className="LG-input-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                <path d="M8 1a2 2 0 0 1 2 2v4H6V3a2 2 0 0 1 2-2zm3 6V3a3 3 0 0 0-6 0v4a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"></path>
                            </svg>
                            {/*Establece el input para contraseña */}
                            <input 
                                placeholder="Contraseña" 
                                className="LG-input-field" 
                                id="login_pass"
                                type="password" 
                                //Asocia la variable password al input
                                value={password}
                                /*Llama a handlePasswordChange cada que se genere un cambio
                                en el input*/
                                onChange={handlePasswordChange}
                            />
                        </div>
                         {/*Establece la posicion donde se mostrarán los mensajes de error */}
                         {error && <p className="error-message" style={{ color: 'red', marginTop: '10px' }}>{error}</p>}
                         {/*Establece el botón de tipo submit para que llame a handleLogin cada que se seleccine el botón */}
                        <button type="submit" className="LG-button">Iniciar sesión</button>
                    </form>

                    <form className="LG-form" >
                        <div className="LG-titles">
                            {/*Establece el titulo para el card de recuperar contraseña*/}
                            <h1 className="LG-title">CEA</h1>
                            <h6 className="LG-subtitle">Centro de automatizaciones</h6>
                        </div>
                        <p id="LG-heading">Recuperar contraseña.</p>
                        <div className="LG-field">
                            {/*Establece el logo @ para el input de nombre de usuario */}
                            <svg className="LG-input-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                <path d="M13.106 7.222c0-2.967-2.249-5.032-5.482-5.032-3.35 0-5.646 2.318-5.646 5.702 0 3.493 2.235 5.708 5.762 5.708.862 0 1.689-.123 2.304-.335v-.862c-.43.199-1.354.328-2.29.328-2.926 0-4.813-1.88-4.813-4.798 0-2.844 1.921-4.881 4.594-4.881 2.735 0 4.608 1.688 4.608 4.156 0 1.682-.554 2.769-1.416 2.769-.492 0-.772-.28-.772-.76V5.206H8.923v.834h-.11c-.266-.595-.881-.964-1.6-.964-1.4 0-2.378 1.162-2.378 2.823 0 1.737.957 2.906 2.379 2.906.8 0 1.415-.39 1.709-1.087h.11c.081.67.703 1.148 1.503 1.148 1.572 0 2.57-1.415 2.57-3.643zm-7.177.704c0-1.197.54-1.907 1.456-1.907.93 0 1.524.738 1.524 1.907S8.308 9.84 7.371 9.84c-.895 0-1.442-.725-1.442-1.914z"></path>
                            </svg>
                            <input 
                                autoComplete="off" 
                                placeholder="Nombre de Usuario" 
                                className="LG-input-field" 
                                type="text"
                                //Asocia la variable restoreValue al input de Nombre de usuario
                                value={restoreValue}
                                /*Llama a handleRestoreValue cada que haya un cambio en el input
                                para que actualice el estado de la variable */
                                onChange={handleRestoreValue}
                                />
                            
                        </div>
                        <div className="sign-up">
                            {/*Establece el lugar donde se mostrará el mensaje de error */}
                           {error && <p className="error-message" style={{ color: 'red', marginTop: '10px' }}>{error}</p>}
                        </div>
                        {/*Establece el botón que llamará a handleTokenLinkClick para generar el código de recuperación */}
                        <button className="LG-button" onClick={handleTokenLinkClick}>Generar token.</button>
                    </form>
                </div>
            </div>
        </div>
    );
    };

export default Login;