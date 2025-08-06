import React, { useState } from "react";
import '../css/ValidateEmail.css'; //Importa los estilos propios de la página
import '../../../CSS/styles.css'; //Importa estilos generales
import { useNavigate } from 'react-router-dom'; 
import { validateEmailCode, updateEmailState } from "../../../../apiService"; //Importa métodos para consumir la api

    function Validate_Email(){
        const navigate = useNavigate();
        const [verificationCode, setVerificationCode] = useState(''); //Instancia una variable para la gestión del código de validación
        const [error, setError] = useState(''); //Instancia una variable para la gestión de errores

        //Método para actualizar el valor de la variable VerificationCode
        const handleCodeChange = (e) => {
            setVerificationCode(e.target.value);
        }

        //Método para enviar el formulario y válidar el correo del usuario
        const handleSubmit = async (e) => {
            e.preventDefault();
            
            //Evalúa si existe un token en la sesión
            const token = localStorage.getItem('jwtToken');
            //En caso de que no haya un token, redirige al usuario al login
            if(!token){
                navigate('/');
            }

            //Evalua que haya un id de usuario en la sesión
            const userId = localStorage.getItem('userId');
            //En caso de que no haya un id de usuario en la sesión, notifica del error al usuario
            if(!userId){
                setError('No se pudo cargar el usuario');
                setVerificationCode('');
            }

            try{
                //Válida el código con la api
                const emailState = true;
                const data = await validateEmailCode(verificationCode, userId, token);

                //Si el código es correcto, actualiza el estado del correo del usuario
                if(data.isSuccess){
                    const dataEmail = await updateEmailState(userId, emailState, token);
                    if(dataEmail.isSucces){
                        console.log('Estado del correo modificado correctamente');
                    }
                    //Si el proceso fue exitoso, envía al usuario al lobby
                    navigate('/home');
                }
                else{
                    setError(data.message);
                }
            }   
            catch(err){
                setError(err.message);
            }

        }


    return(
        //Establece el contenedor del formulario
        <div class="VE-container">
            <form class="VE-formulario" onSubmit={handleSubmit}>
                {/*Establece el contenedor del formulario */}
                <div class="VE-main-container">
                    {/*Establece la primera linea del contenedor, dónde está el titulo y el subtitulo */}
                    <div class="VE-first-line">
                        {/*Establece el contenedor del titulo y el subtitulo */}
                        <div class="MAIN-Header" id="ID-header-VE">
                            {/*Establece el titulo y subtitulo */}
                            <h1 id="MAIN-title">CEA</h1>
                            <h6 id="MAIN-subtitle">Centro de automatizaciones</h6>
                        </div>
                    </div>
                    {/*Establece la segunda linea del contenedor */}
                    <div class="VE-second-line">
                        <h6 id="subtitle-form-VE">Validación de correo electrónico</h6>
                         <h6 id="subtitle-form-VE">Ingresa el token enviado a tu correo en el momento del registro.</h6>
                    </div>
                    {/*Establece la tercera linea del contenedor donde está la caja de texto  */}
                    <div class="VE-third-line">
                        {/*Establece la caja de texto para el código */}
                        <div class="MAIN-mat-input-1" id="ID-input-VE">
                            <label for="code">TOKEN</label>
                            <input 
                                id="code" 
                                type="text" 
                                placeholder="Ejemplo: 594586" 
                                required
                                //Asocia la variable verificationCode a la caja de texto
                                value={verificationCode}
                                //Llama a handleCodeChange para actualizar el valor de la variable verification code
                                onChange={handleCodeChange} 
                                 />
                        </div>
                        {/*Establece el botón del formulario */}
                        <button class="MAIN-button-name" type="submit">Validar Token.</button>
                    </div>
                    {/*Establece la posición para los mensajes de error */}
                    {error && <p className="error-message" style={{ color: 'red', marginTop: '10px' }}>{error}</p>}
                </div>
            </form>
        </div>
    );
};

export default Validate_Email;