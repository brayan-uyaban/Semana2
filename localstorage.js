/* =====================================================
   VARIABLES GLOBALES
   ===================================================== */

// Se obtienen las películas guardadas en localStorage.
// Si no existen, se inicializa como un arreglo vacío.
let peliculas = JSON.parse(localStorage.getItem("peliculas")) || [];

// Variable que se usa para saber si se está editando una película
let peliculaEditando = null;


/* =====================================================
   LOGIN SIMULADO
   ===================================================== */

// Usuarios de prueba para el login
let usuariosDemo = [
  { user: "admin", pass: "admin123" },
  { user: "usuario", pass: "1234" },
  { user: "demo", pass: "demo" }
];

// Referencias a elementos del DOM
let loginSection = document.getElementById("loginSection");
let mainContent = document.getElementById("mainContent");
let btnLogin = document.getElementById("btnLogin");
let btnLogout = document.getElementById("btnLogout");
let btnAgregar = document.getElementById("btnAgregar");

// Evento submit del formulario de login
document.getElementById("formLogin").addEventListener("submit", e => {
  e.preventDefault(); // Evita que el formulario recargue la página

  let user = inputUser.value;
  let pass = inputPassword.value;

  // Se valida si el usuario existe en la lista de usuarios de prueba
  let valido = usuariosDemo.some(u => u.user === user && u.pass === pass);

  if (!valido) {
    alert("Usuario o contraseña incorrectos");
    return;
  }

  // Si el login es correcto se guarda la sesión
  localStorage.setItem("logueado", "true");
  mostrarApp();
});

// Botón para cerrar sesión
btnLogout.addEventListener("click", () => {
  localStorage.removeItem("logueado");
  location.reload();
});

// Función que muestra la aplicación principal después del login
function mostrarApp() {
  loginSection.style.display = "none";
  mainContent.style.display = "block";
  btnAgregar.style.display = "inline-block";
  btnLogout.style.display = "inline-block";
  btnLogin.style.display = "none";

  renderPeliculas();
  renderSlider();
}

// Si ya hay sesión activa, se muestra la app directamente
if (localStorage.getItem("logueado")) {
  mostrarApp();
}


/* =====================================================
   CRUD DE PELÍCULAS
   ===================================================== */

// Guardar o actualizar una película
btnGuardarPelicula.addEventListener("click", () => {

  // Se crea el objeto película con los datos del formulario
  let pelicula = {
    id: peliculaEditando || Date.now(), // id único
    titulo: inputTitulo.value,
    genero: inputGenero.value,
    director: inputDirector.value,
    ano: inputAno.value,
    calificacion: inputCalificacion.value,
    descripcion: inputDescripcion.value,
    imagen: inputImagen.value
  };

  // Si se está editando, se reemplaza la película existente
  if (peliculaEditando) {
    peliculas = peliculas.map(p =>
      p.id === pelicula.id ? pelicula : p
    );
  } else {
    // Si es nueva, se agrega al arreglo
    peliculas.push(pelicula);
  }

  // Se guardan los cambios en localStorage
  localStorage.setItem("peliculas", JSON.stringify(peliculas));

  peliculaEditando = null;
  formPelicula.reset();

  // Se cierra el modal
  bootstrap.Modal.getInstance(modalPelicula).hide();

  // Se actualiza la vista
  renderPeliculas();
  renderSlider();
});

// Eliminar una película
function eliminarPelicula(id) {
  if (!confirm("¿Está seguro de eliminar la película?")) return;

  peliculas = peliculas.filter(p => p.id !== id);
  localStorage.setItem("peliculas", JSON.stringify(peliculas));

  renderPeliculas();
  renderSlider();
}

// Cargar datos en el formulario para editar
function editarPelicula(pelicula) {
  peliculaEditando = pelicula.id;
  modalTitulo.innerText = "Editar Película";

  inputTitulo.value = pelicula.titulo;
  inputGenero.value = pelicula.genero;
  inputDirector.value = pelicula.director;
  inputAno.value = pelicula.ano;
  inputCalificacion.value = pelicula.calificacion;
  inputDescripcion.value = pelicula.descripcion;
  inputImagen.value = pelicula.imagen;

  new bootstrap.Modal(modalPelicula).show();
}

// Mostrar detalles de una película
function verDetalles(p) {
  detallesTitulo.innerText = p.titulo;
  detallesImagen.src = p.imagen;
  detallesGenero.innerText = p.genero;
  detallesDirector.innerText = p.director;
  detallesAno.innerText = p.ano;
  detallesCalificacion.innerText = p.calificacion;
  detallesDescripcion.innerText = p.descripcion;

  new bootstrap.Modal(modalDetalles).show();
}


/* =====================================================
   RENDERIZADO DE PELÍCULAS
   ===================================================== */

function renderPeliculas() {
  let textoBusqueda = inputBuscar.value.toLowerCase();
  let generoSeleccionado = selectGenero.value;

  // Se filtran las películas según el buscador y el género
  let filtradas = peliculas.filter(p =>
    p.titulo.toLowerCase().includes(textoBusqueda) &&
    (generoSeleccionado === "" || p.genero === generoSeleccionado)
  );

  gridPeliculas.innerHTML = "";

  // Mensaje cuando no hay resultados
  sinResultados.style.display = filtradas.length ? "none" : "block";

  // Se generan las tarjetas de películas
  filtradas.forEach(p => {
    gridPeliculas.innerHTML += `
      <div class="col-md-4">
        <div class="movie-card">
          <img src="${p.imagen}" class="movie-image">
          <div class="movie-content">
            <h5 class="movie-title">${p.titulo}</h5>
            <span class="movie-genre">${p.genero}</span>
            <p class="movie-meta">${p.director} • ${p.ano}</p>
            <p class="movie-rating">⭐ ${p.calificacion}</p>
            <p class="movie-description">${p.descripcion}</p>
            <div class="movie-actions">
              <button class="btn btn-info btn-sm" onclick='verDetalles(${JSON.stringify(p)})'>Ver</button>
              <button class="btn btn-warning btn-sm" onclick='editarPelicula(${JSON.stringify(p)})'>Editar</button>
              <button class="btn btn-danger btn-sm" onclick="eliminarPelicula(${p.id})">Eliminar</button>
            </div>
          </div>
        </div>
      </div>`;
  });
}


/* =====================================================
   BUSCADOR Y FILTRO
   ===================================================== */

// Buscador por título
inputBuscar.addEventListener("input", renderPeliculas);

// Filtro por género
selectGenero.addEventListener("change", renderPeliculas);


/* =====================================================
   SLIDER DE PELÍCULAS RECIENTES
   ===================================================== */

function renderSlider() {
  carouselMovies.innerHTML = "";

  // Se muestran las últimas películas agregadas
  peliculas.slice(-10).forEach(p => {
    carouselMovies.innerHTML += `
      <div class="slider-movie-card" onclick='verDetalles(${JSON.stringify(p)})'>
        <img src="${p.imagen}">
        <div class="slider-movie-info">
          <h6>${p.titulo}</h6>
        </div>
      </div>`;
  });
}

// Control del desplazamiento del slider
function scrollSlider(direccion) {
  carouselMovies.scrollLeft += direccion * 300;
}
