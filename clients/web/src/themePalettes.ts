export type PaletteId =
  | "buho_real"
  | "colibri"
  | "guacamayo_azul"
  | "guacamaya_roja"
  | "quetzal"
  | "faisan"
  | "ninfa"
  | "pavo_real"
  | "tucan"
  | "agapornis"
  | "colorin_siete_colores"
  | "flamenco"
  | "tangara_paraiso"
  | "gallo"
  | "cuervo"
  | "avestruz"
  | "buitre"
  | "cardenal"
  | "cisne"
  | "condor"
  | "loro_cabeza_amarilla"
  | "paloma"
  | "pato_anade"
  | "pelicano"
  | "pajaro_carpintero"
  | "cenzontle"
  | "chachalaca"
  | "golondrina"
  | "ruisenor"
  | "urraca";

export type PaletteColors = {
  plum: string;
  primary: string;
  accent: string;
  mint: string;
  background: string;
  surface: string;
  soft: string;
  border: string;
  text: string;
  muted: string;
};

export type PaletteSwatches = readonly [
  string, string, string, string, string, string, string, string
];

export type AvisPalette = {
  id: PaletteId;
  name: string;
  bird: string;
  birdImage: string;
  clinicLogoImage: string;
  /** Eight distinctive colors inspired by this bird's plumage and markings. */
  swatches: PaletteSwatches;
  /** Accessible semantic colors used by the interface and reports. */
  colors: PaletteColors;
};

