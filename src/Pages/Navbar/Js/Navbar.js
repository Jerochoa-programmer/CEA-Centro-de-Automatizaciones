import React, { useEffect, useState } from "react";
import '../css/Navbar.css';
import { Link, useNavigate } from 'react-router-dom';
//Llama los métodos que necesita de apiservice
import { validateSession } from "../../../apiService";
import { useAuth } from "../../../contexts/AuthContext";

function Navbar(){
    const navigate = useNavigate();
    const { userSystems } = useAuth();

    // Estado para gestionar la visibilidad de cada menú desplegable
    const [dropdownOpen, setDropdownOpen] = useState({
        usuarios: false,
        permisos: false,
        sistemas: false,
        misSistemas: false,
    });

    // Alternar la visibilidad del menú desplegable
    const toggleDropdown = (menuName) => {
        setDropdownOpen(prevState => {
            const newState = {};
            // Cerrar todos los menús
            for (const key in prevState) {
                newState[key] = false;
            }
            // Abrir solo el menú seleccionado, o cerrarlo si ya estaba abierto
            newState[menuName] = !prevState[menuName];
            return newState;
        });
    };

    // Cerrar todos los menús desplegables al hacer clic fuera
    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (!event.target.closest('.dropdown-navbar')) {
                setDropdownOpen({
                    usuarios: false,
                    permisos: false,
                    sistemas: false,
                    misSistemas: false,
                });
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);
        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
        };
    }, []);

    //Establecel el método para la validación del token
    const validateToken = async () => {
      //Llama al token de la sesión
      const token = localStorage.getItem('jwtToken');
      if (!token) {
            console.warn("NAVBAR: No hay token en localStorage, redirigiendo a login.");
            navigate('/');
            return false;
        }
      try{
        //llama a validateSession de apiservice para validar el token con la api
        const data = await validateSession(token);
        if (data.isSuccess) {
          console.log("Sessión Válida", data);
          return true;
        }
        else {
          console.error("Sesión caducada");
          localStorage.removeItem('jwtToken');
          navigate('/');
          return false;
        }
      }catch (err) {
          console.error("Sesión caducada");
          localStorage.removeItem('jwtToken');
          navigate('/');
          return false;
      }
      };

      
    //Establece la funcionalidad para que cada botón envíe a la correspondiente página
    const handleNavLinkClick = async (e, path) => {
      e.preventDefault();
        const isValid = await validateToken();
        if(isValid){
          navigate(path);
          setDropdownOpen({
                usuarios: false,
                permisos: false,
                sistemas: false,
                misSistemas: false,
            });
        }
    }
    //Establece el metodo para cerrar sesión
    const handleNavCloseSession = async (e) => {
      e.preventDefault();
      //Elimina el token de la sesión
      localStorage.removeItem('jwtToken');
      //Elimina el id de usuario de la sesión 
      localStorage.removeItem('userId');
      //Envía al usuario al login
      navigate('/');
    }

    //Establece el metodo que da funcionalidad al botón mis sistemas 
    //Este método redigirge al usuario al link del sistema al que tiene permiso
    const handleSystemClick = async (e, link) => {
        e.preventDefault(); 
        console.log("NAVBAR: Intentando abrir link:", link); 
        //Evalua el token
        const isValid = await validateToken();
        const token = localStorage.getItem('jwtToken'); // Obtiene el token nuevamente para pasarlo 
        //Evalua el link de redirección
        if (isValid && link && token) {
          // Construye la URL del sistema, añadiendo el token como un parámetro de consulta.
            // Es crucial que el sistema de destino sepa cómo leer este parámetro (e.g., 'token' o 'jwt').
            const urlWithToken = `${link}?t=${token}`; 
          //Redirige al usuario al sistema en otra pestaña
            window.open(urlWithToken, '_blank'); 
            setDropdownOpen(prevState => ({
                ...prevState,
                misSistemas: false
            }));
        } else if (!isValid) {
          //Si no es válido el link del sistema, notifica al usuario
            console.warn("NAVBAR: Token inválido, no se puede abrir el sistema.");
            navigate('/'); 
        } else {
            console.warn("NAVBAR: Link del sistema no proporcionado.");
        }
    };

    useEffect(() => {
        console.log("NAVBAR_RENDER: 'userSystems' del Contexto para renderizado:", userSystems); 
    }, [userSystems]);


    return(
      <header className="NV-navbar">
        {/*Establece el checkbox para el responsive  */}
        <input type="checkbox" id="NV-check" />
        <label htmlFor="NV-check" className="NV-mostrar-menu">
          <i className="fas fa-bars"></i>
        </label>
          {/*Establece  menu principal del navbar */}
            <div className="NV-menu-center-wrapper"> 
              {/*Pertenece al responsive para esconder los botones que solo aparecen en pantallas de celular */}
              <label htmlFor="NV-check" className="NV-esconder-menu">
                <i className="fas fa-times"></i>
              </label>
              {/*Establece el menú de enlaces*/}
            <nav className="NV-menu">
              {/*Establece la lista donde se encuentran las redirecciones */}
              <ul className="NV-list">
                <li className={`NV-dropdown-navbar ${dropdownOpen.usuarios ? 'open' : ''}`}>
                  {/*Establece las redireccions de los botónes de usuarios */}
                  <Link to="#" onClick={() => toggleDropdown('usuarios')}>Usuarios</Link>
                  {/*Establece la lista de las redirecciones relacionadas con el usuario */}
                  <ul className="NV-submenu">
                    {/*Establecen los componentes de la lista */}
                    <li className="label" key="usuarios-registrar"><Link to="/home/usuarios/registrar" onClick={(e) => handleNavLinkClick(e, '/home/usuarios/registrar')}>Registrar usuario.</Link></li>
                    <li className="label" key="usuarios-buscar"><Link to="/home/usuarios/buscar" onClick={(e) => handleNavLinkClick(e, '/home/usuarios/buscar')}>Buscar usuario.</Link></li>
                    <li className="label" key="usuarios-modificar"><Link to="/home/usuarios/modificar" onClick={(e) => handleNavLinkClick(e, '/home/usuarios/modificar')}>Modificar usuario.</Link></li>
                    <li className="label" key="usuarios-eliminar"><Link to="/home/usuarios/eliminar"onClick={(e) => handleNavLinkClick(e, '/home/usuarios/eliminar')}>Eliminar usuario.</Link></li>
                  </ul>
                </li>
                <li className={`NV-dropdown-navbar ${dropdownOpen.permisos ? 'open' : ''}`}>
                  {/*Establece las redirecciones de los botones de permisos */}
                  <Link to="#" onClick={() => toggleDropdown('permisos')}>Permisos</Link>
                  {/*Establece la lista de las redirecciones relacionadas con permisos */}
                  <ul className="NV-submenu">
                    {/*Establece los componentes de la lista */}
                    <li className="label" key="permisos-registrar"><Link to="/home/permiso/registrar" onClick={(e) => handleNavLinkClick(e, '/home/permiso/registrar')}>Registrar permiso.</Link></li>
                    <li className="label" key="permisos-buscar"><Link to="/home/permiso/buscar" onClick={(e) => handleNavLinkClick(e, '/home/permiso/buscar')}>Buscar permiso.</Link></li>
                    <li className="label" key="permisos-modificar"><Link to="/home/permiso/modificar" onClick={(e) => handleNavLinkClick(e, '/home/permiso/modificar')}>Modificar permiso.</Link></li>
                    <li className="label" key="permisos-eliminar"><Link to="/home/permiso/eliminar" onClick={(e) => handleNavLinkClick(e, '/home/permiso/eliminar')}>Eliminar permiso.</Link></li>
                    <li className="label" key="permisos-asignar"><Link to="/home/permiso/asignar" onClick={(e) => handleNavLinkClick(e, '/home/permiso/asignar')}>Asignar permiso.</Link></li>
                    <li className="label" key="permisos-remover"><Link to="/home/permiso/remover" onClick={(e) => handleNavLinkClick(e, '/home/permiso/remover')}>Remover permiso.</Link></li>
                  </ul>
                </li>
                <li className={`NV-dropdown-navbar ${dropdownOpen.sistemas ? 'open' : ''}`}>
                  {/*Establece las redirecciones de los bótones de sistemas */}
                  <Link to="#" onClick={() => toggleDropdown('sistemas')}>Sistemas</Link>
                  {/*Establece la lista de las redirecciones relacionadas con sistemas */}
                  <ul className="NV-submenu">
                    {/*Establece los componentes de la lista */}
                    <li className="slice" key="sistemas-registrar"><Link to="/home/sistema/registrar" onClick={(e) => handleNavLinkClick(e, '/home/sistema/registrar')}>Registrar sistema</Link></li>
                    <li className="slice" key="sistemas-buscar"><Link to="/home/sistema/buscar" onClick={(e) => handleNavLinkClick(e, '/home/sistema/buscar')}>Buscar Sistema</Link></li>
                    <li className="slice" key="sistemas-modificar"><Link to="/home/sistema/modificar" onClick={(e) => handleNavLinkClick(e, '/home/sistema/modificar')}>Modificar Sistema</Link></li>
                    <li className="slice" key="sistemas-eliminar"><Link to="/home/sistema/eliminar" onClick={(e) => handleNavLinkClick(e, '/home/sistema/eliminar')}>Eliminar Sistema</Link></li>
                  </ul>
                </li>
                <li className={`NV-dropdown-navbar ${dropdownOpen.misSistemas ? 'open' : ''}`}>
                  {/*Establece las redirecciones del botón mis sistemas. */}
                  <Link to="#" onClick={() => toggleDropdown('misSistemas')}>Mis Sistemas</Link>
                  {/*Establece la lista de las redirecciones relacionadas con los sistemas a los que tiene acceso el usuario */}
                  <ul className="NV-submenu">
                    {/*Evalúa si hay al menos un sistema al que el usuario tiene permiso */}
                    {userSystems.length > 0 ? (
                        //carga los sistemas 
                        userSystems.map((system) => (
                          //Establece como identificador el id del sistema, como label el nombre del sistema y como valor el link del sistema
                            <li className="label" key={system.idSystem}>
                                
                                <Link to="#" onClick={(e) => handleSystemClick(e, system.linkSystems)}>
                                    {system.nameSystem} 
                                </Link>
                            </li>
                        ))
                    ) : (
                        <li className="label" key="no-systems-available">No hay sistemas disponibles</li> 
                    )}
                  </ul>
                </li>
                
              </ul>
            </nav>
            </div>
            {/*Establece la funcionalidad del botón Salir, redirige a login */}
                  <Link to="/home" className="NV-logo-link" onClick={(e) => handleNavCloseSession(e)}> 
                    <button className="NV-logo-button">
                      <div className="NV-logo-titulo">
                        <h1>SALIR</h1>
                      </div>
                    </button>
                  </Link>
            {/*Establece que el botón CEA redirige al lobby */}
            <Link to="/home" className="NV-logo-link logo-right" onClick={(e) => handleNavLinkClick(e, '/home')}> 
              <button className="NV-logo-button">
                <div className="NV-logo-titulo">
                  <h1>CEA</h1>
                </div>
              </button>
            </Link>
            
      </header>
    );
}
export default Navbar;