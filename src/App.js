
import React, { useEffect } from "react"; 
import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
//Llama los estilos de app 
import './App.css';
//Llama todas las páginas
import Login from './Pages/Login/Js/Login';
import Lobby from './Pages/Lobby/Js/Lobby';
import Navbar from './Pages/Navbar/Js/Navbar';
import Registrar_usuario from './Pages/Usuarios/Registrar/Js/Registrar_usuario';
import Buscar_usuario from './Pages/Usuarios/Buscar/Js/Buscar_usuario';
import Modificar_usuario from './Pages/Usuarios/Modificar/Js/Modificar_usuario';
import Eliminar_usuario from './Pages/Usuarios/Eliminar/Js/Eliminar-usuario';
import Registrar_permiso from './Pages/Permisos/Registrar/Js/Registrar_permiso';
import Buscar_permiso from './Pages/Permisos/Buscar/Js/Buscar_permiso';
import Modificar_permiso from './Pages/Permisos/Modificar/Js/Modificar_permiso';
import Eliminar_permiso from './Pages/Permisos/Eliminar/Js/Eliminar_permiso';
import Asignar_permiso from './Pages/Permisos/Asignar/Js/Asignar_permiso';
import Remover_permiso from './Pages/Permisos/Remover/Js/Remover_permiso';
import RecuperarPass from './Pages/Usuarios/recuperar_pass/Js/recuperar_pass';
import PrivateRoute from "./PrivateRoute";
import NavBarCommon from "./Pages/NavBarCommon/Js/NavBarCommon";
import Registrar_sistema from "./Pages/Sistemas/Registrar/Js/Registrar_sistema";
import Buscar_sistema from "./Pages/Sistemas/Buscar/Js/Buscar_sistema";
import Modificar_sistema from "./Pages/Sistemas/Modificar/Js/Modificar_sistema";
import Eliminar_sistema from "./Pages/Sistemas/Eliminar/Js/Eliminar_sistema";
import Validate_Email from "./Pages/Validations/ValidateEmail/Js/Validate_Email";
import ForgotPassword from "./Pages/Validations/ForgotPassword/Js/ForgotPassword";
//Importa el estilo de letras Metropolis 
import './assets/fonts/fonts.css';

//Establece el home del sistema, uniendo NavBar con lobby 
function HomeLayout() {
  const idroluser = localStorage.getItem('idRol');
  //Si el usuario es común usa el navbarCommon, si el usuario es administrador usa navbar
  if(idroluser == 2){
    return (
        <>
          <NavBarCommon /> 
          <div className="content-area"> 
            <Outlet /> 
          </div>
        </>
      );
  } else {
  return (
    <>
      <Navbar /> 
      <div className="content-area"> 
        <Outlet /> 
      </div>
    </>
  );
  }
}



function App() {
  // Establece las imagenes que serán mostradas en el login
  const backgroundImages = [
    '/EPAOH-IMAGES/1.png',
    '/EPAOH-IMAGES/2.png',
    '/EPAOH-IMAGES/3.png',
    '/EPAOH-IMAGES/4.png',
    '/EPAOH-IMAGES/6.png',
    '/EPAOH-IMAGES/7.png',
    '/EPAOH-IMAGES/8.png',
    '/EPAOH-IMAGES/9.png',
    '/EPAOH-IMAGES/10.png',
  ];

  //Establece la funcionalidad para mostrar aleatoriamente las imagenes en el login
  useEffect(() => {
    //Selecciona un numero random basado en la cantidad de imagenes que haya
    const randomIndex = Math.floor(Math.random() * backgroundImages.length);
    //Selecciona la imagen basado en el número random elegido
    const selectedImage = backgroundImages[randomIndex];

    //Establece la dirección de la imagen
    document.body.style.backgroundImage = `url('${selectedImage}')`;
    //Establece que la imagen se acople al espacio
    document.body.style.backgroundSize = 'cover';
    //Establece que la imagen se muestre desde el centro de la pantalla 
    document.body.style.backgroundPosition = 'center';
    //Establece que la imagen seleccionada no se repita
    document.body.style.backgroundRepeat = 'no-repeat';
    //Establece que la imagen seleccionada se mantenga fija en la pantalla 
    document.body.style.backgroundAttachment = 'fixed';

    return () => {
      document.body.style.backgroundImage = '';
      document.body.style.backgroundSize = '';
      document.body.style.backgroundPosition = '';
      document.body.style.backgroundRepeat = '';
      document.body.style.backgroundAttachment = '';
    };
  }, []);

  return (
      <div className="container">
        <Routes>
          //Establece el login fuera de las rutas protegidas
          <Route path="/" element={<Login />} /> 
          
          //Establece que todas las rutas dentro de PrivateRoute deben de estar autorizadas por token
          <Route element={<PrivateRoute />}> 
                <Route path="/usuarios/recuperar_pass" element={<RecuperarPass />} />
                <Route path="/validations/Validate_Email" element={<Validate_Email/>} />
                <Route path="/validations/ForgotPassword" element={<ForgotPassword/>} />
                //Establece que el complemento del navbar en HomeLayout sea lobby
                <Route path="/home" element={<HomeLayout />}>
                  <Route index element={<Lobby />} />
                  //Establece las demás rutas
                  <Route path="usuarios/registrar" element={<Registrar_usuario />} />
                  <Route path="usuarios/buscar" element={<Buscar_usuario />} />
                  <Route path="usuarios/modificar" element={<Modificar_usuario />} />
                  <Route path="usuarios/eliminar" element={<Eliminar_usuario />} />
                  <Route path="permiso/registrar" element={<Registrar_permiso />} />
                  <Route path="permiso/buscar" element={<Buscar_permiso />} />
                  <Route path="permiso/modificar" element={<Modificar_permiso />} />
                  <Route path="permiso/eliminar" element={<Eliminar_permiso />} />
                  <Route path="permiso/asignar" element={<Asignar_permiso />} />
                  <Route path="permiso/remover" element={<Remover_permiso />} />
                  <Route path="sistema/registrar" element={<Registrar_sistema/>}/>
                  <Route path="sistema/buscar" element={<Buscar_sistema/>}/>
                  <Route path="sistema/modificar" element={<Modificar_sistema/>}/>
                  <Route path="sistema/eliminar" element={<Eliminar_sistema/>}/>
                </Route>
              </Route>
        </Routes>
      </div>
  );
}

export default App;

