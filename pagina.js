// ===== UTILIDADES =====
function guardarEnStorage(clave, valor) {
    try {
        localStorage.setItem(clave, JSON.stringify(valor));
    } catch (error) {
        console.error("No se pudo guardar en localStorage:", error);
    }
}

function leerDeStorage(clave, defecto) {
    try {
        const guardado = localStorage.getItem(clave);
        return guardado === null ? defecto : JSON.parse(guardado);
    } catch (error) {
        return defecto;
    }
}

function normalizar(texto) {
    return texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

// ===== MODO OSCURO =====
const btnTema = document.getElementById("btn-tema");

function aplicarTema(tema) {
    const esOscuro = tema === "oscuro";
    document.body.classList.toggle("oscuro", esOscuro);
    btnTema.textContent = esOscuro ? "Modo claro" : "Modo oscuro";
}

aplicarTema(leerDeStorage("tema", "claro"));

btnTema.addEventListener("click", function () {
    const nuevoTema = document.body.classList.contains("oscuro") ? "claro" : "oscuro";
    aplicarTema(nuevoTema);
    guardarEnStorage("tema", nuevoTema);
});

// ===== MENSAJE DE BIENVENIDA =====
const bienvenida = document.createElement("p");
bienvenida.textContent = "Bienvenidos a mi página sobre la Fórmula 1";
document.querySelector("header h1").after(bienvenida);

// ===== SECCIONES RESALTADAS =====
const secciones = document.querySelectorAll("section");

secciones.forEach(function (seccion) {
    seccion.addEventListener("click", function (evento) {
        if (evento.target.closest("input, textarea, button, a, label")) return;
        seccion.classList.toggle("seleccionada");
    });
});

// ===== CONTADOR DE ME GUSTA =====
const btnLike = document.getElementById("btn-like");
const contador = document.getElementById("contador");
let likes = leerDeStorage("likes", 0);
contador.textContent = likes;

btnLike.addEventListener("click", function () {
    likes++;
    contador.textContent = likes;
    guardarEnStorage("likes", likes);
});

// ===== FECHA Y HORA =====
const fecha = document.getElementById("fecha");

function mostrarFecha() {
    const ahora = new Date();
    const dia = ahora.toLocaleDateString("es-UY", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });
    fecha.textContent = "Hoy es " + dia + " - " + ahora.toLocaleTimeString("es-UY");
}

mostrarFecha();
setInterval(mostrarFecha, 1000);

// ===== FORMULARIO: VALIDACIÓN EN JS =====
const formContacto = document.getElementById("form-contacto");
const divErrores = document.getElementById("errores");
const camposContacto = ["nombre", "correo", "mensaje"];

const reglas = {
    nombre: {
        esValido: (valor) => valor.trim().length >= 3,
        mensaje: "El nombre debe tener al menos 3 caracteres."
    },
    correo: {
        esValido: (valor) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor.trim()),
        mensaje: "El correo no tiene un formato válido."
    },
    mensaje: {
        esValido: (valor) => valor.trim().length >= 10,
        mensaje: "El mensaje debe tener al menos 10 caracteres."
    }
};

function validarCampo(campo) {
    const valido = reglas[campo.name].esValido(campo.value);
    campo.classList.toggle("error", !valido);
    return valido;
}

function mostrarErroresCliente() {
    divErrores.replaceChildren();
    const conError = camposContacto
        .map((nombre) => formContacto.elements[nombre])
        .filter((campo) => campo.classList.contains("error"));
    if (conError.length === 0) return;

    const ul = document.createElement("ul");
    conError.forEach(function (campo) {
        const li = document.createElement("li");
        li.textContent = reglas[campo.name].mensaje;
        ul.append(li);
    });
    divErrores.append(ul);
}

// ===== AJAX FORMULARIO CON PHP =====
function mostrarEstadoFormulario(texto, tipo) {
    divErrores.replaceChildren();
    const p = document.createElement("p");
    p.className = tipo;
    p.textContent = texto;
    divErrores.append(p);
}

function marcarCamposInvalidos(errores) {
    camposContacto.forEach(function (nombre) {
        formContacto.elements[nombre].classList.toggle("error", nombre in errores);
    });
}

function mostrarErroresServidor(datos) {
    const errores = datos.errores || {};
    mostrarEstadoFormulario(datos.mensaje || "Ocurrió un error.", "error");

    const ul = document.createElement("ul");
    Object.values(errores).forEach(function (texto) {
        const li = document.createElement("li");
        li.textContent = texto;
        ul.append(li);
    });
    divErrores.append(ul);
    marcarCamposInvalidos(errores);
}

formContacto.addEventListener("submit", async function (evento) {
    evento.preventDefault();

    const resultados = camposContacto.map((nombre) => validarCampo(formContacto.elements[nombre]));
    if (!resultados.every(Boolean)) {
        mostrarErroresCliente();
        return;
    }

    const btnEnviar = formContacto.querySelector("button[type='submit']");
    btnEnviar.disabled = true;
    mostrarEstadoFormulario("Enviando...", "cargando");

    try {
        const respuesta = await fetch("php/procesar.php", {
            method: "POST",
            body: new FormData(formContacto)
        });
        const datos = await respuesta.json();

        if (datos.ok) {
            mostrarEstadoFormulario(datos.mensaje, "exito");
            marcarCamposInvalidos({});
            formContacto.reset();
        } else {
            mostrarErroresServidor(datos);
        }
    } catch (error) {
        mostrarEstadoFormulario("No se pudo conectar con el servidor: " + error.message, "error");
    } finally {
        btnEnviar.disabled = false;
    }
});

