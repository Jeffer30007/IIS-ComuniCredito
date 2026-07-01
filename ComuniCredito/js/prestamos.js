document.addEventListener('DOMContentLoaded', () => {
    verificarSesion();
    cargarPrestamos();
    document.getElementById('formPrestamo').addEventListener('submit', guardarPrestamo);
    document.getElementById('buscarPrestamo').addEventListener('input', filtrarPrestamos);
});

function obtenerNombreCliente(clienteId) {
    const usuarios = getDatos('usuarios');
    const u = usuarios.find(user => user.id === clienteId);
    return u ? `${u.nombre} ${u.apellido}` : 'Desconocido';
}

function cargarPrestamos() {
    const prestamos = getDatos('prestamos');
    const tbody = document.getElementById('tablaPrestamos');
    tbody.innerHTML = '';
    
    prestamos.forEach(p => {
        const clienteNombre = obtenerNombreCliente(p.clienteId);
        let colorEstado = 'warning';
        if(p.estado === 'Activo') colorEstado = 'success';
        if(p.estado === 'Pagado') colorEstado = 'primary';
        if(p.estado === 'Rechazado') colorEstado = 'danger';

        tbody.innerHTML += `
            <tr>
                <td>${clienteNombre}</td>
                <td>$${parseFloat(p.monto).toFixed(2)}</td>
                <td>${p.plazo} meses</td>
                <td>$${parseFloat(p.saldo).toFixed(2)}</td>
                <td><span class="badge bg-${colorEstado}">${p.estado}</span></td>
                <td>
                    ${p.estado === 'Pendiente' ? `<button class="btn btn-sm btn-success" onclick="cambiarEstado('${p.id}', 'Activo')"><i class="bi bi-check-lg"></i></button>` : ''}
                    ${p.estado === 'Pendiente' ? `<button class="btn btn-sm btn-danger" onclick="cambiarEstado('${p.id}', 'Rechazado')"><i class="bi bi-x-lg"></i></button>` : ''}
                    ${p.estado === 'Pendiente' ? `<button class="btn btn-sm btn-warning" onclick="editarPrestamo('${p.id}')"><i class="bi bi-pencil"></i></button>` : ''}
                    <button class="btn btn-sm btn-dark" onclick="eliminarPrestamo('${p.id}')"><i class="bi bi-trash"></i></button>
                </td>
            </tr>
        `;
    });
}

function abrirModalNuevo() {
    const usuarios = getDatos('usuarios');
    if (usuarios.length === 0) {
        mostrarAlerta('No hay usuarios registrados. Registre un usuario primero.', 'danger');
        return;
    }
    document.getElementById('formPrestamo').reset();
    document.getElementById('prestamoId').value = '';
    
    const select = document.getElementById('selectCliente');
    select.innerHTML = '<option value="">Seleccione un cliente...</option>';
    usuarios.forEach(u => {
        select.innerHTML += `<option value="${u.id}">${u.nombre} ${u.apellido} - ${u.cedula}</option>`;
    });

    document.getElementById('modalTitlePrestamo').innerText = 'Registrar Préstamo';
    new bootstrap.Modal(document.getElementById('modalPrestamo')).show();
}

function guardarPrestamo(e) {
    e.preventDefault();
    const id = document.getElementById('prestamoId').value;
    const clienteId = document.getElementById('selectCliente').value;
    const monto = parseFloat(document.getElementById('monto').value);
    const fecha = document.getElementById('fecha').value;
    const plazo = parseInt(document.getElementById('plazo').value);
    const observacion = document.getElementById('observacion').value;

    if (monto <= 0 || plazo <= 0) {
        mostrarAlerta('No se permiten números negativos ni cero.', 'danger');
        return;
    }

    let prestamos = getDatos('prestamos');
    const clienteNombre = obtenerNombreCliente(clienteId);
    
    if (id) {
        const index = prestamos.findIndex(p => p.id === id);
        if (index !== -1) {
            prestamos[index] = { id, clienteId, monto, fecha, plazo, observacion, saldo: prestamos[index].saldo, estado: prestamos[index].estado };
            registrarHistorial(clienteNombre, 'Préstamo editado', `Monto: $${monto}`, 'Completado');
        }
    } else {
        const nuevoId = generarId();
        prestamos.push({ id: nuevoId, clienteId, monto, fecha, plazo, observacion, saldo: monto, estado: 'Pendiente' });
        registrarHistorial(clienteNombre, 'Préstamo registrado', `Solicitud de $${monto}`, 'Pendiente');
    }

    setDatos('prestamos', prestamos);
    cargarPrestamos();
    bootstrap.Modal.getInstance(document.getElementById('modalPrestamo')).hide();
    mostrarAlerta('Préstamo guardado exitosamente', 'success');
}

function cambiarEstado(id, nuevoEstado) {
    let prestamos = getDatos('prestamos');
    const index = prestamos.findIndex(p => p.id === id);
    if (index !== -1) {
        prestamos[index].estado = nuevoEstado;
        const clienteNombre = obtenerNombreCliente(prestamos[index].clienteId);
        setDatos('prestamos', prestamos);
        registrarHistorial(clienteNombre, `Préstamo ${nuevoEstado.toLowerCase()}`, `Monto: $${prestamos[index].monto}`, 'Completado');
        cargarPrestamos();
    }
}

function editarPrestamo(id) {
    const prestamos = getDatos('prestamos');
    const p = prestamos.find(pres => pres.id === id);
    if (p) {
        abrirModalNuevo(); // Carga el select de usuarios
        document.getElementById('prestamoId').value = p.id;
        document.getElementById('selectCliente').value = p.clienteId;
        document.getElementById('monto').value = p.monto;
        document.getElementById('fecha').value = p.fecha;
        document.getElementById('plazo').value = p.plazo;
        document.getElementById('observacion').value = p.observacion;
        document.getElementById('modalTitlePrestamo').innerText = 'Editar Préstamo';
    }
}

function eliminarPrestamo(id) {
    document.getElementById('prestamoEliminarId').value = id;
    new bootstrap.Modal(document.getElementById('modalEliminarPrestamo')).show();
}

function confirmarEliminarPrestamo() {
    const id = document.getElementById('prestamoEliminarId').value;
    let prestamos = getDatos('prestamos');
    const p = prestamos.find(pres => pres.id === id);
    if (p) {
        const clienteNombre = obtenerNombreCliente(p.clienteId);
        prestamos = prestamos.filter(pres => pres.id !== id);
        setDatos('prestamos', prestamos);
        registrarHistorial(clienteNombre, 'Préstamo eliminado', `ID: ${id}`, 'Completado');
        cargarPrestamos();
        bootstrap.Modal.getInstance(document.getElementById('modalEliminarPrestamo')).hide();
        mostrarAlerta('Préstamo eliminado', 'success');
    }
}

function filtrarPrestamos(e) {
    const texto = e.target.value.toLowerCase();
    const filas = document.querySelectorAll('#tablaPrestamos tr');
    filas.forEach(fila => {
        const contenido = fila.textContent.toLowerCase();
        fila.style.display = contenido.includes(texto) ? '' : 'none';
    });
}