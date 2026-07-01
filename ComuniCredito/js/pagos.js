document.addEventListener('DOMContentLoaded', () => {
    verificarSesion();
    cargarSelectPrestamos();
    cargarTablaPagos();
    document.getElementById('formPago').addEventListener('submit', procesarPago);
    document.getElementById('buscarPago').addEventListener('input', filtrarPagos);
});

function obtenerNombreCliente(clienteId) {
    const usuarios = getDatos('usuarios');
    const u = usuarios.find(user => user.id === clienteId);
    return u ? `${u.nombre} ${u.apellido}` : 'Desconocido';
}

function cargarSelectPrestamos() {
    const prestamos = getDatos('prestamos');
    const prestamosActivos = prestamos.filter(p => p.estado === 'Activo');
    const select = document.getElementById('selectPrestamoActivo');
    
    select.innerHTML = '<option value="">Seleccione un préstamo...</option>';
    
    prestamosActivos.forEach(p => {
        const clienteNombre = obtenerNombreCliente(p.clienteId);
        select.innerHTML += `<option value="${p.id}" data-saldo="${p.saldo}">${clienteNombre} - Saldo: $${p.saldo}</option>`;
    });
}

function actualizarSaldoMaximo() {
    const select = document.getElementById('selectPrestamoActivo');
    const saldoInput = document.getElementById('saldoActualInfo');
    const pagoInput = document.getElementById('montoPago');
    
    if (select.value === "") {
        saldoInput.value = "";
        pagoInput.max = "";
        return;
    }
    
    const saldo = select.options[select.selectedIndex].getAttribute('data-saldo');
    saldoInput.value = saldo;
    pagoInput.max = saldo;
}

function procesarPago(e) {
    e.preventDefault();
    const prestamoId = document.getElementById('selectPrestamoActivo').value;
    const montoPago = parseFloat(document.getElementById('montoPago').value);

    if (!prestamoId) {
        mostrarAlerta('Debe seleccionar un préstamo.', 'danger');
        return;
    }
    if (montoPago <= 0) {
        mostrarAlerta('El monto debe ser mayor a 0.', 'danger');
        return;
    }

    let prestamos = getDatos('prestamos');
    const index = prestamos.findIndex(p => p.id === prestamoId);
    
    if (index !== -1) {
        let saldoActual = parseFloat(prestamos[index].saldo);
        
        if (montoPago > saldoActual) {
            mostrarAlerta('No se puede pagar más del saldo pendiente.', 'danger');
            return;
        }

        prestamos[index].saldo = (saldoActual - montoPago).toFixed(2);
        
        if (prestamos[index].saldo <= 0) {
            prestamos[index].saldo = 0;
            prestamos[index].estado = 'Pagado';
        }

        setDatos('prestamos', prestamos);

        let pagos = getDatos('pagos');
        const fecha = new Date().toLocaleString();
        const clienteNombre = obtenerNombreCliente(prestamos[index].clienteId);
        
        pagos.push({ id: generarId(), prestamoId, cliente: clienteNombre, monto: montoPago, fecha });
        setDatos('pagos', pagos);

        registrarHistorial(clienteNombre, 'Pago registrado', `Abono: $${montoPago}`, 'Completado');
        
        mostrarAlerta('Pago procesado correctamente.', 'success');
        document.getElementById('formPago').reset();
        cargarSelectPrestamos();
        actualizarSaldoMaximo();
        cargarTablaPagos();
    }
}

function cargarTablaPagos() {
    const pagos = getDatos('pagos');
    const tbody = document.getElementById('tablaPagos');
    tbody.innerHTML = '';
    
    pagos.slice().reverse().forEach(p => {
        tbody.innerHTML += `
            <tr>
                <td>${p.fecha}</td>
                <td>${p.cliente}</td>
                <td class="text-success fw-bold">+$${parseFloat(p.monto).toFixed(2)}</td>
            </tr>
        `;
    });
}

function filtrarPagos(e) {
    const texto = e.target.value.toLowerCase();
    const filas = document.querySelectorAll('#tablaPagos tr');
    filas.forEach(fila => {
        const contenido = fila.textContent.toLowerCase();
        fila.style.display = contenido.includes(texto) ? '' : 'none';
    });
}