formContacto.addEventListener("input", function (evento) {
    if (evento.target.classList.contains("error")) {
        validarCampo(evento.target);
        mostrarErroresCliente();
    }
});

// ===== LISTA DINÁMICA =====
const formLista = document.getElementById("form-lista");
const inputItem = document.getElementById("input-item");
const listaItems = document.getElementById("lista-items");
let items = leerDeStorage("items", []);

function crearItem(item) {
    const li = document.createElement("li");

    const texto = document.createElement("span");
    texto.textContent = item.texto;

    const btnEliminar = document.createElement("button");
    btnEliminar.type = "button";
    btnEliminar.textContent = "✕";
    btnEliminar.setAttribute("aria-label", "Eliminar " + item.texto);
    btnEliminar.addEventListener("click", function () {
        li.remove();
        items = items.filter((otro) => otro.id !== item.id);
        guardarEnStorage("items", items);
    });

    li.append(texto, btnEliminar);
    return li;
}

items.forEach((item) => listaItems.append(crearItem(item)));

formLista.addEventListener("submit", function (evento) {
    evento.preventDefault();
    const textoNuevo = inputItem.value.trim();
    if (textoNuevo === "") return;

    const item = { id: Date.now(), texto: textoNuevo };
    items.push(item);
    listaItems.append(crearItem(item));
    guardarEnStorage("items", items);

    formLista.reset();
    inputItem.focus();
});

// ===== BUSCADOR =====
const buscador = document.getElementById("buscador");
const seccionGlosario = document.getElementById("glosario");
const sinResultados = document.getElementById("sin-resultados");

buscador.addEventListener("input", function () {
    const termino = normalizar(buscador.value.trim());
    let coincidencias = 0;

    seccionGlosario.querySelectorAll("article").forEach(function (articulo) {
        const titulo = normalizar(articulo.querySelector("h3").textContent);
        const visible = titulo.includes(termino);
        articulo.hidden = !visible;
        if (visible) coincidencias++;
    });

    sinResultados.hidden = coincidencias > 0;
});

// ===== API (FETCH) =====
const API_URL = "https://api.openf1.org/v1/drivers?session_key=latest";
const apiEstado = document.getElementById("api-estado");
const apiLista = document.getElementById("api-lista");
const btnRecargar = document.getElementById("btn-recargar");

async function cargarDatos() {
    apiEstado.textContent = "Cargando…";
    apiEstado.classList.remove("error");
    apiLista.replaceChildren();
    btnRecargar.disabled = true;

    try {
        const respuesta = await fetch(API_URL);
        if (!respuesta.ok) {
            throw new Error("Error HTTP " + respuesta.status);
        }
        const datos = await respuesta.json();

        if (!Array.isArray(datos) || datos.length === 0) {
            throw new Error("La API no devolvió resultados.");
        }

        const elegidos = [...datos].sort(() => Math.random() - 0.5).slice(0, 5);

        elegidos.forEach(function (piloto) {
            const li = document.createElement("li");
            li.textContent = piloto.full_name + " - " + piloto.team_name;
            apiLista.append(li);
        });
        apiEstado.textContent = "Pilotos de la última sesión registrada (OpenF1).";
    } catch (error) {
        apiEstado.textContent = "No se pudieron cargar los datos: " + error.message;
        apiEstado.classList.add("error");
    } finally {
        btnRecargar.disabled = false;
    }
}

btnRecargar.addEventListener("click", cargarDatos);
cargarDatos();

// ===== AJAX: DATOS CURIOSOS DESDE PHP =====
const curiososEstado = document.getElementById("curiosos-estado");
const curiososLista = document.getElementById("curiosos-lista");
const btnCuriosos = document.getElementById("btn-curiosos");

async function cargarCuriosos() {
    curiososEstado.textContent = "Cargando…";
    curiososEstado.classList.remove("error");
    curiososLista.replaceChildren();
    btnCuriosos.disabled = true;

    try {
        const respuesta = await fetch("php/datos.php");
        if (!respuesta.ok) {
            throw new Error("Error HTTP " + respuesta.status);
        }
        const datos = await respuesta.json();

        datos.datos.forEach(function (texto) {
            const li = document.createElement("li");
            li.textContent = texto;
            curiososLista.append(li);
        });
        curiososEstado.textContent = "Datos recibidos desde el servidor.";
    } catch (error) {
        curiososEstado.textContent = "No se pudieron cargar los datos: " + error.message;
        curiososEstado.classList.add("error");
    } finally {
        btnCuriosos.disabled = false;
    }
}

btnCuriosos.addEventListener("click", cargarCuriosos);
cargarCuriosos();

// ===== VOLVER ARRIBA =====
const btnSubir = document.getElementById("btn-subir");

window.addEventListener("scroll", function () {
    btnSubir.hidden = window.scrollY <= 300;
});

btnSubir.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
});