/* ═══════════════════════════════════════════════════════════════
   DA-2026 · 5-JOB · Radar diario de vacantes
   ─────────────────────────────────────────────────────────────
   Corre en GitHub Actions. Del lado servidor porque varias de estas
   APIs no exponen CORS y porque el trabajo pesado —deduplicar,
   puntuar y filtrar— no tiene por qué repetirse en cada carga.

   EL PROBLEMA QUE RESUELVE, medido antes de escribir una línea:
   de 100 vacantes de RemoteOK, CERO declaran aceptar candidatos de
   LatAm. En Remotive, 56%. El mayor desperdicio de tiempo de alguien
   que busca empleo remoto desde Colombia no es encontrar vacantes:
   es descubrir a mitad de la postulación que eran solo para EE. UU.
   Por eso la elegibilidad es un FILTRO DURO, no un punto más.

   Y volcar una API cruda produce ruido: buscar "data analyst" en
   Remotive devuelve "Sales Jedi" y "Remote Office Assistant" porque
   busca en la descripción. Acá se puntúa por título y stack, y cada
   vacante muestra POR QUÉ salió — un puntaje sin motivo es una caja
   negra, y este proyecto no las usa.

   DOS EJES SEPARADOS, aprendido a los golpes:
     · AFINIDAD     = qué tan parecido es el puesto a lo que hacés.
     · ELEGIBILIDAD = si te dejan postularte desde Colombia.
   Mezclarlos hacía que un empleo de marketing en Bogotá calificara
   solo por decir "LatAm". La región ya no suma afinidad.

   Sin dependencias: fetch global de Node 18+.
═══════════════════════════════════════════════════════════════ */

