// --- 1. SISTEMA DE NAVEGACIÓN ENTRE PANTALLAS ---
const navLinks = document.querySelectorAll('.nav-link');
const pantallas = document.querySelectorAll('.pantalla');
const btnRedirect = document.querySelector('.nav-btn-redirect');

function cambiarPantalla(targetId) {
    pantallas.forEach(pantalla => pantalla.classList.remove('activa'));
    navLinks.forEach(link => link.classList.remove('activo'));

    const pantallaObjetivo = document.getElementById(targetId);
    if (pantallaObjetivo) {
        pantallaObjetivo.classList.add('activa');
    }

    const linkActivo = document.querySelector(`.nav-link[data-target="${targetId}"]`);
    if (linkActivo) {
        linkActivo.classList.add('activo');
    }
}

navLinks.forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        cambiarPantalla(this.getAttribute('data-target'));
    });
});

if (btnRedirect) {
    btnRedirect.addEventListener('click', function() {
        cambiarPantalla(this.getAttribute('data-target'));
    });
}


// --- 2. CAMBIO DE TEMA (MODO OSCURO / CLARO CON PERSISTENCIA) ---
const btnColor = document.getElementById('btn-cambiar-color');

function aplicarTemaGuardado() {
    const temaGuardado = localStorage.getItem('titan_tema');
    if (temaGuardado === 'oscuro') {
        document.body.classList.add('modo-oscuro');
        if (btnColor) btnColor.innerText = '☀️ Tema Claro';
    }
}

if (btnColor) {
    btnColor.addEventListener('click', function() {
        document.body.classList.toggle('modo-oscuro');
        const esOscuro = document.body.classList.contains('modo-oscuro');
        btnColor.innerText = esOscuro ? '☀️ Tema Claro' : '🌙 Tema Oscuro';
        localStorage.setItem('titan_tema', esOscuro ? 'oscuro' : 'claro');
    });
}


// --- 3. ASISTENTE DE ENTRENAMIENTO (CONTADOR + LOCALSTORAGE) ---
let conteo = 0;
let seriesGuardadas = JSON.parse(localStorage.getItem('titan_series')) || [];
let temporizador;

const valorContador = document.getElementById('valor-contador');
const listaSeries = document.getElementById('lista-series');
const btnReiniciar = document.getElementById('btn-reiniciar-rutina');
const displayTemporizador = document.getElementById('display-temporizador');
const tiempoRestanteSpan = document.getElementById('tiempo-restante');

function guardarSeriesStorage() {
    localStorage.setItem('titan_series', JSON.stringify(seriesGuardadas));
}

function renderizarSeries() {
    if (!listaSeries) return;
    listaSeries.innerHTML = '';

    seriesGuardadas.forEach((reps, index) => {
        const li = document.createElement('li');

        const texto = document.createElement('span');
        texto.innerText = `Serie ${index + 1}: ${reps} repeticiones`;

        const btnQuitar = document.createElement('button');
        btnQuitar.type = 'button';
        btnQuitar.className = 'btn-borrar-item';
        btnQuitar.innerText = 'Quitar';
        btnQuitar.addEventListener('click', () => {
            seriesGuardadas.splice(index, 1);
            guardarSeriesStorage();
            renderizarSeries();
        });

        li.appendChild(texto);
        li.appendChild(btnQuitar);
        listaSeries.appendChild(li);
    });

    if (btnReiniciar) {
        btnReiniciar.style.display = seriesGuardadas.length > 0 ? 'block' : 'none';
    }
}

const btnSumar = document.getElementById('btn-sumar');
if (btnSumar) {
    btnSumar.addEventListener('click', () => {
        conteo++;
        valorContador.innerText = conteo;
    });
}

const btnRestar = document.getElementById('btn-restar');
if (btnRestar) {
    btnRestar.addEventListener('click', () => {
        if (conteo > 0) {
            conteo--;
            valorContador.innerText = conteo;
        }
    });
}

const btnGuardar = document.getElementById('btn-guardar');
if (btnGuardar) {
    btnGuardar.addEventListener('click', () => {
        if (conteo === 0) return;

        seriesGuardadas.push(conteo);
        guardarSeriesStorage();
        renderizarSeries();

        conteo = 0;
        valorContador.innerText = conteo;
    });
}

const btnDescanso = document.getElementById('btn-descanso');
if (btnDescanso) {
    btnDescanso.addEventListener('click', () => {
        clearInterval(temporizador);
        let tiempo = 60;
        displayTemporizador.style.display = 'block';
        tiempoRestanteSpan.innerText = tiempo;

        temporizador = setInterval(() => {
            tiempo--;
            tiempoRestanteSpan.innerText = tiempo;
            if (tiempo <= 0) {
                clearInterval(temporizador);
                tiempoRestanteSpan.innerText = '¡Tiempo terminado!';
                setTimeout(() => {
                    displayTemporizador.style.display = 'none';
                }, 3000);
            }
        }, 1000);
    });
}

if (btnReiniciar) {
    btnReiniciar.addEventListener('click', () => {
        seriesGuardadas = [];
        localStorage.removeItem('titan_series');
        renderizarSeries();
        conteo = 0;
        valorContador.innerText = conteo;
        clearInterval(temporizador);
        displayTemporizador.style.display = 'none';
    });
}


// --- 4. FORMULARIO VALIDADO + PERSISTENCIA Y ELIMINACIÓN DE REGISTROS ---
const formulario = document.getElementById('form-registro');
const listaInscripciones = document.getElementById('lista-inscripciones');
const btnBorrarRegistros = document.getElementById('btn-borrar-registros');
let registrosGuardados = JSON.parse(localStorage.getItem('titan_inscripciones')) || [];