export const AVIS_PALETTES: AvisPalette[] = [
  {
          id: "agapornis",
          name: "Agapornis",
          bird: "🦜",
          birdImage: import.meta.env.BASE_URL + "palette-birds/Agapornis colorido en rama (1).png",
          clinicLogoImage: import.meta.env.BASE_URL + "palette-logos/Logo YOM Dental Agaporni Multicolor.png",
          swatches: ["#328B50", "#347DB8", "#F5D94B", "#F8F5E9", "#F29B70", "#36BDB7", "#B59BCF", "#713D70"],
          colors: {plum: "#713D70", primary: "#328B50", accent: "#347DB8", mint: "#F8F5E9",
            background: "#F8F5E9", surface: "#FFFFFF", soft: "#36BDB7", border: "#B59BCF",
            text: "#713D70", muted: "#B59BCF",
          },
        },
  {
        id: "avestruz", name: "Avestruz", bird: "🪶",
        birdImage: import.meta.env.BASE_URL + "palette-birds/Avestruz.png",
        clinicLogoImage: import.meta.env.BASE_URL + "palette-logos/Yom_Dental_Avestruz.png",
        swatches: ["#6F5848", "#A88A72", "#D9C8B3", "#F7F3EC", "#B7A18C", "#526D63", "#3E3029", "#D8B65C"],
        colors: {plum:"#3E3029",primary:"#6F5848",accent:"#8A6A51",mint:"#F7F3EC",background:"#F7F3EC",surface:"#FFFFFF",soft:"#D9C8B3",border:"#A88A72",text:"#30251F",muted:"#655044"},
      },
  {
          id: "buho_real",
          name: "Búho real",
          bird: "🦉",
          birdImage: import.meta.env.BASE_URL + "palette-birds/Búho real sobre rama con hojas.png",
          clinicLogoImage: import.meta.env.BASE_URL + "palette-logos/Logo YOM Dental en tonos búho.png",
          swatches: ["#805137", "#452B25", "#C68A32", "#F0E2C9", "#C6A77F", "#D4BD99", "#89847E", "#F7F3E9"],
          colors: {plum: "#452B25", primary: "#805137", accent: "#452B25", mint: "#F0E2C9",
            background: "#F0E2C9", surface: "#FFFFFF", soft: "#D4BD99", border: "#89847E",
            text: "#33231D", muted: "#654735",
          },
        },
  {
        id: "buitre", name: "Buitre", bird: "🦅",
        birdImage: import.meta.env.BASE_URL + "palette-birds/Buitre.png",
        clinicLogoImage: import.meta.env.BASE_URL + "palette-logos/Logo dental Yom buitre.png",
        swatches: ["#4B4650", "#77717D", "#B7AEB3", "#F4F1EE", "#8C7770", "#A54D3F", "#D1B98B", "#29262D"],
        colors: {plum:"#29262D",primary:"#4B4650",accent:"#8C5146",mint:"#F4F1EE",background:"#F4F1EE",surface:"#FFFFFF",soft:"#D1B98B",border:"#B7AEB3",text:"#29262D",muted:"#62565B"},
      },
  {
        id: "cardenal", name: "Cardenal", bird: "🐦",
        birdImage: import.meta.env.BASE_URL + "palette-birds/Cardenal rojo sobre rama verde.png",
        clinicLogoImage: import.meta.env.BASE_URL + "palette-logos/Logotipo Yom Dental Cardenal.png",
        swatches: ["#B52232", "#7B1E2B", "#315D42", "#E8E2D2", "#D5A44D", "#F4F0E8", "#426B55", "#38272A"],
        colors: {plum:"#38272A",primary:"#9D2634",accent:"#315D42",mint:"#F4F0E8",background:"#F4F0E8",surface:"#FFFFFF",soft:"#E8E2D2",border:"#A88C75",text:"#38272A",muted:"#5F463F"},
      },
  {
      id: "cenzontle", name: "Cenzontle", bird: "🐦",
      birdImage: import.meta.env.BASE_URL + "palette-birds/Cenzontle cantor sobre rama.png",
      clinicLogoImage: import.meta.env.BASE_URL + "palette-logos/Logo dental YOM en tonos cenzontle (1).png",
      swatches: ["#77716B", "#B7A58A", "#D9C7A7", "#F6F1E7", "#657B5B", "#A65D43", "#3D4B43", "#292B2A"],
      colors: {plum:"#292B2A",primary:"#657B5B",accent:"#A65D43",mint:"#F6F1E7",background:"#F6F1E7",surface:"#FFFFFF",soft:"#D9C7A7",border:"#B7A58A",text:"#292B2A",muted:"#4F5C50"},
    },
  {
      id: "chachalaca", name: "Chachalaca", bird: "🐦",
      birdImage: import.meta.env.BASE_URL + "palette-birds/Chachalaca caricaturesca con plumaje colorido.png",
      clinicLogoImage: import.meta.env.BASE_URL + "palette-logos/Logotipo Dental Chachalaca en 3D.png",
      swatches: ["#5B6B3A", "#87964C", "#B8A65A", "#F3EBD5", "#A95D38", "#6C4935", "#D4C49A", "#30382B"],
      colors: {plum:"#30382B",primary:"#5B6B3A",accent:"#A95D38",mint:"#F3EBD5",background:"#F3EBD5",surface:"#FFFFFF",soft:"#D4C49A",border:"#B8A65A",text:"#30382B",muted:"#526044"},
    },
  {
        id: "cisne", name: "Cisne", bird: "🦢",
        birdImage: import.meta.env.BASE_URL + "palette-birds/Cisne blanco.png",
        clinicLogoImage: import.meta.env.BASE_URL + "palette-logos/Logo Yom Dental con Cisne.png",
        swatches: ["#E9EDF0", "#B8C5CF", "#718A9A", "#F8FAFB", "#D4C8C2", "#A68D85", "#4C6473", "#303C46"],
        colors: {plum:"#303C46",primary:"#536D7C",accent:"#536D7C",mint:"#F8FAFB",background:"#F8FAFB",surface:"#FFFFFF",soft:"#E9EDF0",border:"#B8C5CF",text:"#303C46",muted:"#536D7C"},
      },
  {
          id: "colibri",
          name: "Colibrí",
          bird: "🐦",
          birdImage: import.meta.env.BASE_URL + "palette-birds/Colibrí vectorial de colores vibrantes.png",
          clinicLogoImage: import.meta.env.BASE_URL + "palette-logos/Logo dental Yom en paleta Colibrí (2).png",
          swatches: ["#00A878", "#00C9C8", "#2675E8", "#7851C8", "#D63E9C", "#F2C94C", "#E84A6F", "#173F46"],
          colors: {plum: "#30204F", primary: "#087F5B", accent: "#663399", mint: "#F5FBF6",
            background: "#F7FAF7", surface: "#FFFFFF", soft: "#EAF3FA", border: "#B7D6CD",
            text: "#29233C", muted: "#4D5365",
          },
        },
  {
          id: "colorin_siete_colores",
          name: "Colorín siete colores",
          bird: "🐦",
          birdImage: import.meta.env.BASE_URL + "palette-birds/Colorín Siete Colores en Rama.png",
          clinicLogoImage: import.meta.env.BASE_URL + "palette-logos/Logo dental Colorn de 7 colorese.png",
          swatches: ["#2455C5", "#21A9D6", "#28A65A", "#E53945", "#F5D52D", "#F28B35", "#713F91", "#F5F1E6"],
          colors: {plum: "#064B3B", primary: "#064B3B", accent: "#21A9D6", mint: "#E53945",
            background: "#E53945", surface: "#FFFFFF", soft: "#F28B35", border: "#713F91",
            text: "#064B3B", muted: "#2455C5",
          },
        },
  {
        id: "condor", name: "Cóndor andino", bird: "🦅",
        birdImage: import.meta.env.BASE_URL + "palette-birds/Cóndor Andino.png",
        clinicLogoImage: import.meta.env.BASE_URL + "palette-logos/Logo Yom Dental con cóndor andino.png",
        swatches: ["#34343A", "#5B5960", "#A9A5A0", "#F1EEE8", "#9A5A43", "#C79B62", "#6F7778", "#28272B"],
        colors: {plum:"#28272B",primary:"#49474D",accent:"#9A5A43",mint:"#F1EEE8",background:"#F1EEE8",surface:"#FFFFFF",soft:"#C79B62",border:"#A9A5A0",text:"#28272B",muted:"#5B5960"},
      },
  {
          id: "cuervo",
          name: "Cuervo",
          bird: "🐦‍⬛",
          birdImage: import.meta.env.BASE_URL + "palette-birds/Cuervo caricaturesco en rama.png",
          clinicLogoImage: import.meta.env.BASE_URL + "palette-logos/Logo Yom Dental cuervo.png",
          swatches: ["#343B48", "#6B7891", "#B2A7A0", "#E7E5E2", "#222832", "#8994A5", "#5A4D50", "#F7F6F3"],
          colors: {plum: "#222832", primary: "#343B48", accent: "#6B7891", mint: "#F7F6F3",
            background: "#F7F6F3", surface: "#FFFFFF", soft: "#B2A7A0", border: "#8994A5",
            text: "#222832", muted: "#5A606C",
          },
        },
  {
          id: "faisan",
          name: "Faisán",
          bird: "🐦",
          birdImage: import.meta.env.BASE_URL + "palette-birds/Faisán colorido de estilo caricaturesco.png",
          clinicLogoImage: import.meta.env.BASE_URL + "palette-logos/Logo dental YOM con degradados Faisán.png",
          swatches: ["#B66A3C", "#8C2937", "#D5A63D", "#F1E2C8", "#69713B", "#315B79", "#67402D", "#292326"],
          colors: {plum: "#292326", primary: "#B66A3C", accent: "#8C2937", mint: "#F1E2C8",
            background: "#F1E2C8", surface: "#FFFFFF", soft: "#315B79", border: "#67402D",
            text: "#292326", muted: "#67402D",
          },
        },
  {
          id: "flamenco",
          name: "Flamenco",
          bird: "🦩",
          birdImage: import.meta.env.BASE_URL + "palette-birds/Flamenco rosa de estilo adhesivo.png",
          clinicLogoImage: import.meta.env.BASE_URL + "palette-logos/Logotipo Dental Rosa Flamingo en 3D.png",
          swatches: ["#F28CB5", "#E94F8B", "#F6B7C9", "#F7D9DF", "#E86A55", "#F3A47D", "#35313B", "#FFF7F3"],
          colors: {plum: "#8C2937", primary: "#8C2937", accent: "#E94F8B", mint: "#F7D9DF",
            background: "#F7D9DF", surface: "#FFFFFF", soft: "#F3A47D", border: "#35313B",
            text: "#8C2937", muted: "#8C2937",
          },
        },
  {
          id: "gallo",
          name: "Gallo",
          bird: "🐓",
          birdImage: import.meta.env.BASE_URL + "palette-birds/Gallo caricaturesco multicolor con cola majestuosa.png",
          clinicLogoImage: import.meta.env.BASE_URL + "palette-logos/Logo YOM Dental Gallo.png",
          swatches: ["#B84A3D", "#D7A747", "#477C59", "#F4E7C8", "#8F302C", "#E7A52B", "#315A42", "#282326"],
          colors: {plum: "#282326", primary: "#B84A3D", accent: "#D7A747", mint: "#F4E7C8",
            background: "#F4E7C8", surface: "#FFFFFF", soft: "#477C59", border: "#8F302C",
            text: "#282326", muted: "#654638",
          },
        },
  {
      id: "golondrina", name: "Golondrina", bird: "🐦",
      birdImage: import.meta.env.BASE_URL + "palette-birds/Golondrina.png",
      clinicLogoImage: import.meta.env.BASE_URL + "palette-logos/Logo YOM Dental Golondrina Glossy (1).png",
      swatches: ["#263D58", "#315F83", "#6F9EB4", "#F5F3EC", "#C5A36A", "#A9B9C1", "#3C454F", "#202B39"],
      colors: {plum:"#202B39",primary:"#315F83",accent:"#A8793E",mint:"#F5F3EC",background:"#F5F3EC",surface:"#FFFFFF",soft:"#D9E3E7",border:"#A9B9C1",text:"#202B39",muted:"#435A6B"},
    },
  {
          id: "guacamaya_roja",
          name: "Guacamaya roja",
          bird: "🦜",
          birdImage: import.meta.env.BASE_URL + "palette-birds/Guacamaya roja colorida en vuelo (1).png",
          clinicLogoImage: import.meta.env.BASE_URL + "palette-logos/Logotipo YOM Dental Guacamaya Roja Multicolor.png",
          swatches: ["#D52E35", "#8F2029", "#F4D22E", "#F8F5EC", "#EE8425", "#1766B2", "#32834D", "#242020"],
          colors: {plum: "#242020", primary: "#D52E35", accent: "#8F2029", mint: "#F8F5EC",
            background: "#F8F5EC", surface: "#FFFFFF", soft: "#1766B2", border: "#32834D",
            text: "#242020", muted: "#32834D",
          },
        },
  {
          id: "guacamayo_azul",
          name: "Guacamayo azul",
          bird: "🦜",
          birdImage: import.meta.env.BASE_URL + "palette-birds/Guacamayo azul y amarillo caricaturesco.png",
          clinicLogoImage: import.meta.env.BASE_URL + "palette-logos/Logotipo Yom Dental Guacamaya Azul.png",
          swatches: ["#1555A0", "#55A6D9", "#F2C544", "#F8F7F0", "#4C9B50", "#28AFAF", "#718A9C", "#202329"],
          colors: {plum: "#202329", primary: "#1555A0", accent: "#55A6D9", mint: "#F8F7F0",
            background: "#F8F7F0", surface: "#FFFFFF", soft: "#28AFAF", border: "#718A9C",
            text: "#202329", muted: "#52677B",
          },
        },
  {
        id: "loro_cabeza_amarilla", name: "Loro cabeza amarilla", bird: "🦜",
        birdImage: import.meta.env.BASE_URL + "palette-birds/Loro cabeza amarilla.png",
        clinicLogoImage: import.meta.env.BASE_URL + "palette-logos/Logotipo Yom Dental Loro.png",
        swatches: ["#26734B", "#F0C83D", "#2877A8", "#F7F4E8", "#D95B3E", "#75A65A", "#174B3A", "#30352D"],
        colors: {plum:"#174B3A",primary:"#26734B",accent:"#2877A8",mint:"#F7F4E8",background:"#F7F4E8",surface:"#FFFFFF",soft:"#E7DDAF",border:"#75A65A",text:"#173C30",muted:"#3F684F"},
      },
  {
          id: "ninfa",
          name: "Ninfa",
          bird: "🐦",
          birdImage: import.meta.env.BASE_URL + "palette-birds/Cacatúa Ninfa Adorable en Perfil.png",
          clinicLogoImage: import.meta.env.BASE_URL + "palette-logos/Logo dental Yom en paleta Ninfa.png",
          swatches: ["#C5C5C2", "#65676B", "#F4D64E", "#FAF9F4", "#E98143", "#E9DCC2", "#D99BA4", "#9B918A"],
          colors: {plum: "#9B918A", primary: "#C5C5C2", accent: "#65676B", mint: "#FAF9F4",
            background: "#FAF9F4", surface: "#FFFFFF", soft: "#E9DCC2", border: "#D99BA4",
            text: "#9B918A", muted: "#D99BA4",
          },
        },
  {
        id: "pajaro_carpintero", name: "Pájaro carpintero", bird: "🐦",
        birdImage: import.meta.env.BASE_URL + "palette-birds/Pájaro Carpintero en el Tronco.png",
        clinicLogoImage: import.meta.env.BASE_URL + "palette-logos/Logotipo Yom Dental pájaro carpintero.png",
        swatches: ["#B83232", "#8E242B", "#252B2A", "#F2EEE5", "#D5B47A", "#607C58", "#4A3830", "#D9D2C4"],
        colors: {plum:"#302522",primary:"#A72E32",accent:"#607C58",mint:"#F2EEE5",background:"#F2EEE5",surface:"#FFFFFF",soft:"#D9D2C4",border:"#A98A67",text:"#302522",muted:"#60483B"},
      },
  {
        id: "paloma", name: "Paloma", bird: "🕊️",
        birdImage: import.meta.env.BASE_URL + "palette-birds/Paloma lavanda sobre rama verde.png",
        clinicLogoImage: import.meta.env.BASE_URL + "palette-logos/Logotipo Yom Dental Paloma.png",
        swatches: ["#8D7BA8", "#B8A9C8", "#D9D2E2", "#F7F5F8", "#8FA58B", "#5E7661", "#C8B9AA", "#443B50"],
        colors: {plum:"#443B50",primary:"#75618D",accent:"#5E7661",mint:"#F7F5F8",background:"#F7F5F8",surface:"#FFFFFF",soft:"#D9D2E2",border:"#B8A9C8",text:"#443B50",muted:"#655A70"},
      },
  {
        id: "pato_anade", name: "Pato ánade", bird: "🦆",
        birdImage: import.meta.env.BASE_URL + "palette-birds/Pato ánade.png",
        clinicLogoImage: import.meta.env.BASE_URL + "palette-logos/Logo Yom Dental Pato aande.png",
        swatches: ["#315B4B", "#80623E", "#B68B50", "#F5F0E5", "#477D88", "#B8A88B", "#293D35", "#D3C9B7"],
        colors: {plum:"#293D35",primary:"#315B4B",accent:"#477D88",mint:"#F5F0E5",background:"#F5F0E5",surface:"#FFFFFF",soft:"#D3C9B7",border:"#B8A88B",text:"#293D35",muted:"#526B5C"},
      },
  {
          id: "pavo_real",
          name: "Pavo real",
          bird: "🦚",
          birdImage: import.meta.env.BASE_URL + "palette-birds/Pavo caricaturesco con cola vibrante.png",
          clinicLogoImage: import.meta.env.BASE_URL + "palette-logos/Logo dental Yom en tonos pavorreal.png",
          swatches: ["#175A9B", "#087B55", "#16A9A5", "#124B59", "#D6AD37", "#A66B36", "#684A91", "#164536"],
          colors: {plum: "#164536", primary: "#175A9B", accent: "#087B55", mint: "#124B59",
            background: "#124B59", surface: "#FFFFFF", soft: "#A66B36", border: "#684A91",
            text: "#164536", muted: "#684A91",
          },
        },
  {
        id: "pelicano", name: "Pelícano", bird: "🐦",
        birdImage: import.meta.env.BASE_URL + "palette-birds/Pelícano.png",
        clinicLogoImage: import.meta.env.BASE_URL + "palette-logos/Logotipo Yom Dental con pelícano multicolor.png",
        swatches: ["#4E7184", "#86A9B8", "#D7E2E5", "#F6F7F4", "#D18A67", "#A9B5A0", "#354B5A", "#C8B69B"],
        colors: {plum:"#354B5A",primary:"#4E7184",accent:"#A85E42",mint:"#F6F7F4",background:"#F6F7F4",surface:"#FFFFFF",soft:"#D7E2E5",border:"#86A9B8",text:"#354B5A",muted:"#536E7D"},
      },
  {
          id: "quetzal",
          name: "Quetzal",
          bird: "🪶",
          birdImage: import.meta.env.BASE_URL + "palette-birds/Quetzal Adorable de Plumas Esmeralda.png",
          clinicLogoImage: import.meta.env.BASE_URL + "palette-logos/Logotipo Yom Dental quetzal.png",
          swatches: ["#087D50", "#36A96A", "#16B5A8", "#F7F4E8", "#C63B43", "#E7C94D", "#277DB0", "#064B3B"],
          colors: {plum: "#064B3B", primary: "#087D50", accent: "#36A96A", mint: "#F7F4E8",
            background: "#F7F4E8", surface: "#FFFFFF", soft: "#E7C94D", border: "#277DB0",
            text: "#064B3B", muted: "#277DB0",
          },
        },
  {
      id: "ruisenor", name: "Ruiseñor", bird: "🐦",
      birdImage: import.meta.env.BASE_URL + "palette-birds/Pajarito cantor sobre rama con hojas.png",
      clinicLogoImage: import.meta.env.BASE_URL + "palette-logos/Logotipo YOM Dental en tonos ruiseñor.png",
      swatches: ["#7A513B", "#A97850", "#D1AE7B", "#F5F0E5", "#536B50", "#9C4E3F", "#39463A", "#2D2925"],
      colors: {plum:"#2D2925",primary:"#536B50",accent:"#9C4E3F",mint:"#F5F0E5",background:"#F5F0E5",surface:"#FFFFFF",soft:"#D1AE7B",border:"#A97850",text:"#2D2925",muted:"#5C4939"},
    },
  {
          id: "tangara_paraiso",
          name: "Tángara del paraíso",
          bird: "🐦",
          birdImage: import.meta.env.BASE_URL + "palette-birds/Tángara del paraíso sobre una rama.png",
          clinicLogoImage: import.meta.env.BASE_URL + "palette-logos/Logotipo Yom DentalTángara del paraíso.png",
          swatches: ["#164FA8", "#087F65", "#24B7B0", "#F0D52C", "#E84A42", "#F28B32", "#252B38", "#F5F3E9"],
          colors: {plum: "#123B78", primary: "#123B78", accent: "#087F65", mint: "#F0D52C",
            background: "#F0D52C", surface: "#FFFFFF", soft: "#F28B32", border: "#252B38",
            text: "#123B78", muted: "#123B78",
          },
        },
  {
          id: "tucan",
          name: "Tucán",
          bird: "🐦",
          birdImage: import.meta.env.BASE_URL + "palette-birds/Tucán colorido de estilo mascotín.png",
          clinicLogoImage: import.meta.env.BASE_URL + "palette-logos/Logotipo Yom Dental Tucán en degradado tropical.png",
          swatches: ["#171717", "#F4D52F", "#F28A24", "#F7F4EA", "#D94B2B", "#D9A43B", "#929292", "#365B43"],
          colors: {plum: "#365B43", primary: "#171717", accent: "#F4D52F", mint: "#F7F4EA",
            background: "#F7F4EA", surface: "#FFFFFF", soft: "#D9A43B", border: "#929292",
            text: "#365B43", muted: "#929292",
          },
        },
  {
      id: "urraca", name: "Urraca", bird: "🐦",
      birdImage: import.meta.env.BASE_URL + "palette-birds/Urraca colorida en una rama.png",
      clinicLogoImage: import.meta.env.BASE_URL + "palette-logos/Logotipo dental YOM metálico.png",
      swatches: ["#252A32", "#48596B", "#8799A7", "#F3F4F2", "#C4A66A", "#6D7880", "#D6DCE0", "#202329"],
      colors: {plum:"#202329",primary:"#48596B",accent:"#A17D3F",mint:"#F3F4F2",background:"#F3F4F2",surface:"#FFFFFF",soft:"#D6DCE0",border:"#8799A7",text:"#202329",muted:"#4B5963"},
    }

];