import { writeFile, mkdir, readFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { leerPrevio } from './_prev.mjs';

const OUT = 'frontend/data/jobs-feed.json';
const EMPRESAS_FILE = 'frontend/data/jobs-companies.json';
const UA = 'Mozilla/5.0 (compatible; da-2026-cerebro/1.0; +https://github.com/Mikel696/da-2026)';

/* Get on Board (bolsa de LatAm) y Himalayas (remoto; `country=CO` = solo las que aceptan Colombia) se buscan
   con las palabras del rol: sus listas generales traen sobre todo desarrollo. Sumadas el 9-dic-2026. */
const Q_GOB = ['automatizacion', 'automation', 'implementacion', 'implementation', 'onboarding', 'procesos', 'rpa', 'power automate', 'inteligencia artificial', 'ai operations'];
const Q_HIM = ['implementation', 'automation', 'onboarding', 'process improvement', 'ai operations', 'ai automation', 'rpa', 'power automate', 'solutions consultant'];
const FUENTES = [
  { n: 'RemoteOK',  u: 'https://remoteok.com/api',                       parse: 'remoteok' },
  { n: 'Remotive',  u: 'https://remotive.com/api/remote-jobs',           parse: 'remotive' },
  { n: 'Jobicy',    u: 'https://jobicy.com/api/v2/remote-jobs?count=50', parse: 'jobicy' },
  { n: 'Arbeitnow', u: 'https://www.arbeitnow.com/api/job-board-api',    parse: 'arbeitnow' },
  { n: 'Get on Board', parse: 'getonbrd',
    us: Q_GOB.map(q => `https://www.getonbrd.com/api/v0/search/jobs?query=${encodeURIComponent(q)}&per_page=100&expand=${encodeURIComponent('["company"]')}`) },
  { n: 'Himalayas', parse: 'himalayas',
    us: Q_HIM.flatMap(q => [1, 2].map(p => `https://himalayas.app/jobs/api/search?q=${encodeURIComponent(q)}&country=CO&sort=recent&page=${p}`)) }
];

/* Endpoints de los ATS, verificados con petición real el 2026-08-13.
   Dan MUCHA mejor señal que los portales remotos: son empresas
   concretas, con ubicación explícita, y contratan en LatAm. */
const ATS = {
  greenhouse: s => `https://boards-api.greenhouse.io/v1/boards/${s}/jobs?content=true`,
  lever:      s => `https://api.lever.co/v0/postings/${s}?mode=json`,
  ashby:      s => `https://api.ashbyhq.com/posting-api/job-board/${s}`
};

const MAX_DIAS = 30;   // más viejo que esto suele estar cubierto
const TOP = 60;

/* ═══ AFINIDAD ═══
   El perfil REAL de Miguel: Reconciliations Analyst en Simetrik ·
   Ing. de Sistemas CUN · SQL, Excel, Power BI, conciliaciones,
   contabilidad AP/AR · español nativo, inglés en progreso. */

/* ROL — al menos UNA tiene que aparecer para que la vacante entre.
   Rol objetivo desde el 24-nov-2026 (14-WORK · Mapa del rol): implementador de procesos con IA.
   Sus tres familias van primero y pesan más; el perfil anterior se queda debajo. */
const SENALES_ROL = [
  { re: /(implementation (specialist|consultant|analyst|manager|lead)|analista de implementaci|consultor(a)? de implementaci|onboarding (specialist|lead|manager)|deployment strategist|professional services)/i, p: 12, t: 'implementación — rol objetivo', soloTitulo: true },
  { re: /(automation (analyst|specialist|lead|consultant|strategist)|analista de automatizaci|automatizaci[oó]n de procesos|process automation|\brpa\b|power automate|power platform|hiperautomatizaci|low.?code)/i, p: 12, t: 'automatización de procesos — rol objetivo', soloTitulo: true },
  { re: /(ai operations|ai automation|ai (process|enablement|adoption|transformation)|agentic process|transformaci[oó]n (digital )?e ia|procesos con ia|ia aplicada)/i, p: 12, t: 'IA en operaciones — rol objetivo', soloTitulo: true },
  { re: /(process (analyst|owner|improvement|excellence)|analista de procesos|ingenier[oa] de procesos|business process|mejora continua)/i, p: 8, t: 'procesos', soloTitulo: true },
  { re: /(reconcil|conciliaci)/i,                              p: 12, t: 'conciliaciones — tu especialidad' },
  { re: /(data analyst|analista de datos)/i,                   p: 10, t: 'analista de datos' },
  { re: /(business intelligence|bi analyst|analista bi)/i,     p: 10, t: 'BI' },
  { re: /(financial analyst|analista financiero)/i,            p: 9,  t: 'analista financiero' },
  { re: /(accounts payable|accounts receivable|contabilidad|accounting|bookkeep)/i, p: 7, t: 'contabilidad' },
  { re: /(reporting analyst|analytics (analyst|specialist|manager)|data (engineer|specialist|scientist))/i, p: 7, t: 'analítica' },
  { re: /(operations analyst|analista de operaciones|business analyst|analista de negocio)/i, p: 6, t: 'analista de operaciones o negocio' },
  { re: /(analyst|analista)/i,                                 p: 4,  t: 'puesto de analista' }
];

/* APOYO — suman afinidad pero NO califican por sí solas. */
const SENALES_APOYO = [
  { re: /(sql)/i,                                              p: 8, t: 'SQL' },
  { re: /(power ?bi|powerbi)/i,                                p: 8, t: 'Power BI' },
  { re: /(excel|spreadsheet|google sheets)/i,                  p: 5, t: 'Excel' },
  { re: /(python|pandas)/i,                                    p: 5, t: 'Python' },
  { re: /(tableau|looker|metabase|qlik)/i,                     p: 4, t: 'herramientas BI' },
  { re: /(etl|data pipeline|automatiz|automation|n8n|zapier)/i, p: 6, t: 'automatización' },
  { re: /(fintech|payments|pagos|banking|banca|financial services)/i, p: 7, t: 'fintech o banca' },
  { re: /(saas|b2b)/i,                                         p: 3, t: 'SaaS B2B' },
  { re: /(spanish|español|bilingual|biling)/i,                 p: 6, t: 'piden español' }
];

/* CONTRA — se evalúan SOLO contra el cargo, nunca contra la descripción.
   Un puesto de analista en una empresa de ventas no es un puesto de
   ventas: castigarlo por la palabra "sales" del texto dejaba el radar
   en cero resultados. */
const CONTRA = [
  { re: /(senior|sr\.|lead|principal|head of|director|chief)/i, p: -6,  t: 'perfil senior' },
  { re: /(devops|kubernetes|golang|rust|android|ios|frontend|backend|back-end|fullstack|full-stack|software engineer|developer|programador)/i, p: -10, t: 'perfil de desarrollo' },
  { re: /(sales|account executive|marketing|paid media|growth|brand|recruit|talent acquisition|designer|copywriter|customer (happiness|success|support)|legal|lawyer|payroll|nurse|teacher|docente)/i, p: -12, t: 'otra disciplina' },
  { re: /(m\/f\/d|m\/w\/d|deutsch|german)/i,                   p: -6,  t: 'mercado alemán' }
];

/* Mercado alemán: se cuela por todos lados y no te sirve. La penalización
   de arriba mira solo el cargo, y así pasaban "Data Analyst Schwerpunkt
   Healthcare" o cualquier vacante de una GmbH. Esto lo descarta de raíz
   mirando también la empresa y palabras inequívocas del texto. */
const MERCADO_ALEMAN = /(gmbh|\bag\b|werkstudent|schwerpunkt|mitarbeiter|festanstellung|unbefristet|standort|m\/w\/d|m\/f\/d|\(d\/m\/w\)|berufserfahrung)/i;
const esAleman = j =>
  MERCADO_ALEMAN.test(`${j.empresa || ''} ${j.titulo || ''}`) ||
  (/(deutschland|münchen|munich|berlin|hamburg|frankfurt|köln|stuttgart)/i.test(j.ubicacion || ''));

/* ═══ ELEGIBILIDAD — el filtro que ahorra el tiempo de verdad ═══ */
const ABIERTO = /latam|latin ?america|colombia|americas|worldwide|anywhere|global|south america|cualquier pa[ií]s/i;
const CERRADO = /(usa only|us only|united states only|must be located in the us|eu only|europe only|uk only|canada only|india only|deutschland)/i;

function elegibilidad(txt) {
  const s = String(txt || '').trim();
  if (!s) return { estado: 'desconocida', nota: 'la vacante no declara desde dónde se puede trabajar' };
  if (CERRADO.test(s)) return { estado: 'cerrada', nota: 'restringida a otra región' };
  if (ABIERTO.test(s)) return { estado: 'abierta', nota: 'acepta LatAm o es global' };
  if (/^(usa|united states|us|canada|uk|india|germany)$/i.test(s)) return { estado: 'cerrada', nota: 'solo ' + s };
  return { estado: 'dudosa', nota: 'no menciona LatAm — hay que leer la oferta' };
}

/* ═══ Normalizadores ═══ */
const limpia = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();

const PARSERS = {
  remoteok: raw => (Array.isArray(raw) ? raw.slice(1) : []).map(j => ({
    titulo: j.position, empresa: j.company, url: j.url || `https://remoteok.com/l/${j.id}`,
    fecha: j.date ? new Date(j.date).toISOString() : null,
    ubicacion: j.location || '', tags: j.tags || [], remoto: true,
    desc: limpia(j.description).slice(0, 6000),
    salario: j.salary_min ?`US$${Math.round(j.salary_min / 1000)}k a ${Math.round(j.salary_max / 1000)}k` : null
  })),
  remotive: raw => (raw?.jobs || []).map(j => ({
    titulo: j.title, empresa: j.company_name, url: j.url,
    fecha: j.publication_date ? new Date(j.publication_date).toISOString() : null,
    ubicacion: j.candidate_required_location || '', tags: j.tags || [], remoto: true,
    desc: limpia(j.description).slice(0, 6000), salario: j.salary || null
  })),
  jobicy: raw => (raw?.jobs || []).map(j => ({
    titulo: j.jobTitle, empresa: j.companyName, url: j.url,
    fecha: j.pubDate ? new Date(j.pubDate).toISOString() : null,
    ubicacion: j.jobGeo || '', tags: [].concat(j.jobIndustry || [], j.jobLevel || []), remoto: true,
    desc: limpia(j.jobExcerpt).slice(0, 6000),
    salario: j.annualSalaryMin ? `US$${Math.round(j.annualSalaryMin / 1000)}k+` : null
  })),
  arbeitnow: raw => (raw?.data || []).map(j => ({
    titulo: j.title, empresa: j.company_name, url: j.url,
    fecha: j.created_at ? new Date(j.created_at * 1000).toISOString() : null,
    ubicacion: j.location || '', tags: j.tags || [], remoto: j.remote === true,
    desc: limpia(j.description).slice(0, 6000), salario: null
  })),
  getonbrd: raw => (raw?.data || []).map(x => {
    const a = x.attributes || {}, m = a.remote_modality || '';
    return {
      titulo: a.title, empresa: a.company?.data?.attributes?.name || '', url: x.links?.public_url,
      fecha: a.published_at ? new Date(a.published_at * 1000).toISOString() : null,
      // fully_remote: desde cualquier país; remote_local: remoto solo para quien vive en el país de la oferta
      ubicacion: m === 'fully_remote' ? 'Remoto desde cualquier país' : m === 'remote_local' ? 'Remoto, solo residentes de un país' : (a.countries || []).join(', '),
      remoto: /remote/.test(m), tags: [a.category_name].filter(Boolean),
      desc: limpia([a.description, a.functions, a.desirable].join(' ')).slice(0, 6000), salario: null
    };
  }),
  himalayas: raw => (raw?.jobs || []).map(j => {
    const r = j.locationRestrictions || [];
    return {
      titulo: j.title, empresa: j.companyName, url: j.guid || j.applicationLink,
      fecha: j.pubDate ? new Date(j.pubDate * 1000).toISOString() : null,
      ubicacion: !r.length ? 'Remoto desde cualquier país' : r.includes('Colombia') ? 'Remoto desde Colombia' + (r.length > 1 ? ` y ${r.length - 1} ${r.length === 2 ? 'país' : 'países'} más` : '') : 'Remoto: ' + r.join(', '),
      remoto: true, tags: j.categories || [],
      desc: limpia(j.description).slice(0, 6000), salario: null
    };
  }),
  greenhouse: (raw, emp) => (raw?.jobs || []).map(j => ({
    titulo: j.title, empresa: emp.nombre, url: j.absolute_url,
    fecha: (j.first_published || j.updated_at) ? new Date(j.first_published || j.updated_at).toISOString() : null,
    ubicacion: j.location?.name || '',
    tags: (j.metadata || []).map(m => m.value).filter(x => typeof x === 'string'),
    desc: limpia(j.content || '').slice(0, 6000), salario: null, esAts: true
  })),
  lever: (raw, emp) => (Array.isArray(raw) ? raw : []).map(j => ({
    titulo: j.text, empresa: emp.nombre, url: j.hostedUrl,
    fecha: j.createdAt ? new Date(j.createdAt).toISOString() : null,
    ubicacion: j.categories?.location || '', remoto: /remote/i.test(j.workplaceType || ''),
    tags: [j.categories?.team, j.categories?.commitment].filter(Boolean),
    desc: limpia(j.descriptionPlain || '').slice(0, 6000), salario: null, esAts: true
  })),
  ashby: (raw, emp) => (raw?.jobs || []).map(j => ({
    titulo: j.title, empresa: emp.nombre, url: j.jobUrl || j.applyUrl,
    fecha: j.publishedAt ? new Date(j.publishedAt).toISOString() : null,
    ubicacion: [j.location, ...(j.secondaryLocations || []).map(l => l.location || l)].filter(Boolean).join(', '),
    remoto: j.isRemote === true || /remote/i.test(j.workplaceType || ''),
    tags: [j.department, j.team, j.employmentType].filter(Boolean),
    desc: limpia(j.descriptionPlain || '').slice(0, 6000), salario: null, esAts: true
  }))
};


/* ═══ VENTAJA COMPETITIVA · palabras que el filtro automático busca ═══
   Greenhouse, Lever y Ashby descartan CVs por coincidencia de palabras
   ANTES de que un humano los lea. La mayoría de los aspirantes manda el
   mismo CV genérico a todo. Saber qué términos exactos pide CADA vacante
   y ajustar el CV a eso es la diferencia entre pasar el filtro o no.

   Vocabulario cerrado a propósito: solo términos verificables en el texto.
   Nada de inferir habilidades que la oferta no nombra. */
const VOCABULARIO = [
  'SQL','Python','Power BI','Tableau','Looker','Excel','Google Sheets','R','SAS','SPSS',
  'ETL','Airflow','dbt','Snowflake','BigQuery','Redshift','Databricks','Spark','Hadoop',
  'AWS','Azure','GCP','Docker','Git','API','REST','Postgres','MySQL','MongoDB','NoSQL',
  'Salesforce','HubSpot','SAP','Oracle','NetSuite','QuickBooks','Workday','Jira','Notion',
  'Looker Studio','Data Studio','Metabase','Qlik','Alteryx','VBA','Macros','Pivot',
  'Machine Learning','Statistics','A/B Testing','Forecasting','Modeling','Dashboards',
  'KPI','OKR','Agile','Scrum','Lean','Six Sigma','Process Improvement',
  'Reconciliation','Accounts Payable','Accounts Receivable','GAAP','IFRS','Audit',
  'Financial Modeling','Budgeting','Forecast','Cash Flow','P&L','Close Process',
  'Stakeholder','Cross-functional','Documentation','Training','Onboarding','Implementation',
  // rol objetivo (24-nov-2026): las que más piden las vacantes de implementación y automatización con IA
  'Power Automate','Power Platform','RPA','UiPath','Automation Anywhere','n8n','Zapier','Low-code',
  'LLM','Generative AI','Prompt','AI Agents','BPMN','Change Management','Requirements'
];

/* Lo que Miguel YA puede sostener en una entrevista, según su experiencia real
   (Simetrik: conciliaciones · Brinks: AP/análisis financiero · Ing. Sistemas). */
const YA_TIENE = new Set([
  'SQL','Excel','Power BI','Google Sheets','Reconciliation','Accounts Payable',
  'Accounts Receivable','Dashboards','KPI','Documentation','Process Improvement',
  'Stakeholder','Cross-functional','Implementation','Onboarding','Training',
  'Pivot','Macros','API','Postgres','MySQL','Jira','Agile','Audit','Close Process'
]);

function palabrasClave(texto) {
  const t = String(texto || '');
  if (t.length < 200) return null;          // sin descripción no se inventa nada
  const hallados = VOCABULARIO.filter(k => {
    const re = new RegExp('(^|[^a-zA-Z])' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-zA-Z]|$)', 'i');
    return re.test(t);
  });
  if (!hallados.length) return null;
  return {
    tenes:  hallados.filter(k => YA_TIENE.has(k)),
    faltan: hallados.filter(k => !YA_TIENE.has(k))
  };
}

