const formulario = document.getElementById("FormularioCitas");
const tablaCitas = document.getElementById("tablaCitas");

let citas = [];
let contadorId = 1;

document.addEventListener("DOMContentLoaded", () => {
  cargarCitasDesdeStorage(); 
  pintarTabla(); 
});

/* Función para la carga de datos de citas y para guardar los datos */
function guardarCitasEnStorage() {
  localStorage.setItem("citas", JSON.stringify(citas));
  localStorage.setItem("ultimoIdCita", contadorId.toString());
}

function cargarCitasDesdeStorage() {
  const citasGuardadas = localStorage.getItem("citas");
  const ultimoId = localStorage.getItem("ultimoIdCita");
  if (citasGuardadas) citas = JSON.parse(citasGuardadas);
  if (ultimoId) contadorId = parseInt(ultimoId, 10);
}

/*ID ÚNICO*/
function obtenerIniciales(apellido1, apellido2) {
  return (apellido1?.charAt(0).toUpperCase() || "X") +
         (apellido2?.charAt(0).toUpperCase() || "X");
}

function obtenerSiguienteNumero(iniciales) {
  const numeros = citas
    .filter(cita => cita.id.startsWith(iniciales))
    .map(cita => parseInt(cita.id.slice(2), 10))
    .filter(numero => !isNaN(numero));
  return (numeros.length ? Math.max(...numeros) : 0) + 1;
}

function generarId(a1, a2) {
  const iniciales = obtenerIniciales(a1, a2);
  const numero = obtenerSiguienteNumero(iniciales);
  return iniciales + numero.toString().padStart(3, "0");
}

/*Formulario*/
const camposFormulario = [
  "id_cita", "dni", "nombre", "apellido1", "apellido2",
  "fechaNacimiento", "telefono", "email", "obsPaciente",
  "fecha", "hora", "obsCita"
];

function obtenerDatosFormulario() {
  const datos = {};
  camposFormulario.forEach(id => {
    datos[id] = document.getElementById(id)?.value.trim() || "";
  });

  return {
    id: datos.id_cita || null,
    dni: datos.dni,
    nombre: datos.nombre,
    apellido1: datos.apellido1,
    apellido2: datos.apellido2,
    fechaNacimiento: datos.fechaNacimiento,
    telefono: datos.telefono,
    email: datos.email,
    obsPaciente: datos.obsPaciente,
    fechaCita: datos.fecha,
    horaCita: datos.hora,
    obsCita: datos.obsCita
  };
}

function cargarDatosEnFormulario(cita) {
  const map = {
    id: "id_cita",
    dni: "dni",
    nombre: "nombre",
    apellido1: "apellido1",
    apellido2: "apellido2",
    fechaNacimiento: "fechaNacimiento",
    telefono: "telefono",
    email: "email",
    obsPaciente: "obsPaciente",
    fechaCita: "fecha",
    horaCita: "hora",
    obsCita: "obsCita"
  };

  Object.entries(map).forEach(([key, id]) => {
    document.getElementById(id).value = cita[key] || "";
  });
}

/*Validaciones*/
function validarDNI(dni) {
  return /^[0-9]{8}[A-Za-z]$/.test(dni);
}

function validarTelefono(tel) {
  return /^[0-9]{9}$/.test(tel);
}

function validarEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function fechaHoraPasada(fecha, hora) {
  const ahora = new Date();
  const cita = new Date(`${fecha}T${hora}`);
  return cita < ahora;
}

function citaDuplicada(cita) {
  return citas.some(c =>
    c.fechaCita === cita.fechaCita &&
    c.horaCita === cita.horaCita &&
    c.id !== cita.id
  );
}

function validarCita(c) {
  if (
    !c.dni || !c.nombre || !c.apellido1 ||
    !c.fechaNacimiento || !c.telefono ||
    !c.email || !c.fechaCita || !c.horaCita
  ) {
    alert("Todos los campos obligatorios deben estar completos.");
    return false;
  }

  if (!validarDNI(c.dni)) {
    alert("DNI no válido.");
    return false;
  }

  if (!validarTelefono(c.telefono)) {
    alert("El teléfono debe tener 9 dígitos.");
    return false;
  }

  if (!validarEmail(c.email)) {
    alert("Email no válido.");
    return false;
  }

  if (fechaHoraPasada(c.fechaCita, c.horaCita)) {
    alert("No se pueden asignar citas en el pasado.");
    return false;
  }

  if (citaDuplicada(c)) {
    alert("Ya existe una cita para esa fecha y hora.");
    return false;
  }

  return true;
}

formulario.addEventListener("submit", e => {
  e.preventDefault();
  const cita = obtenerDatosFormulario();

  if (!validarCita(cita)) return;

  if (cita.id) {
    citas = citas.map(c => (c.id === cita.id ? cita : c));
  } else {
    cita.id = generarId(cita.apellido1, cita.apellido2);
    citas.push(cita);
  }

  guardarCitasEnStorage();
  pintarTabla();
  formulario.reset();
  document.getElementById("id_cita").value = "";
});

/*Tabla*/
tablaCitas.addEventListener("click", e => {
  if (e.target.classList.contains("edit")) {
    const id = e.target.dataset.id;
    const cita = citas.find(c => c.id === id);
    if (cita) cargarDatosEnFormulario(cita);
  }

  if (e.target.classList.contains("delete")) {
    const id = e.target.dataset.id;
    if (confirm("¿Seguro que quieres eliminar esta cita?")) {
      citas = citas.filter(c => c.id !== id);
      guardarCitasEnStorage();
      pintarTabla();
    }
  }
});

function pintarTabla() {
  tablaCitas.innerHTML = "";

  if (citas.length === 0) {
    tablaCitas.innerHTML = `<tr><td colspan="7">No hay citas registradas</td></tr>`;
    return;
  }

  citas
    .sort((a, b) => {
      const fa = new Date(`${a.fechaCita}T${a.horaCita}`);
      const fb = new Date(`${b.fechaCita}T${b.horaCita}`);
      return fa - fb;
    })
    .forEach(cita => {
      tablaCitas.innerHTML += `
        <tr>
          <td>${cita.id}</td>
          <td>${cita.dni}</td>
          <td>${cita.nombre}</td>
          <td>${cita.apellido1} ${cita.apellido2}</td>
          <td>${cita.fechaCita}</td>
          <td>${cita.horaCita}</td>
          <td>${cita.obsCita || "-"}</td>
          <td>
            <button class="edit" data-id="${cita.id}">Editar</button>
            <button class="delete" data-id="${cita.id}">Eliminar</button>
          </td>
        </tr>
      `;
    });
}

