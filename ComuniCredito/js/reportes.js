document.addEventListener('DOMContentLoaded', () => {
    verificarSesion();
    generarReporte();
    document.getElementById('buscarReporte').addEventListener('input', filtrarReporte);
});

function generarReporte() {
    const usuarios = getDatos('usuarios');
    const prestamos = getDatos('prestamos');
    const pagos = getDatos('pagos');

    let activos = 0, pendientes = 0, pagados = 0, rechazados = 0;
    let totalDinero = 0;
    let totalSaldo = 0;
    let totalPagadoDinero = 0;

    prestamos.forEach(p => {
        if (p.estado === 'Activo') activos++;
        if (p.estado === 'Pendiente') pendientes++;
        if (p.estado === 'Pagado') pagados++;
        if (p.estado === 'Rechazado') rechazados++;

        if (p.estado === 'Activo' || p.estado === 'Pagado') {
            totalDinero += parseFloat(p.monto);
        }
        if (p.estado === 'Activo') {
            totalSaldo += parseFloat(p.saldo);
        }
    });

    pagos.forEach(p => {
        totalPagadoDinero += parseFloat(p.monto);
    });

    const tbody = document.getElementById('tablaReportes');
    tbody.innerHTML = `
        <tr><td>Total Usuarios Registrados</td><td class="fw-bold">${usuarios.length}</td></tr>
        <tr><td>Total Préstamos Gestionados</td><td class="fw-bold">${prestamos.length}</td></tr>
        <tr><td>Préstamos Activos</td><td class="fw-bold text-success">${activos}</td></tr>
        <tr><td>Préstamos Pendientes de Aprobación</td><td class="fw-bold text-warning">${pendientes}</td></tr>
        <tr><td>Préstamos Pagados Totalmente</td><td class="fw-bold text-primary">${pagados}</td></tr>
        <tr><td>Préstamos Rechazados</td><td class="fw-bold text-danger">${rechazados}</td></tr>
        <tr><td>Total Transacciones de Pago</td><td class="fw-bold">${pagos.length}</td></tr>
        <tr><td>Dinero Total Prestado (Aprobados)</td><td class="fw-bold">$${totalDinero.toFixed(2)}</td></tr>
        <tr><td>Dinero Recaudado (Pagos realizados)</td><td class="fw-bold text-success">$${totalPagadoDinero.toFixed(2)}</td></tr>
        <tr><td>Saldo Total Pendiente en la Calle</td><td class="fw-bold text-danger">$${totalSaldo.toFixed(2)}</td></tr>
    `;
}

function filtrarReporte(e) {
    const texto = e.target.value.toLowerCase();
    const filas = document.querySelectorAll('#tablaReportes tr');
    filas.forEach(fila => {
        const contenido = fila.textContent.toLowerCase();
        fila.style.display = contenido.includes(texto) ? '' : 'none';
    });
}