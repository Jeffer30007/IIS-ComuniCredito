document.addEventListener('DOMContentLoaded', () => {
    verificarSesion();
    calcularMetricas();
});

function calcularMetricas() {
    const usuarios = getDatos('usuarios');
    const prestamos = getDatos('prestamos');
    const pagos = getDatos('pagos');

    document.getElementById('totUsers').innerText = usuarios.length;
    document.getElementById('totLoans').innerText = prestamos.length;

    let activos = 0, pendientes = 0, pagados = 0, rechazados = 0;
    let totalDinero = 0;
    let totalSaldo = 0;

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

    document.getElementById('actLoans').innerText = activos;
    document.getElementById('pendLoans').innerText = pendientes;
    document.getElementById('paidLoans').innerText = pagados;
    document.getElementById('rejLoans').innerText = rechazados;
    
    document.getElementById('totMoney').innerText = '$' + totalDinero.toFixed(2);
    document.getElementById('totSaldo').innerText = '$' + totalSaldo.toFixed(2);
}