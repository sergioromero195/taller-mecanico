// Referencias al HTML y estado de la interfaz.
const formulario = document.getElementById("formCliente");
const botonGuardar = document.getElementById("guardarCliente");
const botonCancelar = document.getElementById("cancelarEdicion");
const tabla = document.getElementById("listaClientes");
const buscador = document.getElementById("buscador");
const mensaje = document.getElementById("mensaje");
const formLogout = document.getElementById("formLogout");

let clientes = [];
let idEditando = null;
let esAdmin = false;
let operacionEnCurso = false;

function mostrarMensaje(texto, error = false) {
    mensaje.textContent = texto;
    mensaje.classList.toggle("error", error);
}

function comprobarRespuesta(respuesta) {
    if (respuesta.redirected || respuesta.status === 401) {
        window.location.href = "/login.html";
        throw new Error("Tu sesión ha caducado.");
    }
    if (respuesta.status === 403) {
        throw new Error("Acceso denegado. Revisa tus permisos o tu sesión.");
    }
    if (respuesta.status === 404) {
        throw new Error("No se encontró el cliente.");
    }
    if (respuesta.status === 400) {
        throw new Error("Revisa los datos introducidos.");
    }
    if (respuesta.status === 409) {
        throw new Error("Los datos entran en conflicto con otro registro.");
    }
    if (!respuesta.ok) {
        throw new Error("Error HTTP " + respuesta.status);
    }
    return respuesta;
}

// Obtener un token antes de una operación que modifica datos.
async function obtenerCsrf() {
    const respuesta = comprobarRespuesta(await fetch("/csrf"));
    const csrf = await respuesta.json();

    if (!csrf.token || !csrf.headerName || !csrf.parameterName) {
        throw new Error("No se pudo obtener el token CSRF.");
    }
    return csrf;
}

async function enviarCliente(url, metodo, cliente) {
    const csrf = await obtenerCsrf();

    return comprobarRespuesta(await fetch(url, {
        method: metodo,
        headers: {
            "Content-Type": "application/json",
            [csrf.headerName]: csrf.token
        },
        body: JSON.stringify(cliente)
    }));
}

// Consultar al servidor qué usuario tiene iniciada la sesión.
async function cargarUsuario() {
    const respuesta = comprobarRespuesta(await fetch("/api/usuarios/me"));
    const usuario = await respuesta.json();

    esAdmin = usuario.admin;
    document.getElementById("usuarioActual").textContent =
        usuario.email + " · " + (esAdmin ? "ADMIN" : "EMPLEADO");
}

// GET: recuperar todos los clientes.
async function cargarClientes() {
    try {
        const respuesta = comprobarRespuesta(await fetch("/api/clientes"));
        clientes = await respuesta.json();
        pintarTabla();
    } catch (error) {
        mostrarMensaje("No se pudo actualizar la lista. " + error.message, true);
    }
}

// Convertir el array de clientes en filas de la tabla.
function pintarTabla() {
    tabla.replaceChildren();
    const texto = buscador.value.trim().toLowerCase();

    const filtrados = clientes.filter(cliente => {
        const campos = [
            cliente.id, cliente.nombre, cliente.apellidos,
            cliente.email, cliente.telefono
        ];
        return campos.some(campo =>
            String(campo ?? "").toLowerCase().includes(texto)
        );
    });

    if (filtrados.length === 0) {
        const fila = document.createElement("tr");
        const celda = document.createElement("td");
        celda.colSpan = 6;
        celda.textContent = "No hay clientes que mostrar.";
        fila.appendChild(celda);
        tabla.appendChild(fila);
        return;
    }

    for (const cliente of filtrados) {
        const fila = document.createElement("tr");
        const datos = [
            cliente.id,
            cliente.nombre,
            cliente.apellidos,
            cliente.email,
            cliente.telefono
        ];

        for (const dato of datos) {
            const celda = document.createElement("td");
            celda.textContent = dato ?? "";
            fila.appendChild(celda);
        }

        const celdaAcciones = document.createElement("td");
        const acciones = document.createElement("div");
        acciones.className = "acciones";

        const botonEditar = document.createElement("button");
        botonEditar.type = "button";
        botonEditar.textContent = "Editar";
        botonEditar.addEventListener("click", () => editarCliente(cliente.id));
        acciones.appendChild(botonEditar);

        if (esAdmin) {
            const botonEliminar = document.createElement("button");
            botonEliminar.type = "button";
            botonEliminar.className = "peligro";
            botonEliminar.textContent = "Eliminar";
            botonEliminar.addEventListener("click", () => eliminarCliente(cliente));
            acciones.appendChild(botonEliminar);
        }

        celdaAcciones.appendChild(acciones);
        fila.appendChild(celdaAcciones);
        tabla.appendChild(fila);
    }
}

