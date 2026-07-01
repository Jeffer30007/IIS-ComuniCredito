document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("loginForm");

    form.addEventListener("submit", function (e) {

        e.preventDefault();

        const usuario = document.getElementById("usuario").value.trim();
        const password = document.getElementById("password").value.trim();
        const mensaje = document.getElementById("mensaje");

        mensaje.innerHTML = "";

        if (usuario === "admin" && password === "1234") {

            localStorage.setItem("sesion", "activa");

            window.location.href = "dashboard.html";

        } else {

            mensaje.innerHTML = `
                <div class="alert alert-danger mt-3">
                    Usuario o contraseña incorrectos.
                </div>
            `;

        }

    });

});