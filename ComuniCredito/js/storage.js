function getDatos(key) {
    return JSON.parse(localStorage.getItem(key)) || [];
}

function setDatos(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function generarId() {
    return Date.now().toString();
}

function mostrarAlerta(mensaje, tipo) {
    const alertContainer = document.getElementById('alert-container');
    if (!alertContainer) return;
    
    alertContainer.innerHTML = `
        <div class="alert alert-${tipo} alert-dismissible fade show" role="alert">
            ${mensaje}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
    `;
    setTimeout(() => {
        alertContainer.innerHTML = '';
    }, 4000);
}