/* ═══ Puntaje, con motivos visibles ═══ */
function puntuar(j) {
  const texto = `${j.titulo} ${(j.tags || []).join(' ')} ${j.desc}`;
  const titulo = String(j.titulo || '');
  const cargo = titulo + ' ' + (j.tags || []).join(' ');
  let score = 0, tieneRol = false;
  const motivos = [], peros = [];

  // El título pesa el doble: es la señal más honesta de qué es el puesto.
  const mirar = (lista, esRol) => {
    for (const sig of lista) {
      const enTitulo = sig.re.test(titulo);
      // Las señales del rol objetivo miran solo el cargo: casi toda descripción menciona IA o automatización y
      // marcaba «PR & Events Specialist» o «Accountant» como rol objetivo (foto del 25-nov).
      if (sig.soloTitulo && !enTitulo) continue;
      if (enTitulo || sig.re.test(texto)) {
        score += enTitulo ? sig.p * 2 : sig.p;
        if (!motivos.includes(sig.t)) motivos.push(sig.t);
        if (esRol) tieneRol = true;
      }
    }
  };
  mirar(SENALES_ROL, true);
  mirar(SENALES_APOYO, false);

  for (const c of CONTRA) {
    if (c.re.test(cargo)) { score += c.p; if (!peros.includes(c.t)) peros.push(c.t); }
  }

  // Frescura: una vacante de hace 3 semanas suele estar cubierta.
  const dias = j.fecha ? Math.round((Date.now() - Date.parse(j.fecha)) / 86400000) : 99;
  if (dias <= 3) score += 6; else if (dias <= 7) score += 3; else if (dias > 21) score -= 4;

  return { score, tieneRol, motivos: motivos.slice(0, 5), peros: peros.slice(0, 3), dias };
}

