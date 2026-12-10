import './style.css';

const app = document.querySelector('#app');
app.innerHTML = `
  <main class="shell">
    <header class="topbar">
      <img class="brand" src="/src/Logotipo%20Yom%20Dental%20con%20Colibr%C3%AD.png" alt="YOM Dental" />
      <span class="eyebrow">PLATAFORMA DE ANÁLISIS ODONTOLÓGICO</span>
    </header>
    <section class="hero">
      <p class="eyebrow">YOM DENTAL</p>
      <h1>Análisis odontológico<br><em>con criterio clínico.</em></h1>
      <p class="intro">Entorno web en preparación. Esta vista confirma la compilación y publicación del cliente web; los módulos clínicos de escritorio todavía no están portados a esta versión.</p>
    </section>
    <section class="modules" aria-label="Módulos en desarrollo">
      <article><span>01</span><h2>Cefalometría</h2><p>Base de cálculos disponible para integración.</p></article>
      <article><span>02</span><h2>Análisis panorámico</h2><p>Flujo académico pendiente de adaptación web.</p></article>
      <article><span>03</span><h2>Levandoski</h2><p>Módulo de escritorio pendiente de adaptación web.</p></article>
    </section>
    <footer>Vista de validación web · No sustituye la aplicación clínica de escritorio.</footer>
  </main>
`;
