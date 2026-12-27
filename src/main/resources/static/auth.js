// JavaScript común de las pantallas de login y registro.
const formLogin = document.getElementById("formLogin");
const formRegistro = document.getElementById("formRegistro");
const mensaje = document.getElementById("mensaje");

function mostrarMensaje(texto, error = false) {
    mensaje.textContent = texto;
    mensaje.classList.toggle("error", error);
}

async function obtenerCsrf() {
    const respuesta = await fetch("/csrf");

    if (respuesta.redirected || !respuesta.ok) {
        throw new Error("No se pudo obtener el token de seguridad.");
    }

    const csrf = await respuesta.json();
    if (!csrf.token || !csrf.headerName || !csrf.parameterName) {
        throw new Error("Falta el token CSRF.");
    }
    return csrf;
}

if (formLogin) {
    const parametros = new URLSearchParams(window.location.search);

    if (parametros.has("error")) {
        mostrarMensaje("Correo o contraseña incorrectos, o cuenta desactivada.", true);
    } else if (parametros.has("logout")) {
        mostrarMensaje("Has cerrado sesión correctamente.");
    } else if (parametros.has("registro")) {
        mostrarMensaje("Cuenta creada. Ya puedes iniciar sesión.");
    }

    formLogin.addEventListener("submit", async evento => {
        evento.preventDefault();
        if (!formLogin.reportValidity()) return;

        const boton = formLogin.querySelector("button");
        boton.disabled = true;

        try {
            const csrf = await obtenerCsrf();
            const campo = document.getElementById("csrfLogin");
            campo.name = csrf.parameterName;
            campo.value = csrf.token;

            // El formulario envía username, password y _csrf como
            // application/x-www-form-urlencoded a POST /login.
            formLogin.submit();
        } catch (error) {
            mostrarMensaje(error.message, true);
            boton.disabled = false;
        }
    });
}

if (formRegistro) {
    formRegistro.addEventListener("submit", async evento => {
        evento.preventDefault();
        if (!formRegistro.reportValidity()) return;

        const password = document.getElementById("password").value;
        const confirmar = document.getElementById("confirmarPassword").value;

        if (password !== confirmar) {
            mostrarMensaje("Las contraseñas no coinciden.", true);
            return;
        }

        if (new TextEncoder().encode(password).length > 72) {
            mostrarMensaje("La contraseña supera el tamaño admitido.", true);
            return;
        }

        const usuario = {
            nombreUsuario: document.getElementById("nombreUsuario").value.trim(),
            email: document.getElementById("email").value.trim(),
            password: password
        };

        if (!usuario.nombreUsuario) {
            mostrarMensaje("El nombre de usuario es obligatorio.", true);
            return;
        }

        const boton = formRegistro.querySelector("button");
        boton.disabled = true;

        try {
            const csrf = await obtenerCsrf();
            const respuesta = await fetch("/api/usuarios/registro", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    [csrf.headerName]: csrf.token
                },
                body: JSON.stringify(usuario)
            });

            if (respuesta.status === 409) {
                throw new Error("El correo o nombre de usuario ya está registrado.");
            }
            if (respuesta.status === 400) {
                throw new Error("Revisa los datos del registro.");
            }
            if (respuesta.redirected || respuesta.status !== 201) {
                throw new Error("No se pudo crear la cuenta.");
            }

            window.location.href = "/login.html?registro=ok";
        } catch (error) {
            mostrarMensaje(error.message, true);
        } finally {
            boton.disabled = false;
        }
    });
}