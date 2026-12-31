import './style.css';

const birds = [
  {name:'Agaporni', image:'Agapornis colorido en rama.png', audio:'agaporni.mp3', colors:['#D96B52','#F2C46D','#76A88D']},
  {dentistImage:'Dentista con búho amigable.png', name:'Búho real', image:'Búho real sobre rama con hojas.png', audio:'buho real.mp3', colors:['#6B5748','#C8A878','#879B8C']},
  {dentistImage:'Dentista Sonriente con Cacatúa.png', name:'Ninfa', image:'Cacatúa Ninfa Adorable en Perfil.png', audio:'ninfa.mp3', colors:['#E5A35A','#E7D5B4','#A96D55']},
  {dentistImage:'Dentista y colibrí colorido.png', name:'Colibrí', image:'Colibrí turquesa sobre rama y hojas.png', audio:'colibri.mp3', colors:['#168F91','#55C5B5','#E2B95C']},
  {name:'Cuervo', image:'Cuervo caricaturesco en rama.png', audio:'cuervo.mp3', colors:['#343B48','#6B7891','#B2A7A0']},
  {dentistImage:'Dentista con faisán colorido y carpeta entocalizada.png', name:'Faisán', image:'Faisán colorido de estilo caricaturesco.png', audio:'faisan.mp3', colors:['#A84D35','#D5A34E','#467B68']},
  {dentistImage:'Dentista sonriente con guacamayo y carpeta verde.png', name:'Guacamaya roja', image:'Guacamaya roja colorida en vuelo.png', audio:'guacamaya roja.mp3', colors:['#C83C32','#E9B94D','#2E8B72']},
  {dentistImage:'Dentista sonriente con guacamayo colorido.png', name:'Guacamayo azul', image:'Guacamayo azul y amarillo caricaturesco.png', audio:'guacamayo azul.mp3', colors:['#2774B9','#E7C64D','#54A7A0']},
  {dentistImage:'Dentista Sonriente con Gallo Colorido.png', name:'Gallo', image:'Gallo caricaturesco multicolor con cola majestuosa.png', audio:'gallo.mp3', colors:['#B84A3D','#D7A747','#477C59']},
  {dentistImage:'Dentista sonriente junto a un pavo real (1).png', name:'Pavo real', image:'Pavo caricaturesco con cola vibrante.png', audio:'pavo real.mp3', colors:['#247D85','#3576A4','#C7A64D']},
  {dentistImage:'Dentista con Quetzal y Portapapeles.png', name:'Quetzal', image:'Quetzal Adorable de Plumas Esmeralda.png', audio:'quetzal.mp3', colors:['#18866C','#3AAE91','#D8BA61']},
  {name:'Tucán', image:'Tucán colorido de estilo mascotín.png', audio:'tucan.mp3', colors:['#263B43','#E5A83E','#D85B45']}
];

const raw = name => 'https://raw.githubusercontent.com/yomismtz/Yom_Dental_Analisis_Dentales/develop/desktop-foundation/app/' + encodeURIComponent(name).replaceAll('%2F','/');
const characterRaw = name => 'https://raw.githubusercontent.com/yomismtz/Yom_Dental_Analisis_Dentales_VERCEL/feature/personajes-dentistas-aves/assets/personajes/dentistas_con_aves/' + encodeURIComponent(name).replaceAll('%2F','/');
const app = document.querySelector('#app');
app.innerHTML = `
  <main class="shell">
    <header class="topbar">
      <img class="brand" src="${raw('Colibrí vectorial de colores vibrantes.png')}" alt="Colibrí YOM Dental" />
      <div><strong>YOM DENTAL</strong><span class="eyebrow">ANÁLISIS ODONTOLÓGICO</span></div>
      <span class="top-note">Identidad de aves</span>
    </header>
    <section class="hero">
      <p class="eyebrow">COLECCIÓN DE AVES</p>
      <h1>La identidad visual<br><em>vuelve a sus raíces.</em></h1>
      <p class="intro">Selecciona un ave para cambiar el ambiente visual. Cada una conserva su ilustración, su paleta y su grabación característica.</p>
      <img class="dentist-decoration" id="dentist-decoration" alt="" aria-hidden="true" />
    </section>
    <section class="bird-grid" aria-label="Seleccionar ave">
      ${birds.map((b,i)=>`<article class="bird-card ${i===0?'selected':''}" data-index="${i}" tabindex="0">
        <div class="bird-art"><img src="${raw(b.image)}" alt="${b.name}" loading="lazy"></div>
        <div class="bird-info"><h2>${b.name}</h2><div class="swatches">${b.colors.map(c=>`<i style="background:${c}"></i>`).join('')}</div>
        <button class="sound" data-sound="${i}" type="button">▶ Escuchar ave</button></div>
      </article>`).join('')}
    </section>
    <footer>YOM Dental · Identidad visual de aves · Los módulos clínicos web continúan en integración.</footer>
  </main>`;

let activeAudio = null;
function selectBird(index){
  const b=birds[index];
  const decoration=document.querySelector('#dentist-decoration');
  if(b.dentistImage){
    decoration.src=characterRaw(b.dentistImage);
    decoration.alt='Dentista acompañado de un ave: '+b.name;
    decoration.hidden=false;
  }else{
    decoration.removeAttribute('src');
    decoration.hidden=true;
  }
  document.documentElement.style.setProperty('--bird-accent',b.colors[0]);
  document.documentElement.style.setProperty('--bird-soft',b.colors[1]);
  document.querySelectorAll('.bird-card').forEach((el,i)=>el.classList.toggle('selected',i===index));
}
document.querySelectorAll('.bird-card').forEach(card=>{
  card.addEventListener('click',e=>{
    if(e.target.closest('button')) return;
    selectBird(Number(card.dataset.index));
  });
  card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectBird(Number(card.dataset.index));}});
});
document.querySelectorAll('[data-sound]').forEach(btn=>btn.addEventListener('click',()=>{
  const b=birds[Number(btn.dataset.sound)];
  if(activeAudio){activeAudio.pause();activeAudio=null;}
  activeAudio=new Audio(raw(b.audio));
  activeAudio.play().catch(()=>{btn.textContent='Audio no disponible';});
}));
