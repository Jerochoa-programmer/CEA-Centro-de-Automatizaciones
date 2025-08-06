import React, { useState } from "react";
import '../Css/ForgotPassword.css'; //Importa los estilos propios de la página
import '../../../CSS/styles.css'; //Importa estilos generales
import { useNavigate } from 'react-router-dom'; 
import { validateSession, updatePass } from "../../../../apiService"; //Importa métodos para consumir la api


function ForgotPassword(){
    const navigate = useNavigate();
    const [error, setError] = useState(''); //Instancia una variable para el manejo de errores
    const [pass, setPass] = useState(''); //Instancia una variable para el manejo de la contraseña
    const [validatePass, setValidatePass] = useState(''); //Instancia una variable para la validación de contraseña

    //Método para el envío del formulario y cambio de contraseña
    const handleSubmit = async (e) => {
        e.preventDefault();

        //Evalúa que que exista un token en la sesión
        const token = localStorage.getItem('jwtToken');
        //En caso de que no haya un token en la sesión, redirige al usuario a login
        if(!token){
            navigate('/');
        }

        //Evalúa que haya un id de usuario en la sesión
        const userId = localStorage.getItem('userId');
        //En caso de que no haya id de usuario en la sesión, redirige al usuario al login
        if(!userId){
            navigate('/');
        }

        //Evalúa que las contraseñas coincidan
        if(pass !== validatePass){
            setError('Las contraseñas no coinciden');
            return;
        }

        try{
            //Llama a validateSessión para validar que el token es válido
            const dataToken = await validateSession(token);
            if(dataToken.isSuccess){
                //Si el token es válido llama a updatePass para actualizar la contraseña
                const dataPass = await updatePass(userId, pass, token);
                if(dataPass.isSuccess){
                    //En caso de que actualice la contraseña correctamente, envía al usuario al lobby
                    navigate('/home');
                }
                else{
                    setError(dataPass.message || 'No se pudo modificar la contraseña.');
                }
            }
            else{
                //En caso de que el token no sea válido, envía al usuario al login
                navigate('/');
            }
        }
        catch(err){
            setError(err.message);
        }
    }

    //Método para actualizar el valor de la variable pass
    const handleSetPass = (e) => {
        setPass(e.target.value);
    }

    //Método para actualizar el valor de la variable validatePass
    const handleValidatePass = (e) => {
        setValidatePass(e.target.value);
    }

    
    return(
        //Establece el contenedor principal
        <div className="RPASS-container">
            <form class="RPASS-formulario" onSubmit={handleSubmit}>
                {/*Establece el contendor del formulario */}
                <div className="RPASS-main-container">
                    {/*Establece la primera línea para el titulo y subtitulo */}
                    <div className="RPASS-first-line">
                        {/*Establece el contenedor del titulo y subtitulo */}
                        <div class="MAIN-Header" id="ID-header-FP">
                            {/*Establece titulo y subtitulo */}
                            <h1 id="MAIN-title">CEA</h1>
                            <h6 id="MAIN-subtitle">Centro de automatizaciones</h6>
                        </div>
                    </div>
                    {/*Establece linea para las cajas de texto */}
                    <div className="RPASS-third-line">
                        {/*Establece la caja de texto para la contraseña */}
                        <div class="MAIN-mat-input-1" id="ID-input-FP">
                            <label htmlFor="name">Contraseña</label>
                            <input 
                                id="name" 
                                type="text" 
                                placeholder="C0NTR4S3N4*" 
                                required 
                                //Asocia la variable pass a la caja de texto
                                value={pass}
                                //Llama a handleSetPass para actualizar el valor de la variable pass cada que haya un cambio en la caja de texto
                                onChange={handleSetPass}
                                />
                        </div>
                        {/*Establece la segunda caja de texto para la validación de contraseña */}
                        <div className="MAIN-mat-input-1" id="ID-input-FP">
                            <label htmlFor="name">Validar contraseña</label>
                            <input 
                                id="name" 
                                type="text" 
                                placeholder="C0NTR4S3N4*" 
                                required 
                                //Asocia la variable validatePass a la caja de texto
                                value={validatePass}
                                /*Llama a handleValidatePass para actualizar el valor de la variable 
                                validatePass cada que se genera un cambio en la caja de texto*/
                                onChange={handleValidatePass}
                            />
                        </div>
                    </div>
                    {/*Establece la posición de los mensajes de error */}
                    {error && <p className="error-message" style={{ color: 'red', marginTop: '10px' }}>{error}</p>}
                    {/*Establece la linea para el botón del formulario */}
                    <div className="RPASS-fourth-line">
                        {/*Establece el botón del formulario. */}
                        <button className="MAIN-button-name" type="submit">Cambiar contraseña</button>
                    </div>
                </div>
            </form>
        </div>
    );
}
export default ForgotPassword;