/* ═══ VACANTES DEL ROL (9-dic-2026) ═══
   Miguel: «quiero una sección de solo vacantes para este tipo de trabajos, las mejores». Lista aparte de `jobs`
   (que mezcla el perfil anterior y se corta en 60): solo cargos de implementación, automatización de procesos o IA
   en operaciones. El CARGO decide, con el criterio del mapa del rol (frontend/js/work-rol.js · esDelRol): si cambias
   uno, cambia el otro. Aquí además entran «automation engineer» y RPA, que son del rol aunque digan engineer o developer.
   De cada una se anotan las habilidades del mapa que nombra su texto (las mismas 25 de data/rol-objetivo.json): el
   encaje con el perfil de Miguel lo calcula la página, porque depende de sus rutas de estudio. */
const ROL_FAM = {
  implementacion: /implementa|onboarding|deployment|despliegue|professional services|solutions? consultant/i,
  automatizacion: /automat|\brpa\b|low.?code|no.?code|power (platform|automate|apps)|workflow|process(es)? (analyst|owner|improvement|excellence|optimi)|procesos|business process|mejora continua|transformaci[oó]n/i,
  ia: /\bai\b|\bia\b|inteligencia artificial|artificial intelligence|gen ?ai|generative|\bllm|agentic|copilot/i
};
const ROL_FUERA = /engineer|developer|desarrollador|programador|software|devops|\bqa\b|tester|testing|scientist|cient[ií]fic|designer|dise[ñn]ador|marketing|sales|ventas|growth|recruit|front.?end|back.?end|full.?stack/i;
const ROL_SI_ING = /automation engineer|\brpa\b|power (platform|automate|apps)/i;
const ROL_INDUSTRIAL = /\bplc\b|scada|industrial|mec[aá]nic|el[eé]ctric|instrumentaci|manufactur|hardware|measurement|\blab\b|laborator/i;
// Automatización de otro oficio aunque diga «automation engineer»: marketing, redes, pruebas, nube, seguridad.
const ROL_OTRO_OFICIO = /marketing|sales|ventas|growth|network|redes|\btest|\bqa\b|quality assurance|devops|security|seguridad|cloud|infra|site reliability|\bsre\b|designer|front.?end|back.?end|full.?stack|\btrainer\b|ai training|annotat|labell?ing|customer (service|support|care)|servicio al cliente|soporte|\bsupport\b|sourcing/i;
const ROL_IA = /operations|operaciones|process|procesos|transformaci|efficiency|eficiencia|adoption|adopci|enablement|consultant|consultor|analyst|analista|specialist|especialista|lead|l[ií]der|jefe|manager/i;
const ROL_OTRA_REGION = /\b(emea|apac|uk|europe|india|germany|france|spain|españa)\b/i;
/* Miguel pidió (9-dic) solo vacantes virtuales que se puedan hacer desde la casa en Colombia. Entra lo remoto
   en Colombia, lo remoto para LatAm o cualquier país, y lo remoto que no dice países (con aviso). Fuera lo
   presencial o híbrido y lo remoto atado a otro país («Remote - Mexico», «Remote, US only»). Una región entera
   («Latin America») sin ciudad cuenta como remota: nadie va a una oficina del tamaño de un continente. */
