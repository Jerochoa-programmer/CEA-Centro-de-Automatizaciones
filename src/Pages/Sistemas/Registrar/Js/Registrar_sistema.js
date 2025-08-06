import React, {useState} from "react";
import { useNavigate } from "react-router-dom";
import '../css/Registrar_sistema.css'; //Importa estilos propios de la página
import '../../../CSS/styles.css'; //Importa estilos generales
import '../../../CSS/media.css'; //Importa estilos responsive generales
import { RegisterSystem, validateSession} from "../../../../apiService"; //Importa métodos para consumir la api



function Registrar_sistema(){
    const navigate = useNavigate();
    const [error, setError] = useState(''); //Instancia una variable para el manejo de errores
    const [successMessage, setSuccessMessage] = useState(''); //Instancia una variable para el manejo de mensajes de éxito
    const [nameSystem, setnameSystem] = useState(''); //Instancia una variable para el manejo del nombre de sistema.
    const [linkSystem, setlinkSystem] = useState(''); //Instancia una variable para el manejo del link de sistema.

    //Método para actualizar la variable nameSystem
    const handlenameSystem = (event) => {
        setnameSystem(event.target.value);
    }

    //Método para actualizar la variable linkSystem
    const handleLinkSystem = (event) => {
        setlinkSystem(event.target.value);
    }

    //Método para registrar el sistema en la base de datos.
    const handleSubmit = async (event) => {
        event.preventDefault();

        //Evalua si las cajas de texto de nombre y link están vacías
        if(!nameSystem || !linkSystem){
            setError('Campos incompletos.');
            return;
        }

        //Evalua si existe un token en la sesión
        const token = localStorage.getItem('jwtToken');
        const session = await validateSession(token);

        //En caso de que no exista un token en la sesión, manda al usuario al login
        if(!token || !session.isSuccess){
            navigate('/');
            return;
        }


        try{
            //Llama al método registerSystem pasando nombre y link del sistema y token de la sesión.
            const data = await RegisterSystem(nameSystem, linkSystem, token);
            //Si el registro fue exitoso, notifica la usuario
            if(data.isSuccess){
                setSuccessMessage('Sistema registrado correctamente');
                setnameSystem('');
                setlinkSystem('');
            }
            else{
                setError('No se pudo registrar el sistema');
            }
        }catch(err){
            console.error("Error registering permission:", err);
            setError('Error al conectar con el servidor para registrar el systema.');
        }

    } 


    return(
        //Establece el contenedor principal
        <div className="MAIN-container">
            <form className="FT-formulario" onSubmit={handleSubmit}>
                {/*Establece el contenedor del titulo y subtitulo */}
                <div className="MAIN-Header">
                    {/*Establece titulo y subtitulo */}
                    <h1 id="MAIN-title">CEA</h1>
                    <h6 id="MAIN-subtitle">Registro de sistemas</h6>
                </div>
                {/*Establece contenedor del formulario */}
                <div className="MAIN-main-container">
                    {/*Establece la línea donde se encuentran las cajas de texto */}
                    <div className="RS-first-line">
                        {/*Establece la caja de texto del nombre del usuario */}
                        <div className="MAIN-mat-input-1">
                            <label htmlFor="systemCode">Nombre del sistema</label>
                            <input 
                                type="text" 
                                placeholder="SINT"
                                required
                                //Asocia la variable nameSystem a la caja de texto
                                value={nameSystem}
                                //Llama al método handlenameSystem para actualizar el valor de la variable
                                onChange={handlenameSystem}
                            />
                        </div>
                        {/*Establece la caja de texto del link de usuario */}
                        <div className="MAIN-mat-input-1">
                            <label htmlFor="systemLink">Link del sistema</label>
                            <input 
                                type="text" 
                                placeholder="https//SINT.com"
                                required
                                //Asocia la variable linkSystem a la caja de texto
                                value={linkSystem}
                                //Llama al método handlelinkSystem para actualizar el valor de la variable linkSystem
                                onChange={handleLinkSystem}
                            />
                        </div>
                    </div>
                    {/*Establece la posición de los mensajes de error y éxito */}
                    {error && <p style={{ color: 'red', textAlign: 'center', marginTop: '10px' }}>{error}</p>}
                    {successMessage && <p style={{ color: 'green', textAlign: 'center', marginTop: '10px' }}>{successMessage}</p>}
                    {/*Establece la linea donde está el botón del formulario */}
                    <div className="RS-second-line">
                        {/*Establece el botón del formulario */}
                        <button className="MAIN-button-name" >Registrar sistema</button>
                    </div>
                </div>
            </form>
        </div>
    );
}
export default Registrar_sistema;