import React, {useState, useEffect} from "react";
import { useNavigate } from "react-router-dom";
import '../Css/Remover-permiso.css'; //Importa los estilos propios de la página
import '../../../CSS/styles.css'; //Importa estilos generales
import { listUsers, listPermissionsGranted, removePermissionsGranted, validateSession} from "../../../../apiService"; //Importa métodos para consumir la api
import { useAuth } from "../../../../contexts/AuthContext";

function Remover_permiso() {
    const navigate = useNavigate();
    const { reloadUserSystems } = useAuth(); //Instancia una variable para cargar los permisos asociados al usuario seleccionado
    const [selectedUserId, setSelectedUserId] = useState(''); //Instancia una variable para el manejo del id del usuario
    const [error, setError] = useState(''); //Instancia una variable para el manejo de errores
    const [successMessage, setSuccessMessage] = useState(''); //Instancia una variable para el manejo de mensajes de éxito
    const [users, setUsers] = useState([]); //Instancia una variable para el manejo de los usuarios
    const [loading, setLoading] = useState(true); //Instancia una variable para el manejo del estado de carga en la página
    const [selectedPermissions, setSelectedPermissions] = useState([]); //Instancia una variable para le manejo de los permisos a remover
    const [userAssignedPermissions, setUserAssignedPermissions] = useState([]); //Instancia una variable para los permisos asignados al usuario


    //Effect para cargar los usuarios activos al dropdown
    useEffect(() => {
        const fetchUsersAndPermissions = async () => { 
            try {
                //Establece como activa la página de carga
                setLoading(true); 
                
                //Evalúa existe un token en la sesión
                const token = localStorage.getItem('jwtToken');
                const session = await validateSession(token);

                //En caso de que no haya token en la sesión, redirige al usuario a la página de login
                if(!token || !session.isSuccess){
                    navigate('/');
                    return;
                } 
    
                //Llama a la función listUsers para obtener los usuarios activos
                const usersResponse = await listUsers(token);
                //En caso de que el método responda la lista de usuarios, lista los usuarios en una lista para agregarlos al dropdown
                if (usersResponse.isSuccess && usersResponse.users) {
                    const fetchedUsers = usersResponse.users.map(user => ({
                        value: user.idUser,
                        label: user.nameUser
                    }));
                    //Actualiza los usuarios
                    setUsers([{ value: '', label: 'Selecciona un Usuario' }, ...fetchedUsers]);
                } else {
                    setError('Error al cargar los usuarios.');
                }
    
            } catch (err) {
                console.error("Error fetching data:", err);
                setError('Error al conectar con el servidor para cargar datos.');
            } finally {
                setLoading(false); 
            }
        };
            
        fetchUsersAndPermissions();
    }, [navigate]);

    //Actualiza los permisos de cada usuario cada que se selecciona un usuario en el dropdown
    const handleUserChange = async (event) => {

        //Actualiza el id del usuario
        const userId = event.target.value; 
        setSelectedUserId(userId); 

        //Limpia la lista de permisos
        setSelectedPermissions([]);

        //Si no hay usuario seleccionado no carga los permisos 
        if (!userId) { 
            setUserAssignedPermissions([]); 
            return;

        }

        //Limpia los mensajes de error y éxito
        setError(''); 
        setSuccessMessage(''); 

        try{
            //Evalúa que exista un token en la sesión
            const token = localStorage.getItem('jwtToken');
            const session = await validateSession(token);

            //En caso de que no haya token en la sesión, redirige al usuario a la página de login
            if(!token || !session.isSuccess){
                navigate('/');
                return;
            }
            
            //En caso de que si haya usuario seleccionado llama al método listPermissionsGranted para obtener los permisos asignados al usuario
            //ListPermissionsGranted devuelve los permisos que tiene el usuario especifico
            const permissionsGranted = await listPermissionsGranted(token, parseInt(userId));

            //En caso de retorne permisos del usuario, carga los permisos a la lista de checkboxes
            if(permissionsGranted.isSuccess && permissionsGranted.permissions){
                
                const fetchedPermissions = permissionsGranted.permissions.map(perm => {
                        const assignedId = String(perm.idPermissionGranted); 
                        const code = perm.codePermission;

                        return {
                            id: assignedId, 
                            code: code
                        };
            });

            //Actualiza los permisos asignados al usuario
            setUserAssignedPermissions(fetchedPermissions);
            }
            else {

                setUserAssignedPermissions([]); 
                setError('No se encontraron permisos asignados para este usuario.');

            }

        } catch (err) {
                setUserAssignedPermissions([]); 
                setError('Error al conectar con el servidor para cargar datos.');
        }
    };

    //Maneja la funcionalidad de que checkboxes están seleccionados y cuales no
    const handlePermissionChange = (event) => {
        const { value, checked } = event.target;
        if (checked) {
            setSelectedPermissions(prev => [...prev, value]);
        } else {
            setSelectedPermissions(prev => prev.filter(permissionId => permissionId !== value));
        }
    };

    //Establece el método que se acciona cuando el formulario es enviado
    const handleSubmit = async (event) => {
        event.preventDefault();

        //Limpia los mensajes de error y éxito 
        setError(''); 
        setSuccessMessage(''); 

        //Evalúa si hay permisos seleccionados para eliminar
        if (selectedPermissions.length === 0) {
            setError('Por favor, selecciona al menos un permiso para remover.');
            return;
        }

        try {
            //Evalúa si existe un token en la sesión
            const token = localStorage.getItem('jwtToken');
            const session = await validateSession(token)

            //En caso de que no haya un token en la sesión, redirige al usuario al login
            if (!token || !session.isSuccess) {
                navigate('/');
                return;
            }

            //Toma los id de los permisos que se eliminarán
            const idsToRevoke = selectedPermissions.map(id => parseInt(id));

            //Llama a removePermissionGranted para remover los permisos seleccionados
            const response = await removePermissionsGranted(idsToRevoke, token);

            //En caso de que se haya removido los permisos exitosamente
            if(response.isSuccess){
                //Actualiza los sistemas a los que tiene acceso el usuario en 'Mis sistemas' 
                reloadUserSystems();
                //Actualiza los permisos del usuario
                handleUserChange({ target: { value: selectedUserId } });
                //Limpia los permisos seleccionados
                setSelectedPermissions([]); 
                //Muestra mensaje de éxito
                await setSuccessMessage(response.message || 'Permisos removidos exitosamente.');
            }
            else{
                setError(response.message || 'Error al remover permisos. Intenta de nuevo');
            }

        } catch (err) {
            console.error("Error en la solicitud de remoción:", err);
            setError('Ocurrió un error inesperado al intentar remover los permisos. Por favor, revisa la consola para más detalles.');
        }
        };
        
    //Establece la página de carga mientras se obtienen los usuarios
    if (loading) {
        return <div className="MAIN-container"><p>Cargando usuarios...</p></div>;
    }

    return (
        //Establece el contenedor principal del formulario
        <div className="MAIN-container">
            <form className="FT-formulario" onSubmit={handleSubmit}>
                {/*Establece el contenedor donde está el titulo y subtitulo */}
                <div className="MAIN-Header">
                    {/*Establece titulo y subtitulo */}
                    <h1 id="MAIN-title">CEA</h1>
                    <h6 id="MAIN-subtitle">Remoción de permisos</h6>
                </div>
                {/*Establece el contenedor donde están los principales objetos del formulario */}
                <div className="MAIN-main-container">
                    {/*Establece la línea donde se ubica la caja de búsqueda */}
                    <div className="ROP-first-line">
                        {/*Establece la caja de búsqueda */}
                        <div className="MAIN-mat-select-1">
                            <label htmlFor="userSelect">Seleccionar Usuario</label>
                            <select
                                id="userSelect" 
                                value={selectedUserId}
                                onChange={handleUserChange}
                                required
                            >
                                {users.map(option => (
                                    <option key={option.value} value={option.value} disabled={option.value === ''}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                    {/*Establece la segunda linea donde está la lista de checkboxes */}
                    <div className="ROP-second-line">
                        {/*Establece el titulo de la lista de checklist */}
                        <label className="MAIN-checkbox-list-label">Permisos disponibles:</label>
                        {/*Establece la lista de checkboxes */}
                        <div className="MAIN-permissions-checkbox-list">
                            {userAssignedPermissions.length > 0 ? (
                                userAssignedPermissions.map(permission => (
                                    <div key={permission.id} className="checkbox-item">
                                        <input
                                            type="checkbox"
                                            id={`perm-${permission.id}-${selectedUserId}`} 
                                            value={permission.id}
                                            checked={selectedPermissions.includes(permission.id)}
                                            onChange={handlePermissionChange}
                                        />
                                        <label htmlFor={`perm-${permission.id}-${selectedUserId}`}>
                                            <span className="MAIN-permission-code">{permission.code}</span> 
                                        </label>
                                    </div>
                                ))
                            ) : (
                                <p>{selectedUserId ? 'Este usuario no tiene permisos asignados o no se pudieron cargar.' : 'Selecciona un usuario para ver sus permisos.'}</p>
                            )}
                        </div>
                    </div>

                    {/*Establece la posición de los mensajes de error y éxito */}
                    {error && <p style={{ color: 'red', textAlign: 'center', marginTop: '10px' }}>{error}</p>}
                    {successMessage && <p style={{ color: 'green', textAlign: 'center', marginTop: '10px' }}>{successMessage}</p>}

                    {/*Establece la última linea donde está ubicado el botón de submit */}
                    <div className="ROP-third-line">
                        <button type="submit" className="MAIN-button-name" >Remover Permisos</button>
                    </div>
                </div>
            </form>
        </div>
    );
}

export default Remover_permiso;