const nombresPlanes = {
    basico: 'Plan Básico ($300/mes)',
    pro: 'Plan Pro ($500/mes)',
    vip: 'Plan VIP ($800/mes)'
};

function guardarRegistrosStorage() {
    localStorage.setItem('titan_inscripciones', JSON.stringify(registrosGuardados));
}

function renderizarInscripciones() {
    if (!listaInscripciones) return;
    listaInscripciones.innerHTML = '';

    if (registrosGuardados.length === 0) {
        listaInscripciones.innerHTML = '<li style="border-left-color:#999;">No hay solicitudes registradas aún.</li>';
        if (btnBorrarRegistros) btnBorrarRegistros.style.display = 'none';
        return;
    }

    if (btnBorrarRegistros) btnBorrarRegistros.style.display = 'inline-block';

    registrosGuardados.forEach((reg, index) => {
        const li = document.createElement('li');

        const info = document.createElement('div');
        info.innerHTML = `<strong>${reg.nombre}</strong> — ${reg.plan}<br><small>${reg.email} • ${reg.fecha}</small>`;

        const btnEliminar = document.createElement('button');
        btnEliminar.type = 'button';
        btnEliminar.className = 'btn-borrar-item';
        btnEliminar.innerText = 'Eliminar';
        btnEliminar.addEventListener('click', () => {
            registrosGuardados.splice(index, 1);
            guardarRegistrosStorage();
            renderizarInscripciones();
        });

        li.appendChild(info);
        li.appendChild(btnEliminar);
        listaInscripciones.appendChild(li);
    });
}

if (btnBorrarRegistros) {
    btnBorrarRegistros.addEventListener('click', () => {
        registrosGuardados = [];
        localStorage.removeItem('titan_inscripciones');
        renderizarInscripciones();
    });
}

if (formulario) {
    formulario.addEventListener('submit', function(evento) {
        evento.preventDefault();

        const inputNombre = document.getElementById('nombre');
        const inputEmail = document.getElementById('email');
        const selectPlan = document.getElementById('plan');
        const valorNombre = inputNombre.value.trim();
        const valorEmail = inputEmail.value.trim();
        let formularioValido = true;

      const regexNombre = /^(?=(?:.*[a-zA-ZÁÉÍÓÚáéíóúÑñÜü]){3,})[a-zA-ZÁÉÍÓÚáéíóúÑñÜü\s]+$/;
        const errorNombre = document.getElementById('error-nombre');

        if (!regexNombre.test(valorNombre)) {
            errorNombre.innerText = valorNombre === ''
                ? 'El nombre es obligatorio.'
                : 'Ingresa al menos 3 letras (solo letras y espacios).';
            errorNombre.style.display = 'block';
            inputNombre.classList.add('input-error');
            formularioValido = false;
        } else {
            errorNombre.style.display = 'none';
            inputNombre.classList.remove('input-error');
        }

        if (valorEmail === '' || !valorEmail.includes('@')) {
            document.getElementById('error-email').style.display = 'block';
            inputEmail.classList.add('input-error');
            formularioValido = false;
        } else {
            document.getElementById('error-email').style.display = 'none';
            inputEmail.classList.remove('input-error');
        }

        if (formularioValido) {
            registrosGuardados.unshift({
                nombre: valorNombre,
                email: valorEmail,
                plan: nombresPlanes[selectPlan.value] || selectPlan.value,
                fecha: new Date().toLocaleDateString('es-MX')
            });
            guardarRegistrosStorage();
            renderizarInscripciones();

            const msjExito = document.getElementById('msj-exito');
            msjExito.style.display = 'block';
            formulario.reset();
            setTimeout(() => {
                msjExito.style.display = 'none';
            }, 3000);
        }
    });
}


// --- 5. CALCULADORA RÁPIDA DE IMC ---
const formImc = document.getElementById('form-imc');
if (formImc) {
    formImc.addEventListener('submit', function(e) {
        e.preventDefault();
        const peso = parseFloat(document.getElementById('peso-imc').value);
        const estaturaCm = parseFloat(document.getElementById('estatura-imc').value);
        const errorImc = document.getElementById('error-imc');
        const resultadoImc = document.getElementById('resultado-imc');

        if (!peso || peso < 25 || peso > 300 || !estaturaCm || estaturaCm < 100 || estaturaCm > 240) {
            errorImc.style.display = 'block';
            resultadoImc.style.display = 'none';
            return;
        }

        errorImc.style.display = 'none';
        const estaturaM = estaturaCm / 100;
        const imc = (peso / (estaturaM * estaturaM)).toFixed(1);

        let categoria = '';
        let recomendacion = '';

        if (imc < 18.5) {
            categoria = 'Bajo peso';
            recomendacion = 'Zona de Pesas (hipertrofia y fuerza progresiva).';
        } else if (imc < 25) {
            categoria = 'Peso saludable';
            recomendacion = 'Entrenamiento Funcional + Zona de Pesas.';
        } else if (imc < 30) {
            categoria = 'Sobrepeso';
            recomendacion = 'Cardio y Spinning + circuitos funcionales.';
        } else {
            categoria = 'Obesidad';
            recomendacion = 'Cardio y Spinning de bajo impacto articular.';
        }

        resultadoImc.innerHTML = `<strong>IMC: ${imc} (${categoria})</strong><br>Área recomendada: ${recomendacion}`;
        resultadoImc.style.display = 'block';
    });
}


// --- INICIALIZAR DATOS PERSISTENTES AL CARGAR ---
aplicarTemaGuardado();
renderizarSeries();
renderizarInscripciones();
