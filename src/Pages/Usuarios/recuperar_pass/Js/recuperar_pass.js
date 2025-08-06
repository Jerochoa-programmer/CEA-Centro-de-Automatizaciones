import React, { useState } from "react";
import '../Css/recuperar_pass.css'; //Importa los estilos propios de la página
import '../../../CSS/styles.css'; //Importa estilos generales
import { useNavigate } from 'react-router-dom'; 
import { updatePass, ValidateRestoreCode, validateSession } from "../../../../apiService"; //Importa los métodos para consumir la api

function RecuperarPass(){
    const navigate = useNavigate();
    const [codeValidation, setCodeValidation] = useState(''); //Instancia una variable para la gestión del código de recuperación
    const [pass, setPass] = useState(''); //Instancia una variable para la gestión de la contraseña
    const [validatePass, setValidatePass] = useState(''); //Instancia una variable para la gestión de la confirmación de contraseña
    const [error, setError] = useState(''); //Instancia una variable para la gestión de errores

    //Método para actualizar el valor de la variable contraseña
    const handleSetPass = (e) =>{
        setPass(e.target.value);
    }

    //Método para actualizar el valor de la variable código de recuperación
    const handleSetCodeValidation = (e) => {
        setCodeValidation(e.target.value);
    }

    //Método para actualizar el valor de la variable ValidatePass
    const handleSetValidationPass = (e) => {
        setValidatePass(e.target.value);
    }

    //Método para el envio del formulario.
    const handleSubmit = async (e) => {
        e.preventDefault();

        //Evalua si en el almacenamiento local de la sesión hay un id de sesión
        const userId = localStorage.getItem("userId");
        //En caso de que no haya id de usuario redirige al usuario al login
        if(!userId){
            navigate('/');
        }

        //Evalúa que los campos de código, contraseña y validar contraseña no estén vacíos
        if(!codeValidation || !pass || !validatePass){
            setError('Completa todos los campos.');
            return;
        }
        //Valida que los campos contraseña y validar contraseña coincidan
        if(pass !== validatePass){
            setError('Las contraseñas no coinciden.');
        }
        //Valida que exista un token en la sesión
        const token = localStorage.getItem('jwtToken');
        const session = await validateSession(token);
        //En caso de que no exista un token en la sesión, redirige al usuario al login
        if(!token || !session.isSuccess){
            navigate('/');
        }
        try{
            //Llama a ValidateRestoreCode para evaluar si el código es válido
            const dataCode = await ValidateRestoreCode(userId, codeValidation, token);
            //Si el código es válido llama a updatePass para actualizar la contraseña
            if(dataCode.isSuccess){
                const dataUpdate = await updatePass(userId, pass, token);
                //En caso de que el cambio de contraseña sea exitoso, redirige al usuario al lobby
                if(dataUpdate.isSuccess){
                    navigate('/home');
                }
                else{ 
                    setError('No se pudo modificar la contraseña');
                }
            }   
            else{
                setError('Código incorrecto');
            }
        }
        catch(err){
            setError('No se pudo modificar la contraseña');
        }
    }

    return(
        //Establece el contenedor principal
        <div class="RPASS-container">
            <form class="RPASS-formulario" onSubmit={handleSubmit}>
                {/*Establece el contenedor del formulario */}
                <div class="RPASS-main-container">
                    {/*Establece la primera línea del contenedor donde está el titulo y subtitulo */}
                    <div class="RPASS-first-line">
                        <div class="MAIN-Header" id="ID-header">
                            {/*Establece el titulo y subtitulo */}
                            <h1 id="MAIN-title">CEA</h1>
                            <h6 id="MAIN-subtitle">Centro de automatizaciones</h6>
                        </div>
                    </div>
                    {/*Establece la segunda linea del contenedor dónde está la caja de texto para el token de recuperación. */}
                    <div class="RPASS-second-line">
                        <div class="MAIN-mat-input-1" id="ID-input-RP">
                            <label for="name">TOKEN</label>
                            <input 
                                id="name" 
                                type="text" 
                                placeholder="Ejemplo: 594586" 
                                required 
                                //Asocia la variable codeValidation a la caja de texto 
                                value={codeValidation}
                                //Llama a handleSetCodeValidation para actualizar el valor de la variable.
                                onChange={handleSetCodeValidation}
                                />
                        </div>
                    </div>
                    {/*Establece la tercera linea del contenedor dónde están las cajas de texto de las contraseñas */}
                    <div class="RPASS-third-line">
                        {/*Establece la caja de texto para la contraseña */}
                        <div class="MAIN-mat-input-1"id="ID-input-RP">
                            <label for="name">Contraseña</label>
                            <input 
                                id="name" 
                                type="text" 
                                placeholder="C0NTR4S3N4*" 
                                required 
                                //Asocia la variable pass a la caja de texto
                                value={pass}
                                //Llama a handleSetPass para actualizar el valor de la variable pass
                                onChange={handleSetPass}
                            />
                        </div>
                        {/*Establece la caja de texto para la validación de la contraseña */}
                        <div class="MAIN-mat-input-1"id="ID-input-RP">
                            <label for="name">Validar contraseña</label>
                            <input 
                                id="name" 
                                type="text" 
                                placeholder="C0NTR4S3N4*" 
                                required 
                                //Asocia la variable validatePass a la caja de texto
                                value={validatePass}
                                //Llama a handleSetValidationPass para actualizar el valor de la variabe validatePass
                                onChange={handleSetValidationPass}
                            />
                        </div>
                    </div>
                    {/*Establece la posición de los mensajes de error */}
                    {error && <p className="error-message" style={{ color: 'red', marginTop: '10px' }}>{error}</p>}
                    {/*Establece la cuarta linea del contenedor donde está el botón del formulario */}
                    <div class="RPASS-fourth-line">
                        {/*Establece el botón del formulario */}
                        <button class="MAIN-button-name" type="submit">Cambiar contraseña</button>
                    </div>
                </div>
            </form>
        </div>
    );
}
export default RecuperarPass;