const RE_REMOTO = /remote|remoto|teletrabajo|virtual|work from home|desde casa/i;
const RE_REGION = /latam|latin ?am[eé]rica|south america|am[eé]ricas|worldwide|anywhere|global|cualquier pa[ií]s/i;
const RE_COLOMBIA = /colombia|bogot|medell|barranquilla|\bcali\b|bucaramanga|cartagena/i;
const SIN_LUGAR = /remote|remoto|teletrabajo|virtual|work from home|desde casa|fully|full|time|only|solo|[^a-zà-ÿ]/gi;
function desdeColombia(j) {
  const u = String(j.ubicacion || '');
  if (!(j.remoto || RE_REMOTO.test(u) || RE_REGION.test(u))) return null;
  if (RE_COLOMBIA.test(u)) return { estado: 'colombia', nota: 'remoto desde Colombia' };
  if (RE_REGION.test(u)) return { estado: 'region', nota: 'remoto para LatAm o cualquier país' };
  if (/residentes de un pa/i.test(u)) return { estado: 'confirmar', nota: 'remoto solo para quien vive en el país de la oferta: confirma que sea Colombia' };
  if (u.replace(SIN_LUGAR, '').length) return null;
  return { estado: 'confirmar', nota: 'remoto, no dice desde qué países: confírmalo antes de postular' };
}
const NIVEL_ALTO = /\b(senior|sr\.?|staff|principal|lead|head|director|gerente|jefe)\b/i;
const NIVEL_BAJO = /\b(junior|jr\.?|associate|trainee|intern|practicante|aprendiz)\b/i;

