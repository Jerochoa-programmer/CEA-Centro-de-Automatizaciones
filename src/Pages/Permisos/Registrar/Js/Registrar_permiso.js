import React, {useState, useEffect} from "react";
import { useNavigate } from "react-router-dom";
import '../Css/Registrar-permiso.css';/*Importa estilos propios de la página */
import '../../../CSS/styles.css'; /*Importa estilos generales */
import { listSystems, registerPermission, validateSession } from "../../../../apiService"; /*Importa funciones que consumen la api */

function Registrar_permiso(){
    const navigate = useNavigate();
    const [permissionCode, setPermissionCode] = useState(''); //Instancia una variable para el manejo del código del permiso
    const [selectedSystemId, setSelectedSystemId] = useState('');  //Instancia una variable para el manejo de id del sistema asociado al permiso
    const [error, setError] = useState(''); //Instancia una variable para el manejo de errores
    const [successMessage, setSuccessMessage] = useState(''); //Instancia una variable para el manejo de mensajes de éxito
    const [systems, setSystems] = useState([]);  //Instancia una variable para la carga de sistemas al dropdown
    const [loading, setLoading] = useState(true); //Instancia una variable para la página de carga

    //Carga los sistemas al dropdown al cargar la página
    useEffect(() => {
        const fetchSystems = async () => {
            try {
                //Establece que se muestre la página de carga mientras se carga la información
                setLoading(true); 

                //Valida que exista un token de autenticación en la sesión
                const token = localStorage.getItem('jwtToken');
                const session = await validateSession(token);

                //En caso de que no haya un token de válidación, redirige al usuario al login
                if(!token || !session.isSuccess){
                    navigate('/');
                    return;
                } 

                //Llama a listSystems para obtener los sistemas.
                const response = await listSystems(token);

                //En caso de que si existan sistemas los registra en una lista
                if (response.isSuccess && response.systems) {
                    const fetchedSystems = response.systems.map(sys => ({
                        value: sys.idSystem,
                        label: sys.nameSystem
                    }));
                    //Actualiza systems para cargar los sistemas al dropdown
                    setSystems([{ value: '', label: 'Selecciona un sistema' }, ...fetchedSystems]);
                } else {
                    
                    setError('');
                }
            } catch (err) {
                console.error("Error fetching systems:", err);
                setError('Error al conectar con el servidor para cargar sistemas.');
            } finally {
                setLoading(false); 
            }
        };

        fetchSystems();
    }, [navigate]);

    //Establece el método que actualiza la variable del código del permiso
    const handleCodeChange = (event) => {
        setPermissionCode(event.target.value);
    };

    //Establece un método que actualiza la variable del id del sistema seleccionado 
    const handleSystemChange = (event) => {
        setSelectedSystemId(event.target.value); 
    };

    //Establece un metodo para cuando se envia el formulario (Registro de permiso)
    const handleSubmit = async (event) => {
        event.preventDefault();

        //En caso de que no haya un código de sistema o un sistema seleccionado, lanza error
        if (!permissionCode || !selectedSystemId) {
            setError('Por favor, completa todos los campos.');
            return;
        }
        
        //Válida que exista un token en la sesión
        const token = localStorage.getItem('jwtToken'); 
        const session = await validateSession(token);
        //En caso de que no exista un token en la sesión, redirige al usuario al login
        if(!token || !session.isSuccess){
            navigate('/'); 
            return;
        }

        try{
            //Llama a la función registerPermission para registrar el permiso
            const data = await registerPermission(permissionCode, selectedSystemId, token);

            //En caso de que data.isSuccess sea true, muestra mensaje de exito y limpia los campos
            if (data.isSuccess) {
                setSuccessMessage(data.message || `Permiso "${permissionCode}" registrado correctamente!`);
                setPermissionCode('');
                setSelectedSystemId('');
            } else {
                setError(data.message || 'El registro del permiso falló.');
            }
        }catch (err) {
            setError(err.message);
        }

    };

    //Establece la pagina de carga
    if (loading) {
        return <div className="MAIN-container"><p>Cargando sistemas...</p></div>;
    }


    return(
        //Establece el contenedor principal del formulario
        <div class="MAIN-container">
            {/*Establece que llame la función handleSubmit cuando el formulario sea enviado */}
            <form className="FT-formulario" onSubmit={handleSubmit}>
            {/*Establece el contenedor donde está el titulo y el subtitulo del formulario */}
            <div className="MAIN-Header">
                {/*Establace el titulo y subtitulo */}
                <h1 id="MAIN-title">CEA</h1>
                <h6 id="MAIN-subtitle">Registro de permiso</h6>
            </div>
            {/*Establece el contenedor donde se alojarán los objetos del formulario */}
            <div className="MAIN-main-container">
                {/*Establece la línea donde se alojará la caja de texto para el código del permiso */}
                <div className="RP-first-line">
                    {/*Establece la caja de texto para el código del permiso */}
                    <div className="MAIN-mat-input-1">
                        <label htmlFor="permissionCode">Código del permiso</label>
                        <input 
                            id="permissionCode" 
                            type="text" 
                            placeholder="SINT-01"
                            required
                            value={permissionCode}
                            onChange={handleCodeChange}
                        />
                    </div>
                </div>
                {/*Establece la línea donde está alojado el dropdown */}
                <div className="RP-second-line">
                    {/*Establece el dropdown para seleccionar el sistema asociado al permiso */}
                    <div className="MAIN-mat-select-1">
                            <label htmlFor="systemSelect">Sistema asociado</label>
                            <select
                                id="systemSelect"
                                value={selectedSystemId}
                                onChange={handleSystemChange}
                                required
                            >
                                {systems.map(option => (
                                    <option key={option.value} value={option.value} disabled={option.value === ''}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                       
                </div>
                <div>

                 {/*Establece la posición donde se monstrarán mensajes de error y éxito */}
                 {error && <p style={{ color: 'red', textAlign: 'center', marginTop: '10px' }}>{error}</p>}
                 {successMessage && <p style={{ color: 'green', textAlign: 'center', marginTop: '10px' }}>{successMessage}</p>}

                </div>
                {/*Establece la línea donde está alojado el botón del formulario */}
                <div className="RP-third-line">
                    {/*Establece el botón del formulario */}
                    <button type="submit" className="MAIN-button-name">Registrar permiso</button>
                </div>
            </div>
            </form>
        </div>
    );
}
export default Registrar_permiso;