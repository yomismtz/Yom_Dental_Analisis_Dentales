import type { PaletteId } from "./themePalettes";

export type BirdProfile = {
  scientificName: string;
  description: string;
};

// Cada descripción combina un rasgo del ave con una reflexión educativa complementaria.
// Las comparaciones son didácticas y no implican equivalencias anatómicas entre aves y humanos.
export const BIRD_PROFILES: Record<PaletteId, BirdProfile> = {
  agapornis: {
    scientificName: "Agapornis spp. · inseparables",
    description: "Son loros pequeños y sociales. Como otros loros, tienen dos dedos hacia delante y dos hacia atrás; esta disposición les ayuda a sujetarse y manipular alimento. La relación entre estructura y función recuerda que en ortodoncia no se observa solo la posición dental: también se estudian función, hábitos y relaciones entre estructuras.",
  },
  buho_real: {
    scientificName: "Bubo bubo · búho real",
    description: "Sus grandes ojos miran al frente y su disco facial ayuda a dirigir el sonido hacia los oídos. Sus plumas especiales favorecen un vuelo muy silencioso. Su disco facial invita a observar referencias anatómicas y orientación. En cefalometría, los puntos y planos de referencia deben identificarse con precisión antes de medir.",
  },
  colibri: {
    scientificName: "Trochilidae · colibríes",
    description: "Pueden mantenerse suspendidos en el aire gracias al movimiento rápido y particular de sus alas; su pico y lengua están adaptados a obtener néctar. Su adaptación especializada ilustra que la forma está relacionada con la función. En ortodoncia se valoran conjuntamente forma de arcadas, posición dentaria y función.",
  },
  guacamayo_azul: {
    scientificName: "Anodorhynchus / Ara · guacamayos azules",
    description: "Su pico curvo y robusto puede abrir frutos y semillas muy duros. Sus patas prensiles les permiten sujetar alimento mientras lo manipulan. Es una oportunidad para hablar de función masticatoria y adaptación de las estructuras. En pacientes, la evaluación de la oclusión considera contactos y función, no solo estética.",
  },
  guacamaya_roja: {
    scientificName: "Ara macao · guacamaya roja",
    description: "Combina rojo, amarillo y azul en las alas. Usa el pico fuerte y las patas para manipular frutos y semillas. La combinación de rasgos visibles recuerda el análisis integral: perfil, sonrisa, tejidos blandos y relaciones dentoesqueléticas se interpretan en conjunto.",
  },
  quetzal: {
    scientificName: "Pharomachrus mocinno · quetzal resplandeciente",
    description: "El macho desarrolla largas plumas caudales durante la época reproductiva. Se alimenta principalmente de frutos, aunque también consume otros pequeños organismos. Sus cambios de plumaje según etapa y sexo recuerdan que la edad y el desarrollo importan. En ortodoncia, la maduración y el crecimiento modifican la planificación y el momento de intervención.",
  },
  faisan: {
    scientificName: "Phasianus colchicus · faisán común",
    description: "El macho suele presentar plumaje más vistoso y cola larga, mientras que la hembra tiene tonos discretos que ayudan al camuflaje: es un ejemplo de dimorfismo sexual. Permite introducir la variabilidad biológica: las referencias de crecimiento y desarrollo deben interpretarse considerando edad, sexo y características individuales.",
  },
  ninfa: {
    scientificName: "Nymphicus hollandicus · cacatúa ninfa",
    description: "Su cresta móvil cambia de posición según el estado de alerta y la conducta. Las manchas anaranjadas de las mejillas son un rasgo muy reconocible. La cresta es un ejemplo de rasgo dinámico; en la exploración clínica también distinguimos estructuras en reposo y en movimiento, como labios, sonrisa y función muscular.",
  },
  pavo_real: {
    scientificName: "Pavo cristatus · pavo real",
    description: "La gran cola ornamental del macho está formada por plumas supracaudales con ocelos; se despliega durante el cortejo. Su exhibición muestra cómo la apariencia influye en la percepción visual. En ortodoncia estética se analiza la sonrisa, pero debe equilibrarse con función, estabilidad y salud.",
  },
  tucan: {
    scientificName: "Ramphastidae · tucanes",
    description: "Aunque parece pesado, su gran pico es ligero por su estructura interna. También participa en el intercambio de calor y facilita alcanzar frutos. Es un ejemplo claro de que el tamaño aparente no cuenta toda la historia: en análisis craneofacial se valoran proporciones, posición y relaciones, no una medida aislada.",
  },
  colorin_siete_colores: {
    scientificName: "Nombre común usado para esta paleta",
    description: "Su plumaje multicolor inspira una paleta de contrastes. En las aves, los patrones de color pueden ayudar al reconocimiento entre especies y al cortejo. Así como un patrón se interpreta por el conjunto de sus rasgos, el diagnóstico ortodóncico integra varias mediciones y hallazgos; un solo ángulo no define por sí mismo una maloclusión.",
  },
  flamenco: {
    scientificName: "Phoenicopterus spp. · flamencos",
    description: "Su color rosado procede de pigmentos carotenoides presentes en su alimentación. Filtran alimento del agua con un pico especializado. Su pico especializado recuerda la relación entre morfología y función. En ortodoncia se estudian forma de arcadas, engranaje dentario y funciones orales de manera conjunta.",
  },
  tangara_paraiso: {
    scientificName: "Tangara chilensis · tángara del paraíso",
    description: "Su plumaje reúne varios colores muy contrastantes. Habita bosques tropicales y suele buscar frutos en el dosel. La diversidad de colores sirve como metáfora de un análisis por componentes: esquelético, dental y tejidos blandos aportan información distinta que debe integrarse.",
  },
  gallo: {
    scientificName: "Gallus gallus domesticus · gallo doméstico",
    description: "La cresta y las barbillas son tejidos muy vascularizados. El canto puede funcionar como señal territorial y social. Sus rasgos externos permiten conversar sobre variación individual y dimorfismo. En ortodoncia, las normas cefalométricas son referencias poblacionales, no moldes idénticos para cada persona.",
  },
  cuervo: {
    scientificName: "Corvus · cuervos",
    description: "Varias especies de córvidos destacan por resolver problemas, recordar situaciones y utilizar herramientas; sus capacidades varían según la especie. Su capacidad para resolver problemas inspira el razonamiento clínico: medir es solo el inicio; después hay que interpretar datos, contexto y objetivos del tratamiento.",
  },
};
