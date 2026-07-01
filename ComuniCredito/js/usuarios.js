document.addEventListener('DOMContentLoaded', () => {
    verificarSesion();
    cargarUsuarios();
    document.getElementById('formUsuario').addEventListener('submit', guardarUsuario);
    document.getElementById('buscarUsuario').addEventListener('input', filtrarUsuarios);
});

function cargarUsuarios() {
    const usuarios = getDatos('usuarios');
    const tbody = document.getElementById('tablaUsuarios');
    tbody.innerHTML = '';
    
    usuarios.forEach(u => {
        tbody.innerHTML += `
            <tr>
                <td>${u.cedula}</td>
                <td>${u.nombre} ${u.apellido}</td>
                <td>${u.telefono}</td>
                <td>${u.correo}</td>
                <td>
                    <button class="btn btn-sm btn-info text-white" onclick="verDetallesUsuario('${u.id}')" title="Ver detalles"><i class="bi bi-eye"></i></button>
                    <button class="btn btn-sm btn-warning" onclick="editarUsuario('${u.id}')" title="Editar"><i class="bi bi-pencil"></i></button>
                    <button class="btn btn-sm btn-danger" onclick="eliminarUsuario('${u.id}')" title="Eliminar"><i class="bi bi-trash"></i></button>
                </td>
            </tr>
        `;
    });
}

function guardarUsuario(e) {
    e.preventDefault();
    const id = document.getElementById('userId').value;
    const cedula = document.getElementById('cedula').value.trim();
    const nombre = document.getElementById('nombre').value.trim();
    const apellido = document.getElementById('apellido').value.trim();
    const telefono = document.getElementById('telefono').value.trim();
    const correo = document.getElementById('correo').value.trim();
    const direccion = document.getElementById('direccion').value.trim();

    if (!cedula || !nombre || !apellido || !telefono || !correo || !direccion) {
        mostrarAlerta('Todos los campos son obligatorios', 'danger');
        return;
    }

    let usuarios = getDatos('usuarios');
    
    if (id) {

        const index = usuarios.findIndex(u => u.id === id);
        if (index !== -1) {
            
            if (usuarios.some(u => u.cedula === cedula && u.id !== id)) {
                mostrarAlerta('La cédula ya está registrada.', 'danger');
                return;
            }
            usuarios[index] = { id, cedula, nombre, apellido, telefono, correo, direccion };
            registrarHistorial(`${nombre} ${apellido}`, 'Usuario editado', `Edición de datos (CI: ${cedula})`, 'Completado');
        }
    } else {
        // Nuevo
        if (usuarios.some(u => u.cedula === cedula)) {
            mostrarAlerta('La cédula ya está registrada.', 'danger');
            return;
        }
        const nuevoId = generarId();
        usuarios.push({ id: nuevoId, cedula, nombre, apellido, telefono, correo, direccion });
        registrarHistorial(`${nombre} ${apellido}`, 'Usuario registrado', `Nuevo usuario (CI: ${cedula})`, 'Completado');
    }

    setDatos('usuarios', usuarios);
    cargarUsuarios();
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('modalUsuario'));
    modal.hide();
    mostrarAlerta('Usuario guardado exitosamente', 'success');
}

function verDetallesUsuario(id) {
    const usuarios = getDatos('usuarios');
    const u = usuarios.find(user => user.id === id);
    if (u) {
        const contenido = `
            <ul class="list-group list-group-flush">
                <li class="list-group-item"><strong>Cédula:</strong> ${u.cedula}</li>
                <li class="list-group-item"><strong>Nombre Completo:</strong> ${u.nombre} ${u.apellido}</li>
                <li class="list-group-item"><strong>Teléfono:</strong> ${u.telefono}</li>
                <li class="list-group-item"><strong>Correo:</strong> ${u.correo}</li>
                <li class="list-group-item"><strong>Dirección:</strong> ${u.direccion}</li>
            </ul>
        `;
        document.getElementById('detallesUsuarioContenido').innerHTML = contenido;
        new bootstrap.Modal(document.getElementById('modalDetallesUsuario')).show();
    }
}

function editarUsuario(id) {
    const usuarios = getDatos('usuarios');
    const u = usuarios.find(user => user.id === id);
    if (u) {
        document.getElementById('userId').value = u.id;
        document.getElementById('cedula').value = u.cedula;
        document.getElementById('nombre').value = u.nombre;
        document.getElementById('apellido').value = u.apellido;
        document.getElementById('telefono').value = u.telefono;
        document.getElementById('correo').value = u.correo;
        document.getElementById('direccion').value = u.direccion;
        document.getElementById('modalTitle').innerText = 'Editar Usuario';
        new bootstrap.Modal(document.getElementById('modalUsuario')).show();
    }
}

function eliminarUsuario(id) {
    document.getElementById('usuarioEliminarId').value = id;
    new bootstrap.Modal(document.getElementById('modalEliminarUsuario')).show();
}

function confirmarEliminarUsuario() {
    const id = document.getElementById('usuarioEliminarId').value;
    let usuarios = getDatos('usuarios');
    const user = usuarios.find(u => u.id === id);
    if (user) {
        usuarios = usuarios.filter(u => u.id !== id);
        setDatos('usuarios', usuarios);
        registrarHistorial(`${user.nombre} ${user.apellido}`, 'Usuario eliminado', `Eliminación (CI: ${user.cedula})`, 'Completado');
        cargarUsuarios();
        bootstrap.Modal.getInstance(document.getElementById('modalEliminarUsuario')).hide();
        mostrarAlerta('Usuario eliminado', 'success');
    }
}

function limpiarFormulario() {
    document.getElementById('formUsuario').reset();
    document.getElementById('userId').value = '';
    document.getElementById('modalTitle').innerText = 'Registrar Usuario';
}

function filtrarUsuarios(e) {
    const texto = e.target.value.toLowerCase();
    const filas = document.querySelectorAll('#tablaUsuarios tr');
    filas.forEach(fila => {
        const contenido = fila.textContent.toLowerCase();
        fila.style.display = contenido.includes(texto) ? '' : 'none';
    });
}