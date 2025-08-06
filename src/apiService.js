const API_BASE_URL = 'Dirección de la api'; 
/**
 * 
 * @param {string} endpoint 
 * @param {object} options 
 * @returns {Promise<object>} 
 * @throws {Error}
 */
const callApi = async (endpoint, options = {}) => {
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, options);

        const contentType = response.headers.get("content-type");

        let data;

        if (contentType && contentType.includes("application/json")) {
            data = await response.json().catch(err => {
                console.error(`Error parsing JSON response from ${endpoint}:`, err);
                return { isSuccess: false, message: 'Respuesta no JSON válida del servidor.' };
            });

        } else {
            
            const textResponse = await response.text();
            console.warn(`Response from ${endpoint} was not JSON. Status: ${response.status}. Text:`, textResponse.substring(0, 200));
            if (!response.ok) {
                 return { isSuccess: false, message: `Respuesta no JSON y error ${response.status}: ${textResponse.substring(0, 100)}...` };
            }

            data = { isSuccess: true, message: 'Solicitud exitosa sin contenido JSON.' };
        }


        if (!response.ok) {
            const errorMessage = data.message || `Error del servidor: ${response.status} - ${response.statusText}`;
            const error = new Error(errorMessage);
            error.responseStatus = response.status;
            error.responseData = data; 
            throw error;
        }

        return data; 

    } catch (error) {

        console.error(`Error en callApi para ${endpoint}:`, error);
        throw error;
        
    }
};

/**

 * @param {string} username
 * @param {string} password
 * @returns {Promise<object>} 
 */
export const loginUser = async (username, password) => {
    const options = {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            usuario: username,
            clave: password 
        })
    };
    const data = await callApi('/api/Acceso/Login', options);
    return data;
};

/**
 * 
 * @param {string} userId 
 * @param {string} token 
 * @param {string} newLastLogin 
 * @returns {Promise<object>} 
 */
export const updateLastLogin = async (userId, token, newLastLogin) => {
    const options = {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newLastLogin)
    };
    const data = await callApi(`/api/User/update/${userId}/lastlogin`, options);
    return data;
};

/** 
 * @param {string} token 
*/

export const validateSession = async (token) => {
    const options = {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
        }
    };
    const data = await callApi(`/api/Validation/Validate`, options);
    return data;
}

/**
 * @param {string} nameUser
 * @param {string} emailUser
 * @param {string} passUser 
 * @param {number} IdRolUser
 * @param {string} token 
 */

export const registerUser = async (nameUser, emailUser, passUser, IdRolUser, token) => {
    const newUser = {
        idUser: 0,
        nameUser: nameUser,
        emailUser: emailUser,
        passUser: passUser,
        idUsersRolUser: IdRolUser,
        isActive: true,
        lastLogin: null, 
        unActiveDate: null
    };

    const options = {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newUser)
    };

    const data = await callApi(`/api/User/register`, options);
    return data;
}

/**
 * @param {string} token 
 * @returns {Promise<object>} -
 * @throws {Error} -
 */
export const listUsers = async (token) => {
    const options = {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
        },
    };
    const data = await callApi('/api/User/ListUsers', options);
    return data;
};

/**
 * @param {string} IdUser
 * @param {string} nameUser
 * @param {string} emailUser
 * @param {number} IdRolUser
 * @param {string} token 
 */

export const modifyUser = async (IdUser, nameUser, emailUser, IdRolUser, token) => {
    const newUser = {
        IdUser: IdUser,
        nameUser: nameUser,
        emailUser: emailUser,
        idUsersRolUser: IdRolUser,
    };

    const options = {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(newUser)
    };

    const data = await callApi(`/api/User/update/${IdUser}`, options);
    return data;
}

/**
 * @param {string} IdUser
 * @param {string} token 
 */

export const deleteUser = async (IdUser, token) => {
    const options = {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
        },
    };

    const data = await callApi(`/api/User/DeleteUser/${IdUser}`, options);
    return data;
}

