function registrarHistorial(cliente, operacion, descripcion, estado) {
    let historial = getDatos('historial_eventos');
    let fecha = new Date().toLocaleString();
    historial.unshift({ fecha, cliente, operacion, descripcion, estado });
    setDatos('historial_eventos', historial);
}

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('tablaHistorial')) {
        cargarHistorial();
        document.getElementById('buscarHistorial').addEventListener('input', filtrarHistorial);
    }
});

function cargarHistorial() {
    const historial = getDatos('historial_eventos');
    const tbody = document.getElementById('tablaHistorial');
    tbody.innerHTML = '';

    historial.forEach(item => {
        tbody.innerHTML += `
            <tr>
                <td>${item.fecha}</td>
                <td>${item.cliente}</td>
                <td><span class="badge bg-secondary">${item.operacion}</span></td>
                <td>${item.descripcion}</td>
                <td><span class="badge bg-${item.estado === 'Completado' ? 'success' : 'primary'}">${item.estado}</span></td>
            </tr>
        `;
    });
}

function filtrarHistorial(e) {
    const texto = e.target.value.toLowerCase();
    const filas = document.querySelectorAll('#tablaHistorial tr');
    filas.forEach(fila => {
        const contenido = fila.textContent.toLowerCase();
        fila.style.display = contenido.includes(texto) ? '' : 'none';
    });
}