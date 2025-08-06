import React, {useState} from "react";
import '../Css/Registrar-usuario.css'; //Importa los estilos propios de la página
import '../../../CSS/styles.css'; //Importa los estilos generales
import '../../../CSS/media.css'; //Importa los estilos responsive generales
import { registerUser, SendEmailValidation, validateSession } from "../../../../apiService"; //Importa métodos para consumir la api
import { useNavigate } from 'react-router-dom';

function Registrar_usuario(){
    const navigate = useNavigate();
    const [nameUser, setName] = useState(''); //Instancia una variable para el manejo del nombre de usuario
    const [emailUser, setEmail] = useState(''); //Instancia una variable para el manejo del correo del usuario
    const [passUser, setPassword] = useState(''); //Instancia una variable para el manejo de la contraseña del usuario
    const [confirmPassword, setConfirmPassword] = useState(''); //Instancia una variable para el manejo de la confirmación de contraseña
    const [selectedRole, setSelectedRole] = useState('comun'); //Instancia una variable para el manejo del rol de usuario
    const [error, setError] = useState(''); //Instancia una variable para el manejo de errores
    const [successMessage, setSuccessMessage] = useState(''); //Instancia una variable para el manejo de mensajes de éxito

    //Método para el envío del formulario y registro del usuario.
    const handleSubmit = async (e) => {
        //Restablece valores
        e.preventDefault();
        setError('');
        setSuccessMessage('');

        //Evalúa si hay token en la sesión
        const token = localStorage.getItem('jwtToken');
        const session = await validateSession(token);

        //Si no hay token en la sesión, redirige al usuario al login.
        if(!token || !session.isSuccess){
            navigate('/');
            return;
        }   

        //Evalúa si las contraseñas coinciden
        if(passUser !== confirmPassword){
            setError('Las contraseñas no coinciden');
            return;
        }

        //Evalúa que haya un rol seleccionado
        let IdRolUser = null;
        if (selectedRole === 'administrador') {
            IdRolUser = 1; 
        } else if (selectedRole === 'comun') {
            IdRolUser = 2;
        } else {
            setError('Debe seleccionar un tipo de rol.');
            return;
        }
        try{
            //Llama a registerUser para registrar el usuario en la base de datos
            const data = await registerUser(nameUser, emailUser, passUser, IdRolUser, token);

            if (data.isSuccess) {
                //Si el proceso fue exitoso envía un correo con código de válidación al correo electrónico
                const dataEmail = await SendEmailValidation(nameUser, token);
                if(dataEmail.isSuccess){
                    //Si el proceso fue exitoso notifica la usuario del correo de válidación y limpia campos
                    setSuccessMessage("Registro exitoso, se ha enviado un correo de verificación a tu dirección.");
                    setName('');
                    setEmail('');
                    setPassword('');
                    setConfirmPassword('');
                    setSelectedRole('comun');
                }
                else{
                    //Si el proceso no fue exitoso, notifica al usuario
                    setSuccessMessage("Registro exitoso,no se pudo enviar el correo de validación");
                    setName('');
                    setEmail('');
                    setPassword('');
                    setConfirmPassword('');
                    setSelectedRole('comun');
                }
                
            } else {
                setError("Fallo el registro.");
            }
        }catch (err) {
            setError("Error de red o inesperado durante el registro.");
        }
    };

    return(
        //Establece el contenedor principañ
        <div className="MAIN-container">
            <form className="FT-formulario" onSubmit={handleSubmit}>
            {/*Establece el contenedor del titulo y subtitulo */}
            <div className="MAIN-Header">
                {/*Estalece el título y suntitulo */}
                <h1 id="MAIN-title">CEA</h1>
                <h6 id="MAIN-subtitle">Registro de usuarios</h6>
            </div>
            {/*Establece el contenedor del formulario */}
            <div className="MAIN-main-container">
                {/*Establece la primera linea del contenedor, donde están las cajas de texto de nombre y correo */}
                <div className="RU-first-line">
                    {/*Establece la caja de texto del nombre */}
                    <div className="MAIN-mat-input-1" id="ID-input-RU">
                        <label htmlFor="name">Nombre</label>
                        <input 
                            id="name" 
                            type="text" 
                            placeholder="Pedro Gonzalez" 
                            required
                            //Asocia la variable nameUser a la caja de texto
                            value={nameUser}
                            //Actualiza el valor de la variable nameUser cada que se genere un cambio en la caja de texto
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>
                    {/*Establece la caja de texto para el correo del usuario */}
                    <div className="MAIN-mat-input-1" id="ID-input-RU">
                        <label htmlFor="email">Correo</label>
                        <input 
                            id="email" 
                            type="email" 
                            placeholder="ejemplo@dominio.com"
                            required
                            //Asocia la variable emailUser a la caja de texto
                            value={emailUser}
                            //Actualiza el valor de la variable emailUser cada que se genere un cambio en la caja de texto
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                </div>
                {/*Establece la segunda linea del contenedor donde están las cajas de texto de la contraseña */}
                <div className="RU-second-line" id="ID-input-RU">
                    {/*Establece la caja de texto para contraseña */}
                    <div className="MAIN-mat-input-1">
                        <label htmlFor="password">Contraseña</label>
                        <input 
                            id="password" 
                            type="password" 
                            placeholder="contraseñasegura123*" 
                            required
                            //Asocia la variable passUser a la caja de texto
                            value={passUser}
                            //Actualiza el valro de la variable passUser cada que se genere un cambio en la caja de texto
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                    {/*Establece la caja de texto para la validación de contraseña */}
                    <div className="MAIN-mat-input-1" id="ID-input-RU">
                        <label htmlFor="password-confirmation">Confirmación de contraseña</label>
                        <input 
                            id="password-confirmation" 
                            type="password" 
                            placeholder="contraseñasegura123*" 
                            required
                            //Asocia la variable confirmPassword a la caja de texto
                            value={confirmPassword}
                            //Actualiza el valor de la variable confirmPassword cada que se genere un cambio en la caja de texto
                            onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                    </div>
                </div>
                {/*Establece la tercera linea del contenedor dónde están los radio button de los roles del usuario */}
                <div className="RU-third-line">
                    {/*Establece el contenedor para los radio buttons */}
                   <div className="MAIN-role-selection">
                        {/*Establece el primer radio button para el rol administrador */}
                        <div className="MAIN-role-option">
                            <input 
                                type="radio" 
                                id="isAdmin" 
                                name="userRole" 
                                value="administrador"
                                checked={selectedRole === 'administrador'}
                                onChange={() => setSelectedRole('administrador')}
                            />
                            <label htmlFor="admin">Administrador</label>
                        </div>
                        {/*Establece el segundo radio button para el rol común */}
                        <div className="MAIN-role-option">
                            <input 
                                type="radio" 
                                id="isCommon"
                                name="userRole" 
                                value="comun" 
                                checked={selectedRole === 'comun'}
                                onChange={() => setSelectedRole('comun')}
                            />
                            <label htmlFor="common">Común</label>
                        </div>
                    </div>
                </div>
                {/*Establece la posición de los mensajes de error y éxito */}
                {error && <p style={{ color: 'red', textAlign: 'center', marginTop: '10px' }}>{error}</p>}
                {successMessage && <p style={{ color: 'green', textAlign: 'center', marginTop: '10px' }}>{successMessage}</p>}
                {/*Establece la cuarta linea donde está el botón del formulario */}
                <div className="RU-fourth-line">
                    {/*Establece el botón del formulario */}
                    <button className="MAIN-button-name"  type="submit">Registrar usuarios</button>
                </div>
            </div>
            </form>
        </div>
    );
}
export default Registrar_usuario;