/**
 * @param {string} codePermission
 * @param {number} idSystemPermission
 * @param {string} token
 */


export const registerPermission = async (codePermission, idSystemPermission, token) => {
    const newPermission = {
        idPermission: 0,
        codePermission: codePermission,
        idSystemPermission: idSystemPermission,
        nameSystem: "string"
    };
    
    const options = {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
        },body: JSON.stringify(newPermission)
    };

    const data = await callApi(`/api/Permission/register`, options);
    return data;
}

/**
 * @param {string} token 
 * @returns {Promise<object>} -
 * @throws {Error} -
 */
export const listPermission = async (token) => {
    const options = {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
        },
    };
    const data = await callApi(`/api/Permission/ListPermissions`, options);
    return data;
};

/**
 * @param {number} IdPermission
 * @param {string} codePermission
 * @param {number} idSystemPermission
 * @param {string} token
 */

export const updatePermission = async (IdPermission, codePermission, idSystemPermission, token) => {
    const newPermission = {
        idPermission: IdPermission,
        codePermission: codePermission,
        idSystemPermission: idSystemPermission,
        nameSystem: "string"
    };

    const options = {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
        },body: JSON.stringify(newPermission)
    };
    const data = await callApi(`/api/Permission/update/${IdPermission}`, options);
    return data;
}

/**
 * @param {number} IdPermission
 * @param {string} token
 */

export const deletePermission = async (IdPermission, token) => {
    const options = {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
        },
    };
    const data = await callApi(`/api/Permission/delete/${IdPermission}`, options);
    return data;
}

/**
 * @param {string} token 
 * @returns {Promise<object>} -
 * @throws {Error} -
 */
export const listSystems = async (token) => {
    const options = {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
        },
    };
    const data = await callApi(`/api/Systems/ListSystems`, options);
    return data;
};



 /**
 * @typedef {object} PermisoAsignacion
 * @property {number} IdPermissionGrantedUser
 * @property {number} IdPermissionGrantedPermission
 */

/**
 * @param {PermisoAsignacion[]} asignaciones
 * @param {string} token
 * @returns {Promise<object>} 
 * @throws {Error} 
 */

export const assignPermissions = async (asignaciones, token) => {
    const options = {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(asignaciones)
    };
    const data = await callApi('/api/Permission/assignPermissions', options);
    return data;
};
 
/**
 * @param {string} token 
 * @param {number} IdUser
 * @returns {Promise<object>} -
 * @throws {Error} -
 */
export const listPermissionsGranted = async (token, IdUser) => {
    const options = {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
        },
    };
    const data = await callApi(`/api/Permission/ListUserPermissions/${IdUser}`, options);
    return data;
};

/**
 * @param {number[]} permissionGrantedIds
 * @param {string} token
 * @returns {Promise<object>} 
 * @throws {Error} 
 */

export const removePermissionsGranted = async (permissionGrantedIds, token) => {
    const options = {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ permissionGrantedIds: permissionGrantedIds })
    };
    const data = await callApi('/api/Permission/removePermissionsGranted', options);
    return data;
};

/**
 * @param {string} nameSystem
 * @param {string} linkSystem
 * @param {string} token
 */

export const RegisterSystem = async (nameSystem, linkSystem, token) => {
    const newSystem = {
        "idSystem": 0,
        "nameSystem": nameSystem,
        "linkSystems": linkSystem
    }
    const options = {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newSystem)
    };
    const data = await callApi('/api/Systems/register', options);
    return data;
}

/**
 * @param {number} idSystem
 * @param {string} nameSystem
 * @param {string} linkSystem
 * @param {string} token
 */

export const modifySystem = async (idSystem, nameSystem, linkSystem, token) => {
    const newSystem = {
        "idSystem": idSystem,
        "nameSystem": nameSystem,
        "linkSystems": linkSystem
    }
    const options = {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newSystem)
    }
        const data = await callApi(`/api/Systems/update/${idSystem}`, options);
        return data;
}

/**
 * @param {number} idSystem
 * @param {string} token
 */

