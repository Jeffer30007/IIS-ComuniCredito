function verificarSesion(isLogin = false) {
    const session = localStorage.getItem('sesionComuniCredito');
    
    if (isLogin && session === 'activa') {
        window.location.href = 'dashboard.html';
    } else if (!isLogin && session !== 'activa') {
    
        if (window.location.pathname.includes('/pages/')) {
            window.location.href = '../login.html';
        } else {
            window.location.href = 'login.html';
        }
    }
}

function iniciarSesion(e) {
    e.preventDefault();
    const user = document.getElementById('usuario').value;
    const pass = document.getElementById('password').value;

    if (user === 'admin' && pass === '1234') {
        localStorage.setItem('sesionComuniCredito', 'activa');
        registrarHistorial('Sistema', 'Login', 'Inicio de sesión exitoso', 'Completado');
        window.location.href = 'dashboard.html';
    } else {
        mostrarAlerta('Usuario o contraseña incorrectos.', 'danger');
    }
}

function cerrarSesion() {
    registrarHistorial('Sistema', 'Logout', 'Cierre de sesión', 'Completado');
    localStorage.removeItem('sesionComuniCredito');
    if (window.location.pathname.includes('/pages/')) {
        window.location.href = '../login.html';
    } else {
        window.location.href = 'login.html';
    }
}