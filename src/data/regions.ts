// Regiones de Chile y sus comunas (arreglo JS para los selects dependientes Región -> Comuna).
// Región Metropolitana completa; en las demás regiones se incluyen las comunas principales.
export type RegionData = { name: string; communes: string[] };

export const REGIONS: RegionData[] = [
  {
    name: "Arica y Parinacota",
    communes: ["Arica", "Camarones", "Putre", "General Lagos"],
  },
  {
    name: "Tarapacá",
    communes: ["Iquique", "Alto Hospicio", "Pozo Almonte", "Pica", "Camiña", "Colchane", "Huara"],
  },
  {
    name: "Antofagasta",
    communes: ["Antofagasta", "Calama", "Mejillones", "Tocopilla", "Taltal", "San Pedro de Atacama", "Sierra Gorda", "María Elena"],
  },
  {
    name: "Atacama",
    communes: ["Copiapó", "Caldera", "Vallenar", "Chañaral", "Tierra Amarilla", "Diego de Almagro", "Huasco"],
  },
  {
    name: "Coquimbo",
    communes: ["La Serena", "Coquimbo", "Ovalle", "Illapel", "Vicuña", "Los Vilos", "Salamanca", "Andacollo"],
  },
  {
    name: "Valparaíso",
    communes: ["Valparaíso", "Viña del Mar", "Concón", "Quilpué", "Villa Alemana", "San Antonio", "Quillota", "Los Andes", "San Felipe", "Limache", "Olmué", "La Calera", "Casablanca", "Quintero", "Isla de Pascua"],
  },
  {
    name: "Metropolitana de Santiago",
    communes: [
      "Alhué", "Buin", "Calera de Tango", "Cerrillos", "Cerro Navia", "Colina", "Conchalí", "Curacaví",
      "El Bosque", "El Monte", "Estación Central", "Huechuraba", "Independencia", "Isla de Maipo",
      "La Cisterna", "La Florida", "La Granja", "La Pintana", "La Reina", "Lampa", "Las Condes",
      "Lo Barnechea", "Lo Espejo", "Lo Prado", "Macul", "Maipú", "María Pinto", "Melipilla", "Ñuñoa",
      "Padre Hurtado", "Paine", "Pedro Aguirre Cerda", "Peñaflor", "Peñalolén", "Pirque", "Providencia",
      "Pudahuel", "Puente Alto", "Quilicura", "Quinta Normal", "Recoleta", "Renca", "San Bernardo",
      "San Joaquín", "San José de Maipo", "San Miguel", "San Ramón", "Santiago", "Talagante", "Tiltil",
      "Vitacura",
    ],
  },
  {
    name: "Libertador General Bernardo O'Higgins",
    communes: ["Rancagua", "Machalí", "Rengo", "San Fernando", "Santa Cruz", "San Vicente", "Pichilemu", "Graneros", "Mostazal", "Requínoa", "Chimbarongo"],
  },
  {
    name: "Maule",
    communes: ["Talca", "Curicó", "Linares", "Constitución", "Cauquenes", "Parral", "San Javier", "Molina", "Maule", "San Clemente"],
  },
  {
    name: "Ñuble",
    communes: ["Chillán", "Chillán Viejo", "San Carlos", "Bulnes", "Quillón", "Coihueco", "Yungay", "Pinto"],
  },
  {
    name: "Biobío",
    communes: ["Concepción", "Talcahuano", "San Pedro de la Paz", "Chiguayante", "Hualpén", "Coronel", "Lota", "Penco", "Tomé", "Los Ángeles", "Lebu", "Cañete", "Arauco", "Mulchén", "Nacimiento"],
  },
  {
    name: "La Araucanía",
    communes: ["Temuco", "Padre Las Casas", "Villarrica", "Pucón", "Angol", "Victoria", "Lautaro", "Nueva Imperial", "Collipulli", "Traiguén", "Loncoche", "Freire"],
  },
  {
    name: "Los Ríos",
    communes: ["Valdivia", "La Unión", "Río Bueno", "Panguipulli", "Los Lagos", "Paillaco", "Lanco", "Mariquina"],
  },
  {
    name: "Los Lagos",
    communes: ["Puerto Montt", "Puerto Varas", "Osorno", "Castro", "Ancud", "Frutillar", "Llanquihue", "Quellón", "Calbuco", "Purranque", "Chaitén"],
  },
  {
    name: "Aysén del General Carlos Ibáñez del Campo",
    communes: ["Coyhaique", "Puerto Aysén", "Chile Chico", "Cochrane", "Cisnes", "Lago Verde", "Guaitecas", "O'Higgins", "Tortel", "Río Ibáñez"],
  },
  {
    name: "Magallanes y de la Antártica Chilena",
    communes: ["Punta Arenas", "Puerto Natales", "Porvenir", "Cabo de Hornos", "Primavera", "Timaúreu", "Laguna Blanca", "Río Verde", "San Gregorio", "Torres del Paine", "Antártica"],
  },
];

export const getCommunes = (region: string): string[] =>
  REGIONS.find((r) => r.name === region)?.communes ?? [];