export const deleteSystem = async (idSystem, token) => {
    const options = {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
    }

    const data = await callApi(`/api/Systems/delete/${idSystem}`, options);
    return data;
}

/**
 * @param {string} token 
 * @param {number} IdUser
 * @returns {Promise<object>} -
 * @throws {Error} -
 */
export const listPermissionsAccess = async (token, IdUser) => {
    const options = {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
        },
    };
    const data = await callApi(`/api/Acceso/ListUserPermissions/${IdUser}`, options);
    return data;
};

/**
 * @param {string} value
 * @param {string} token
 */
export const SendEmailValidation = async (value, token) => {
    const emailDTO = {
        "value": value
    }
    const options ={
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
        },body: JSON.stringify(emailDTO)
    };
    const data = await callApi('/api/VerifyEmail/SendVerificationCode', options);
    return data;
}

/**
 * @param {number} id
 * @param {string} token
 */
export const validateEmailState = async (id, token) => {
    const options = {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
        },
    };
    const data = await callApi(`/api/User/get/${id}`, options);
    return data;
}

/**
 * @param {string} code
 * @param {number} userId
 * @param {string} token
 */
export const validateEmailCode = async (code, userId, token) => {
    const newVerifyCode = {
        "userId": userId,
        "code": code
    }
    const options = {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
        },body: JSON.stringify(newVerifyCode)
    };
    const data = await callApi('/api/VerifyEmail/VerifyVerificationCode', options);
    return data;
}

/**
 * @param {number} userId
 * @param {boolean} emailstate
 * @param {string} token
 */
export const updateEmailState = async (userId, emailstate, token) => {
    const newEmailState = {
        "userId": userId,
        "emailstate": emailstate
    }
    const options ={
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
        },body: JSON.stringify(newEmailState)
    };
    const data = await callApi('/api/User/updateEmailState', options);
    return data;
}

/**
 * @param {string} vaulue
 * @param {string} token 
 */

export const SendDynamicPass = async (value, token) => {
    const newEmailsDTO = {
        "value": value
    }
    const options ={
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
        },body: JSON.stringify(newEmailsDTO)
    };
    const data = await callApi('/api/Validate/SendVerificationCode', options);
    return data;
}

/**
 * @param {string} value
 * @param {code} code
 */
export const ValidateDynamicPass = async (value, code) => {
    const newVerifyCode = {
        "value":value,
        "code":code
    }
    const options ={
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },body: JSON.stringify(newVerifyCode)
    };
    const data = await callApi('/api/Validate/VerifyVerificationCode', options);
    return data;
} 

/**
 * @param {number} userId
 * @param {string} pass
 * @param {string} token
 */
export const updatePass = async (userId, pass, token) => {
    const newUpdatePass ={
        "userId":userId,
        "password":pass
    }
    const options ={
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
        },body: JSON.stringify(newUpdatePass)
    };
    const data = await callApi('/api/User/updatePass', options);
    return data;
}

/**
 * @param {string} emailUser
 */
export const validateUser = async (emailUser) => {
    const newEmailDTO = {
        "value": emailUser
    }
    const options ={
        method: 'POST',
        headers: {
            'Content-Type': 'application/json' 
        },body: JSON.stringify(newEmailDTO)
    };
    const data = await callApi('/api/Acceso/RestorePassword', options);
    return data;
}

/**
 * @param {string} emailUser
 */
export const sendRestoreCode = async (emailUser) => {
    const newEmailsDTO = {
        "value": emailUser
    }
    const options ={
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },body: JSON.stringify(newEmailsDTO)
    };
    const data = await callApi('/api/RestorePassword/SendVerificationCode', options);
    return data;
}

/**
 * @param {number} userId
 * @param {string} code
 * @param {string} token
 */
export const ValidateRestoreCode = async (userId, code, token) => {
    const newVerifyCode = {
        "userId":userId,
        "code":code
    }
    const options ={
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },body: JSON.stringify(newVerifyCode)
    };
    const data = await callApi('/api/RestorePassword/VerifyVerificationCode', options);
    return data;
} 