buscador.addEventListener("input", pintarTabla);

// GET por ID: cargar los datos actuales del cliente en el formulario.
async function editarCliente(id) {
    if (operacionEnCurso) return;
    operacionEnCurso = true;

    try {
        const respuesta = comprobarRespuesta(await fetch("/api/clientes/" + id));
        const cliente = await respuesta.json();

        idEditando = cliente.id;
        document.getElementById("nombre").value = cliente.nombre;
        document.getElementById("apellidos").value = cliente.apellidos;
        document.getElementById("email").value = cliente.email ?? "";
        document.getElementById("telefono").value = cliente.telefono ?? "";

        document.getElementById("tituloFormulario").textContent = "Editar cliente";
        botonGuardar.textContent = "Guardar cambios";
        botonCancelar.hidden = false;
        mostrarMensaje("Editando al cliente " + cliente.id);
        formulario.scrollIntoView({ behavior: "smooth" });
        document.getElementById("nombre").focus();
    } catch (error) {
        mostrarMensaje(error.message, true);
    } finally {
        operacionEnCurso = false;
    }
}

function limpiarFormulario() {
    idEditando = null;
    formulario.reset();
    document.getElementById("tituloFormulario").textContent = "Registrar cliente";
    botonGuardar.textContent = "Guardar cliente";
    botonCancelar.hidden = true;
}

botonCancelar.addEventListener("click", () => {
    if (operacionEnCurso) return;
    limpiarFormulario();
    mostrarMensaje("Edición cancelada.");
});

// POST o PUT según estemos creando o editando un cliente.
formulario.addEventListener("submit", async evento => {
    evento.preventDefault();

    if (operacionEnCurso || !formulario.reportValidity()) return;

    const cliente = {
        nombre: document.getElementById("nombre").value.trim(),
        apellidos: document.getElementById("apellidos").value.trim(),
        email: document.getElementById("email").value.trim() || null,
        telefono: document.getElementById("telefono").value.trim() || null
    };

    if (!cliente.nombre || !cliente.apellidos) {
        mostrarMensaje("El nombre y los apellidos son obligatorios.", true);
        return;
    }

    operacionEnCurso = true;
    botonGuardar.disabled = true;

    const editando = idEditando !== null;
    const metodo = editando ? "PUT" : "POST";
    const url = editando ? "/api/clientes/" + idEditando : "/api/clientes";

    try {
        await enviarCliente(url, metodo, cliente);
        limpiarFormulario();
        mostrarMensaje(editando ? "Cliente actualizado." : "Cliente guardado.");
        await cargarClientes();
    } catch (error) {
        mostrarMensaje(error.message, true);
    } finally {
        operacionEnCurso = false;
        botonGuardar.disabled = false;
    }
});

// DELETE: solo se muestra al administrador. Spring verifica el permiso.
async function eliminarCliente(cliente) {
    if (!esAdmin || operacionEnCurso) return;

    if (!confirm("¿Eliminar a " + cliente.nombre + " " + cliente.apellidos + "?")) {
        return;
    }

    operacionEnCurso = true;

    try {
        const csrf = await obtenerCsrf();

        comprobarRespuesta(await fetch("/api/clientes/" + cliente.id, {
            method: "DELETE",
            headers: { [csrf.headerName]: csrf.token }
        }));

        if (idEditando === cliente.id) limpiarFormulario();
        mostrarMensaje("Cliente eliminado.");
        await cargarClientes();
    } catch (error) {
        mostrarMensaje(error.message, true);
    } finally {
        operacionEnCurso = false;
    }
}

// Cerrar la sesión a través del POST /logout de Spring Security.
formLogout.addEventListener("submit", async evento => {
    evento.preventDefault();
    if (operacionEnCurso) return;

    operacionEnCurso = true;
    const boton = formLogout.querySelector("button");
    boton.disabled = true;

    try {
        const csrf = await obtenerCsrf();
        const campo = document.getElementById("csrfLogout");
        campo.name = csrf.parameterName;
        campo.value = csrf.token;
        formLogout.submit();
    } catch (error) {
        mostrarMensaje(error.message, true);
        operacionEnCurso = false;
        boton.disabled = false;
    }
});

async function iniciar() {
    try {
        await cargarUsuario();
        await cargarClientes();
    } catch (error) {
        mostrarMensaje(error.message, true);
    }
}

iniciar();