function familiasRol(t) {
  t = String(t || '');
  if (ROL_INDUSTRIAL.test(t) || ROL_OTRO_OFICIO.test(t)) return [];
  if (ROL_FUERA.test(t) && !ROL_SI_ING.test(t)) return [];
  const f = [];
  if (ROL_FAM.implementacion.test(t)) f.push('implementacion');
  if (ROL_FAM.automatizacion.test(t)) f.push('automatizacion');
  if (ROL_FAM.ia.test(t) && (f.length || ROL_IA.test(t))) f.push('ia');
  return f;
}

/* Las 25 habilidades del mapa, con el nombre exacto de rol-objetivo.json. Reglas estrictas: una palabra suelta y
   ambigua («requerimientos», «casos de uso») no cuenta; el 24-nov inflaba habilidades. */
const COMPETENCIAS = [
  ['Inglés', /\b(english|ingl[eé]s|bilingual|biling[üu]e)\b/i],
  ['Documentación', /\b(documentation|document (processes|workflows|requirements|solutions)|documentaci[oó]n|documentar)\b/i],
  ['APIs e integraciones', /\b(apis?|integrations?|integraci[oó]n(es)?|webhooks?)\b/i],
  ['Mejora y optimización de procesos (Lean, Six Sigma)', /(process improvement|process optimi[sz]ation|continuous improvement|\blean\b|six sigma|mejora (continua|de procesos)|optimizaci[oó]n de procesos|optimi[sz]e (processes|workflows|operations))/i],
  ['Gestión del cambio y capacitación a usuarios', /(change management|gesti[oó]n del cambio|user training|train(ing)? (users|teams|customers|clients|end users)|capacitaci[oó]n|capacitar|enablement|user adoption|adopci[oó]n)/i],
  ['Trato con clientes y áreas (stakeholders)', /(stakeholders?|cross-functional|client-facing|customer-facing|partes interesadas|relacionamiento)/i],
  ['Python', /\bpython\b/i],
  ['Power BI u otra herramienta BI', /(power ?bi|tableau|looker|qlik|metabase)/i],
  ['Indicadores y ROI', /(\bkpis?\b|\broi\b|\bokrs?\b|indicadores)/i],
  ['IA generativa (LLM, ChatGPT, Copilot)', /(generative ai|gen ?ai|\bllms?\b|large language models?|chatgpt|openai|\bgpt\b|gpt-\d|copilot|\bclaude\b|gemini|ia generativa)/i],
  ['Gestión de proyectos (Agile, Scrum)', /(project management|gesti[oó]n de proyectos|\bagile\b|\bscrum\b|kanban|\bpmp\b)/i],
  ['Levantamiento de requerimientos (discovery)', /(requirements? gathering|gather(ing)? (business )?requirements|business requirements|levantamiento de requerimientos|levantar requerimientos|discovery (sessions?|workshops?|calls?|phase))/i],
  ['Power Automate / Power Platform', /(power automate|power platform|power ?apps)/i],
  ['RPA (UiPath, Automation Anywhere)', /(\brpa\b|uipath|automation anywhere|blue ?prism|robotic process automation)/i],
  ['SQL', /(\bsql\b|postgres|mysql)/i],
  ['Agentes de IA o chatbots', /(ai agents?|agentic|agentes? de ia|chatbots?|conversational ai|virtual assistants?|asistentes? virtuales?)/i],
  ['Excel', /(\bexcel\b|spreadsheets?|google sheets|hojas? de c[aá]lculo)/i],
  ['Finanzas, contabilidad o conciliaciones', /(reconcil|conciliaci|accounting|contabil|accounts (payable|receivable)|finance operations)/i],
  ['Low-code / no-code', /(low-?code|no-?code|bajo c[oó]digo)/i],
  ['Mapeo de procesos (BPMN, AS-IS / TO-BE)', /(\bbpmn\b|process mapping|map(ping)? (business |the )?processes|mapeo de procesos|diagramas? de flujo|flowcharts?)/i],
  ['ERP (SAP, NetSuite, Oracle)', /(\berp\b|\bsap\b|netsuite|\boracle\b|dynamics 365|\bodoo\b)/i],
  ['n8n, Zapier o Make', /(\bn8n\b|zapier|make\.com|integromat)/i],
  ['CRM (Salesforce, HubSpot)', /(\bcrm\b|salesforce|hubspot|zoho)/i],
  ['Prompts', /(prompt engineering|prompting|\bprompts?\b)/i],
  ['Machine learning', /(machine learning|aprendizaje autom[aá]tico)/i]
];
// Oferta escrita en inglés: trabajar en ese idioma es parte del puesto, aunque no lo diga.
const EN_INGLES = t => (String(t || '').match(/\b(the|and|with|you|our|will|for|your)\b/gi) || []).length >= 12;
const PIDE_CARRERA = /(ingenier[ií]a (de sistemas|inform[aá]tica|de software|industrial)|systems engineering|computer science|information systems|degree in (engineering|computer|information|technology)|bachelor'?s (degree )?in (engineering|computer|information))/i;

function competenciasDe(j) {
  const t = `${j.titulo} ${j.desc || ''}`;
  const c = COMPETENCIAS.filter(([, re]) => re.test(t)).map(([n]) => n);
  if (!c.includes('Inglés') && EN_INGLES(j.desc)) c.unshift('Inglés');
  return c;
}

/* ═══════════════════════ Main ═══════════════════════ */

const errors = [];
const previo = await leerPrevio(OUT);
let crudas = [];

const pedir = async u => {
  const r = await fetch(u, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(45000) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
};
const res = await Promise.allSettled(FUENTES.map(async f => {
  if (!f.us) return PARSERS[f.parse](await pedir(f.u)).map(x => ({ ...x, fuente: f.n }));
  // Varias búsquedas en la misma fuente: una tras otra, con pausa, para no cargarla. Basta con que responda una.
  let out = [], fallos = 0, ultimo;
  for (const u of f.us) {
    try { out = out.concat(PARSERS[f.parse](await pedir(u))); } catch (e) { fallos++; ultimo = e; }
    await new Promise(r => setTimeout(r, 400));
  }
  if (fallos === f.us.length) throw ultimo;
  if (fallos) errors.push(`${f.n}: ${fallos} de ${f.us.length} búsquedas fallaron (${ultimo?.message})`);
  return out.map(x => ({ ...x, fuente: f.n }));
}));
res.forEach((r, i) => {
  if (r.status === 'fulfilled') crudas = crudas.concat(r.value);
  else errors.push(`${FUENTES[i].n}: ${r.reason?.message || r.reason}`);
});

let empresas = [];
try { empresas = JSON.parse(await readFile(EMPRESAS_FILE, 'utf8')).empresas || []; }
catch (e) { errors.push('lista de empresas: ' + e.message); }

const resAts = await Promise.allSettled(empresas.map(async emp => {
  const url = ATS[emp.ats]?.(emp.slug);
  if (!url) throw new Error('ATS desconocido: ' + emp.ats);
  const r = await fetch(url, {
    headers: { 'User-Agent': UA, Accept: 'application/json' },
    signal: AbortSignal.timeout(30000)
  });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return PARSERS[emp.ats](await r.json(), emp).map(x => ({ ...x, fuente: emp.nombre }));
}));
resAts.forEach((r, i) => {
  if (r.status === 'fulfilled') crudas = crudas.concat(r.value);
  else errors.push(`${empresas[i]?.nombre}: ${r.reason?.message || r.reason}`);
});

if (!crudas.length) {
  console.error('✗ Ninguna fuente respondió. Se preserva el feed anterior.');
  console.error(errors.join('\n'));
  process.exit(1);
}

/* Deduplicar: la misma vacante aparece en varios portales. */
const vistos = new Map();
for (const j of crudas) {
  if (!j.titulo || !j.url) continue;
  const k = (j.titulo + '|' + (j.empresa || '')).toLowerCase().replace(/[^a-z0-9|]/g, '');
  if (!vistos.has(k)) vistos.set(k, { ...j, tambienEn: [] });
  else vistos.get(k).tambienEn.push(j.fuente);
}

const evaluadas = [...vistos.values()].map(j => {
  const p = puntuar(j);
  const e = elegibilidad(j.ubicacion);
  const kw = palabrasClave(j.desc);
  const horas = j.fecha ? Math.round((Date.now() - Date.parse(j.fecha)) / 3600000) : null;
  return { ...j, ...p, horas, kw, elegibilidad: e.estado, elegibilidadNota: e.nota };
});

const relevantes = evaluadas
  .filter(j => !esAleman(j))                     // no le sirve y ensuciaba lo "recién publicado"
  .filter(j => j.tieneRol)                       // sin señal de ROL no entra, por muy LatAm que sea
  .filter(j => j.score >= (j.esAts ? 8 : 14))    // el ATS ya es señal: se le exige menos
  .filter(j => j.dias <= MAX_DIAS)
  .filter(j => j.elegibilidad !== 'cerrada')     // FILTRO DURO: no te hago perder el tiempo
  .sort((a, b) => {
    const peso = x => x.elegibilidad === 'abierta' ? 2 : x.elegibilidad === 'dudosa' ? 1 : 0;
    return (peso(b) - peso(a)) || (b.score - a.score);
  })
  .slice(0, TOP)
  .map(j => ({
    titulo: j.titulo, empresa: j.empresa || '—', url: j.url, fuente: j.fuente,
    fecha: j.fecha, dias: j.dias, ubicacion: j.ubicacion, salario: j.salario,
    score: j.score, motivos: j.motivos, peros: j.peros, esAts: !!j.esAts,
    horas: j.horas, kw: j.kw,
    elegibilidad: j.elegibilidad, elegibilidadNota: j.elegibilidadNota,
    tambienEn: [...new Set(j.tambienEn)]
  }));

const rol = evaluadas
  .filter(j => !esAleman(j))
  .filter(j => j.dias <= MAX_DIAS)
  .filter(j => j.elegibilidad !== 'cerrada')
  .filter(j => !ROL_OTRA_REGION.test(j.titulo))
  .map(j => ({ j, fam: familiasRol(j.titulo), dc: desdeColombia(j) }))
  .filter(x => x.fam.length && x.dc)
  .sort((a, b) => a.j.dias - b.j.dias)
  .slice(0, 60)
  .map(({ j, fam, dc }) => ({
    titulo: j.titulo, empresa: j.empresa || '—', url: j.url, fuente: j.fuente,
    fecha: j.fecha, dias: j.dias, horas: j.horas, ubicacion: j.ubicacion, salario: j.salario,
    desdeColombia: dc.estado, desdeColombiaNota: dc.nota,
    familias: fam,
    nivel: NIVEL_ALTO.test(j.titulo) ? 'senior' : NIVEL_BAJO.test(j.titulo) ? 'junior' : 'sin dato',
    competencias: competenciasDe(j), enIngles: EN_INGLES(j.desc), pideCarrera: PIDE_CARRERA.test(j.desc || ''),
    elegibilidad: j.elegibilidad, elegibilidadNota: j.elegibilidadNota,
    tambienEn: [...new Set(j.tambienEn)]
  }));

/* Una fuente que se cae entera no vacía la lista: sus vacantes del rol de la corrida anterior siguen, con su fecha
   original y `deCorrida` (cuándo se leyeron). Himalayas trae la mayoría: sin esto, un mal día dejaba 5. */
const caidas = new Set(errors.filter(e => !/búsquedas fallaron/.test(e)).map(e => e.split(':')[0]));
if (caidas.size) (previo?.rol || []).forEach(j => {
  if (!caidas.has(j.fuente) || rol.some(x => x.url === j.url)) return;
  const t = Date.parse(j.fecha || ''), dias = t ? Math.round((Date.now() - t) / 864e5) : 99;
  if (dias <= MAX_DIAS) rol.push({ ...j, dias, horas: t ? Math.round((Date.now() - t) / 36e5) : null, deCorrida: j.deCorrida || previo.generatedAt });
});

const conRol = evaluadas.filter(j => j.tieneRol);
const descartadasPorRegion = conRol.filter(j => j.elegibilidad === 'cerrada').length;

const payload = {
  generatedAt: new Date().toISOString(),
  partial: errors.length > 0,
  errors,
  resumen: {
    revisadas: crudas.length,
    unicas: vistos.size,
    conRol: conRol.length,
    relevantes: relevantes.length,
    rol: rol.length,
    descartadasPorRegion,
    abiertas: relevantes.filter(j => j.elegibilidad === 'abierta').length,
    dudosas: relevantes.filter(j => j.elegibilidad === 'dudosa').length
  },
  fuentes: FUENTES.map(f => f.n).concat(empresas.map(e => e.nombre)),
  jobs: relevantes,
  rol
};

/* Si el feed nuevo sale vacío y el anterior tenía algo, se conserva el
   anterior: mismo criterio que los recolectores de 12-FIN. */
if (!relevantes.length && previo?.jobs?.length) {
  console.error(`✗ 0 vacantes relevantes hoy. Se preserva el feed anterior de ${previo.jobs.length}.`);
  process.exit(1);
}

await mkdir(dirname(OUT), { recursive: true });
await writeFile(OUT, JSON.stringify(payload), 'utf8');

const r = payload.resumen;
console.log(`✓ ${OUT} · ${r.revisadas} revisadas → ${r.unicas} únicas → ${r.conRol} con rol → ${r.relevantes} relevantes · ${errors.length ? 'PARCIAL' : 'completo'}`);
console.log(`   elegibilidad: ${r.abiertas} abiertas · ${r.dudosas} dudosas · ${r.descartadasPorRegion} descartadas por región`);
relevantes.slice(0, 10).forEach(j =>
  console.log(`   [${String(j.score).padStart(3)}] ${j.elegibilidad.padEnd(11)} ${(j.titulo || '').slice(0, 40).padEnd(42)} ${(j.motivos || []).slice(0, 3).join(', ')}`));
const porFuente = rol.reduce((m, j) => (m[j.fuente] = (m[j.fuente] || 0) + 1, m), {});
console.log(`   del rol, remotas desde Colombia: ${rol.length} (últimas 24 h: ${rol.filter(j => j.horas != null && j.horas <= 24).length}) · ${Object.entries(porFuente).map(([f, n]) => f + ' ' + n).join(', ')}`);
rol.forEach(j => console.log(`   ${String(j.dias).padStart(3)} d ${j.desdeColombia.padEnd(9)} ${(j.titulo || '').slice(0, 44).padEnd(46)} ${(j.empresa || '').slice(0, 18).padEnd(19)} ${String(j.fuente).slice(0, 12).padEnd(13)} ${j.competencias.length} hab. · ${(j.ubicacion || '').slice(0, 34)}`));
if (errors.length) console.log('   errores: ' + errors.join(' · '));