export function getAvisPalette(id: string): AvisPalette {
  return AVIS_PALETTES.find((palette) => palette.id === id) ?? AVIS_PALETTES.find((palette) => palette.id === "colibri")!;
}

function hexRgb(hex: string): [number, number, number] {
  const value = hex.replace("#", "");
  return [0, 2, 4].map((index) => parseInt(value.slice(index, index + 2), 16)) as [number, number, number];
}

function luminance(hex: string): number {
  const channels = hexRgb(hex).map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(first: string, second: string): number {
  const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

function blendWithWhite(hex: string, amount: number): string {
  const channels = hexRgb(hex).map((channel) => Math.round(channel + (255 - channel) * amount));
  return "#" + channels.map((channel) => channel.toString(16).padStart(2, "0")).join("");
}

function darkenUntilReadable(hex: string, against = "#FFFFFF"): string {
  let result = hex;
  for (let amount = 0; amount <= 0.8 && contrastRatio(result, against) < 4.5; amount += 0.04) {
    const channels = hexRgb(hex).map((channel) => Math.round(channel * (1 - amount)));
    result = "#" + channels.map((channel) => channel.toString(16).padStart(2, "0")).join("");
  }
  return contrastRatio(result, against) >= 4.5 ? result : "#263238";
}

function readableSurface(hex: string, foreground: string): string {
  let result = hex;
  for (let amount = 0; amount <= 0.96 && contrastRatio(foreground, result) < 4.5; amount += 0.04) {
    result = blendWithWhite(hex, amount);
  }
  return contrastRatio(foreground, result) >= 4.5 ? result : "#F4F6F5";
}

export function applyAvisPalette(palette: AvisPalette): void {
  const root = document.documentElement;
  // Los colores de plumaje se conservan en los muestrarios; las superficies
  // funcionales y los tonos de texto se ajustan para cumplir WCAG AA (4.5:1).
  const plum = darkenUntilReadable(palette.colors.plum, "#FFFFFF");
  const primary = darkenUntilReadable(palette.colors.primary);
  const accent = darkenUntilReadable(palette.colors.accent);
  const background = readableSurface(palette.colors.background, plum);
  const soft = readableSurface(palette.colors.soft, plum);
  const darkenForSurfaces = (hex: string, surfaces: string[]): string => {
    let result = hex;
    for (let amount = 0; amount <= 0.92; amount += 0.02) {
      if (surfaces.every((surface) => contrastRatio(result, surface) >= 4.5)) return result;
      const channels = hexRgb(hex).map((channel) => Math.round(channel * (1 - amount)));
      result = "#" + channels.map((channel) => channel.toString(16).padStart(2, "0")).join("");
    }
    return "#263238";
  };
  const readableTextSurfaces = ["#FFFFFF", background, soft];
  const muted = darkenForSurfaces(palette.colors.muted, readableTextSurfaces);
  const readableText = darkenForSurfaces(palette.colors.text, readableTextSurfaces);
  const variables: Record<string, string> = {
    "--avis-plum": plum,
    "--avis-primary": primary,
    "--avis-accent": accent,
    "--avis-mint": palette.colors.mint,
    "--avis-background": background,
    "--avis-surface": "#FFFFFF",
    "--avis-soft": soft,
    "--avis-border": palette.colors.border,
    "--avis-text": readableText,
    "--avis-muted": muted,
  };
  Object.entries(variables).forEach(([name, value]) => root.style.setProperty(name, value));
}
