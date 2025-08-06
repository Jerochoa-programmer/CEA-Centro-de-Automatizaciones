import React, {useState, useEffect} from "react";
import { useNavigate } from "react-router-dom";
import '../Css/Asignar-permiso.css';
import '../../../CSS/styles.css';
import { listUsers, listPermission, assignPermissions,validateSession} from "../../../../apiService";
import { useAuth } from "../../../../contexts/AuthContext";


function Asignar_permiso() {
    //Establece la variable para la redirección de paginas
    const navigate = useNavigate();
    const { reloadUserSystems } = useAuth();
    //Establece variable para el id del usuario que se seleccione en el dropdown
    const [selectedUserId, setSelectedUserId] = useState(''); 
    //Establece variable para mostrar los errores
    const [error, setError] = useState('');
    //Establece variable para mostrar mensajes exitosos
    const [successMessage, setSuccessMessage] = useState('');
    //Establece variable para 
    const [users, setUsers] = useState([]); 
    //Establece variable para la página cargando
    const [loading, setLoading] = useState(true);
    //Establece variable para listar los permisos seleccionados
    const [selectedPermissions, setSelectedPermissions] = useState([]);
    //Establece variable para los permisos disponibles
    const [availablePermissions, setAvailablePermissions] = useState([]);

        useEffect(() => {
        const fetchUsersAndPermissions = async () => { 
            try {
                setLoading(true); 
                //Busca token en la sesión
                const token = localStorage.getItem('jwtToken');
                const session = await validateSession(token);
                //Si no hay token, envía al usuario a login
                if(!token || !session.isSuccess){
                    navigate('/');
                    return;
                } 

                // Carga los usuarios usando listUsers de apiservice 
                const usersResponse = await listUsers(token);
                if (usersResponse.isSuccess && usersResponse.users) {
                    //Si encuentra usuarios llena el dropdown con los usuarios
                    const fetchedUsers = usersResponse.users.map(user => ({
                        value: user.idUser,
                        label: user.nameUser
                    }));
                    setUsers([{ value: '', label: 'Selecciona un Usuario' }, ...fetchedUsers]);
                } else {
                    setError('Error al cargar los usuarios.');
                }
                //Carga los permisos de los permisos usando ListPermission de apiservice
                const permissionsResponse = await listPermission(token);
                if (permissionsResponse.isSuccess && permissionsResponse.permissions) {
                    //Si encuentra permisos carga los permisos a la lista de checklist
                    const fetchedPermissions = permissionsResponse.permissions.map(perm => ({
                        id: String(perm.idPermission), 
                        code: perm.codePermission
                    }));
                    setAvailablePermissions(fetchedPermissions);
                } else {
                    setError('');
                    setError(prev => prev ? `${prev} ${'No se pudieron cargar los permisos.'}` : ('')); 
                }
            } catch (err) {
                setError('Error al conectar con el servidor para cargar datos.');
            } finally {
                setLoading(false); 
            }
        };
        
        fetchUsersAndPermissions();
    }, [navigate]);
        
    //Establece el método para actualizar el valor de SelectedUserId
    const handleUserChange = (event) => {
        setSelectedUserId(event.target.value); 
    };
    //Establece el metodo para actualizar los permisos seleccionados
    const handlePermissionChange = (event) => {
        const { value, checked } = event.target;
        if (checked) {
            setSelectedPermissions(prev => [...prev, value]);
        } else {
            setSelectedPermissions(prev => prev.filter(permissionId => permissionId !== value));
        }
    };

    //Establece el metodo para asignar los permisos al usuario
    const handleSubmit = async (event) => {
        //Restablece los valores de mensaje de error y mensaje de exito
        event.preventDefault();
        setError(''); 
        setSuccessMessage(''); 

        //En caso de que no haya id de usuario seleccionado retorna mensaje de error
        if (!selectedUserId) {
            setError('Por favor, selecciona un usuario.');
            return;
        }
        //En caso de que no haya permisos seleccionados, retorna mensaje de error
        if (selectedPermissions.length === 0) {
            setError('Por favor, selecciona al menos un permiso.');
            return;
        }
        //Establece la lista para los permisos a asignar, instancia el id del usuario y el id del permiso 
        const assignments = selectedPermissions.map(permId => ({
            IdPermissionGrantedUser: parseInt(selectedUserId), 
            IdPermissionGrantedPermission: parseInt(permId) 
        }));

        //Valida que exista un token en la sesión
        const token = localStorage.getItem('jwtToken');
        const session = await validateSession(token);
        if (!token || !session.isSuccess) {
            //Si no existe un token en la sesión, envía al usuario al login
            navigate('/');
            return;
        }

        try {
            //Llama a assignPermissions en apiservice para asignar los permisos al usuario
            const response = await assignPermissions(assignments, token);
            if (response.isSuccess) {
                //Si la respuesta de la api es exitosa, restablece los valores 
                setSuccessMessage('Permisos asignados exitosamente.');
                setSelectedPermissions([]);
                setSelectedUserId('');
                reloadUserSystems();
            } else {
                setError('Error al asignar permisos.');
            }
        } catch (err) {
            console.error("Error al enviar asignaciones");
            setError('Ocurrió un error al intentar asignar los permisos. Intenta de nuevo.');
        }
    };
        //Establece la pantalla de carga 
        if (loading) {
            return <div className="FT-container"><p>Cargando usuarios...</p></div>;
        }

        

    return (
        <div className="MAIN-container">
            {/*Establece el llamado a handleSubmit cuando se envíe el formulario */}
            <form className="FT-formulario" onSubmit={handleSubmit}>
                <div className="MAIN-Header">
                    {/*Establece el título del formulario */}
                    <h1 id="MAIN-title">CEA</h1>
                    <h6 id="MAIN-subtitle">Asignación de permisos</h6>
                </div>
                <div className="MAIN-main-container">
                    <div className="AP-first-line">
                        <div className="MAIN-mat-select-1">
                            {/*Establece el label del dropdown  */}
                            <label htmlFor="systemSelect">Sistema asociado</label>
                            <select
                                id="systemSelect"
                                //Asocia la variable selectUserId al dropdown
                                value={selectedUserId}
                                //Asocia el metodo handleUserChange al dropdown para actualizar el id del usuario cada que se seleccione un usuario
                                onChange={handleUserChange}
                                required
                            >
                                {/*Establece que para cada selección de un obejto en el dropdown
                                toma el valor del usuario seleccionado */}
                                {users.map(option => (
                                    <option key={option.value} value={option.value} disabled={option.value === ''}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="AP-second-line">
                        <label className="MAIN-checkbox-list-label">Permisos disponibles:</label>
                        <div className="MAIN-permissions-checkbox-list">
                            {/*Evalúa que exista al menos un permiso en la lista de checklist */}
                            {availablePermissions.length > 0 ? (
                                availablePermissions.map(permission => (
                                    //Establece que para cada selección toma el valor del permiso seleccionado
                                    <div key={permission.id} className="MAIN-checkbox-item">
                                        <input
                                            type="checkbox"
                                            //Establece cómo identificador el id del permiso seleccionado
                                            id={`perm-${permission.id}`}
                                            //Establece cómo valor el id del permiso seleccionado
                                            value={permission.id}
                                            //Establece que cuando el permiso sea seleccionado incluya en la lista de permisos seleccionados el permiso
                                            checked={selectedPermissions.includes(permission.id)}
                                            //Establece que cada que ocurra un cambio se llame a handlePermissionChange
                                            onChange={handlePermissionChange}
                                        />
                                        <label htmlFor={`perm-${permission.id}`}>
                                            <span className="MAIN-permission-code">{permission.code}</span> 
                                        </label>
                                    </div>
                                ))
                            ) : (
                                <p>No se pudieron cargar los permisos.</p>
                            )}
                        </div>
                    </div>
                    {/*Establece la posición donde se mostrarán los mensajes de error y exito*/}
                    {error && <p style={{ color: 'red', textAlign: 'center', marginTop: '10px' }}>{error}</p>}
                    {successMessage && <p style={{ color: 'green', textAlign: 'center', marginTop: '10px' }}>{successMessage}</p>}
                    <div className="AP-third-line">
                        {/*Establece el botón que enviará el formulario */}
                        <button type="submit" className="MAIN-button-name">Asignar Permisos</button>
                    </div>
                </div>
            </form>
        </div>
    );
}

export default Asignar_permiso;