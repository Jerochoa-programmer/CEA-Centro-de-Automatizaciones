# CEA

Centro de automatizaciones es un software desarrollado en el framwork React que tiene como finalidad centralizar la redirección de automatizaciones.

## ¿Cómo funciona?

El sistema cuenta con dos roles de usuario, administrador y común. El rol administrador puede registrar los demás usuarios en el sistema, registrar los sistemas y permisos. El sistema permite agregar sistemas registrando su nombre y su link, adicional a eso permite generar permisos, los permisos tienen asociado un sistema y pueden ser asignados y removidos de los usuarios. Los usuarios (de cualquier rol) podrán acceder únicamente a los sistemas asociados a los permisos que tenga el usuario.

## Validación

El sistema realiza la validación del correo electrónico al momento de registrar el usuario. Se envía un correo electrónico con un código de validación que será solicitado al momento del usuario entrar al sistema y tendrá un tiempo de validez predefinido

## Recuperación de contraseña

El sistema tiene dos caminos para la recuperación de contraseña. El primero es desde la página principal donde permite, por medio del usuario de ingreso o correo generar un mail de recuperación, en este correo será enviado un código de 6 digitos con tiempo de expiración predefinido que será solicitado por el sistema para generar el cambio de contraseña.

La segunda forma es a través del usuario administrador, este podrá (en el módulo 'modificar usuario') generar una clave dinámica que será enviada al correo del usuario. Al momento en que se haga un ingreso al sistema con la clave dinámica el sistema permitirá al usuario cambiar la contraseña.

## Centralización

El sistema permite agregar casi cualquier desarrollo aparte pasando el token de sesión a todos los sistemas, permitiendo así que no se tengan que generar nuevos tokens en las APIs de los sistemas sino más bien, generando desarrollos independientes.

## API

La api de este sistema se encuentra en este mismo perfil.

## Desarrollo

El desarrollo de este aplicativo se hizo con React y Js.
