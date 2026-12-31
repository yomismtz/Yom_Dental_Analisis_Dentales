import './style.css';

const birds = [
  {name:'Agaporni', image:'Agapornis colorido en rama.png', audio:'agaporni.mp3', colors:['#D96B52','#F2C46D','#76A88D']},
  {name:'Búho real', image:'Búho real sobre rama con hojas.png', audio:'buho real.mp3', colors:['#6B5748','#C8A878','#879B8C']},
  {name:'Ninfa', image:'Cacatúa Ninfa Adorable en Perfil.png', audio:'ninfa.mp3', colors:['#E5A35A','#E7D5B4','#A96D55']},
  {name:'Colibrí', image:'Colibrí turquesa sobre rama y hojas.png', audio:'colibri.mp3', colors:['#168F91','#55C5B5','#E2B95C']},
  {name:'Cuervo', image:'Cuervo caricaturesco en rama.png', audio:'cuervo.mp3', colors:['#343B48','#6B7891','#B2A7A0']},
  {name:'Faisán', image:'Faisán colorido de estilo caricaturesco.png', audio:'faisan.mp3', colors:['#A84D35','#D5A34E','#467B68']},
  {name:'Guacamaya roja', image:'Guacamaya roja colorida en vuelo.png', audio:'guacamaya roja.mp3', colors:['#C83C32','#E9B94D','#2E8B72']},
  {name:'Guacamayo azul', image:'Guacamayo azul y amarillo caricaturesco.png', audio:'guacamayo azul.mp3', colors:['#2774B9','#E7C64D','#54A7A0']},
  {name:'Gallo', image:'Gallo caricaturesco multicolor con cola majestuosa.png', audio:'gallo.mp3', colors:['#B84A3D','#D7A747','#477C59']},
  {name:'Pavo real', image:'Pavo caricaturesco con cola vibrante.png', audio:'pavo real.mp3', colors:['#247D85','#3576A4','#C7A64D']},
  {name:'Quetzal', image:'Quetzal Adorable de Plumas Esmeralda.png', audio:'quetzal.mp3', colors:['#18866C','#3AAE91','#D8BA61']},
  {name:'Tucán', image:'Tucán colorido de estilo mascotín.png', audio:'tucan.mp3', colors:['#263B43','#E5A83E','#D85B45']}
];

const raw = name => 'https://raw.githubusercontent.com/yomismtz/Yom_Dental_Analisis_Dentales/develop/desktop-foundation/app/' + encodeURIComponent(name).replaceAll('%2F','/');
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


// Galería de personajes: 30 aves y sus ilustraciones dentales disponibles.
const characterRoot = 'https://raw.githubusercontent.com/yomismtz/Yom_Dental_Analisis_Dentales_VERCEL/feature/personajes-dentistas-aves/';
const assetUrl = path => characterRoot + path.split('/').map(encodeURIComponent).join('/');
async function renderDentistCharacters(){
  try {
    const response = await fetch(assetUrl('assets/personajes/dentistas_con_aves/catalogo_personajes.json'));
    if (!response.ok) throw new Error('No se pudo cargar el catálogo');
    const catalog = await response.json();
    const section = document.createElement('section');
    section.className = 'character-section';
    section.innerHTML = `
      <div class="character-heading">
        <p class="eyebrow">COLECCIÓN ESPECIAL</p>
        <h2>Dentistas y sus aves</h2>
        <p>30 identidades de aves con las ilustraciones de dentistas disponibles.</p>
      </div>
      <div class="character-grid"></div>`;
    const grid = section.querySelector('.character-grid');
    catalog.characters.forEach(character => {
      const card = document.createElement('article');
      card.className = 'character-card';
      const portrait = character.dentist_image || character.bird_image;
      const image = document.createElement('img');
      image.src = assetUrl(portrait);
      image.alt = character.dentist_image ? 'Dentista con ' + character.name : 'Ave: ' + character.name;
      image.loading = 'lazy';
      const heading = document.createElement('h3');
      heading.textContent = character.name;
      const note = document.createElement('p');
      note.textContent = character.dentist_image ? 'Dentista + ave' : 'Ave · ilustración de dentista pendiente';
      card.append(image, heading, note);
      grid.append(card);
    });
    document.querySelector('.shell').append(section);
  } catch (error) {
    console.error('Galería de personajes:', error);
  }
}
renderDentistCharacters();
