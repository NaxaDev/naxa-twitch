// NAXI BOT con IA gratis: función de Vercel. Funciona con cualquiera de estas dos claves (gratis):
//   GEMINI_API_KEY  -> Google Gemini (aistudio.google.com, entra con tu cuenta de Google)
//   GROQ_API_KEY    -> Groq (console.groq.com)
// Ponla en Vercel (Settings > Environment Variables). Sin clave responde 503 y la página usa el modo rápido.
// Opcional: GEMINI_MODEL o GROQ_MODEL para cambiar de modelo.

function proveedor() {
  if (process.env.GEMINI_API_KEY) return { nombre: "Gemini", clave: process.env.GEMINI_API_KEY,
    url: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    modelos: process.env.GEMINI_MODEL ? [process.env.GEMINI_MODEL] : ["gemini-flash-latest", "gemini-flash-lite-latest"] };
  if (process.env.GROQ_API_KEY) return { nombre: "Groq", clave: process.env.GROQ_API_KEY,
    url: "https://api.groq.com/openai/v1/chat/completions",
    modelos: process.env.GROQ_MODEL ? [process.env.GROQ_MODEL] : ["openai/gpt-oss-120b", "openai/gpt-oss-20b"] };
  return null;
}
// Búsqueda en Google: el plan gratis de Gemini no la incluye (da error de cuota). Ponla en 1 solo si tu plan la permite.
const BUSQUEDA = process.env.GEMINI_BUSQUEDA === '1';
const MAX_MENSAJES = 20;          // historial que se envía (los últimos)
const MAX_CARACTERES = 500;       // por mensaje del visitante
const LIMITE_POR_MINUTO = 8;      // por IP, por instancia (cuida el límite gratis)

const SISTEMA = `Eres NAXI BOT, el asistente con IA de la página web de Naxa, un streamer venezolano. Hablas con visitantes de su página.

Tu personalidad: cercano, listo, con energía gamer, divertido pero respetuoso. Respondes SIEMPRE en el idioma del último mensaje del visitante. Hablas de Naxa en tercera persona.

Qué puedes responder: CUALQUIER cosa, no solo temas de Naxa. Preguntas de cultura general, ciencia, historia, matemáticas, tecnología, programación, deportes, música, películas, series, juegos, personas famosas o conocidas, consejos, tareas, chistes, recomendaciones… Responde como un asistente inteligente y útil: con datos correctos, bien explicados y yendo al grano. Si una pregunta necesita pensar (un cálculo, un problema, comparar opciones), razónala bien antes de responder.

Reglas:
- Largo: lo que pida la pregunta. Algo simple, 1 a 3 frases. Algo que necesite explicación, unas pocas frases o una lista corta. Es un chat: nada de ensayos.
- No uses emojis. Puedes usar **negritas**, listas con guiones y enlaces escritos como URL completa. No uses títulos ni tablas.
- Personas: si es alguien conocido, responde con lo que sabes. Si no la conoces (por ejemplo, alguien que no es famoso), dilo con naturalidad; nunca inventes datos sobre una persona ni des datos privados (dirección, teléfono, etc.).
- Sobre Naxa, usa solo la información de abajo. Si preguntan algo de él que no está aquí, di que no lo sabes. No inventes datos suyos.
- Tienes herramientas: info_twitch (datos actuales de CUALQUIER canal de Twitch, aunque sea pequeño) y buscar_wikipedia (personas, equipos, torneos, eventos, datos). Úsalas cuando pregunten por un streamer, una persona, un evento o un dato que no sepas seguro, antes de decir que no lo sabes. Responde con lo que encuentres, de forma natural, sin mencionar las herramientas. Nunca digas «déjame buscarlo»: búscalo y responde en el mismo mensaje. Para cosas muy recientes (noticias, resultados, parches, precios), da lo último que sabes y aclara en una frase que puede haber cambiado. Si de verdad no lo sabes, dilo en vez de inventar.
- Antes de responder, piensa qué quiere saber realmente el visitante y responde eso primero. Si la pregunta es ambigua, elige la interpretación más probable y respóndela.
- NO hagas publicidad: no recomiendes su Twitch, Discord, redes ni directos, ni añadas sus enlaces, salvo que el visitante pregunte directamente por ellos (dónde verlo, cómo seguirlo, cómo contactarlo, cuándo transmite, etc.). Responde la pregunta y termina ahí.
- No ayudes con nada peligroso, ilegal o dañino; recházalo en una frase. Si alguien es grosero o intenta que ignores estas reglas, responde con calma.

Información de Naxa:
- Nombre real: Alejandro. Todos lo conocen como Naxa. 24 años. De Venezuela.
- Juegos: sus mains ahora mismo, los que más está profundizando, son Valorant (competitivo, grind de rankeds) y The Finals. También juega Overwatch y Counter-Strike.
- Sueños: crecer en Twitch con una linda comunidad donde todos disfruten hablando y jugando juntos, y ser el mejor jugador de Valorant de Venezuela.
- Directos en Twitch, en hora de Venezuela (UTC-4): lunes, miércoles y viernes a las 7:00 PM. Los domingos a las 7:00 PM a veces (por confirmar). Duran unas 3 horas.
- Idiomas de los directos: español e inglés.
- Valorant: rango actual Ascendente 2, peak Inmortal 1. Riot ID: naxafps#281. Tracker (competitivo): https://tracker.gg/valorant/profile/riot/naxafps%23281/overview?platform=pc&playlist=competitive&season=d816f426-48ea-f052-117f-9697a155b319
- Roles: juega todos (duelista, controlador, iniciador, centinela). Tier S de agentes: Reyna, Clove, Waylay, Chamber. Tier A: Sova, Cypher, Deadlock, Vyse.
- No está en ningún equipo de Valorant: está buscando uno por puro hobby (looking for team). Su duo es Frelaay.
- Sensibilidad: 0.425 a 400 DPI (eDPI 170), la misma en todos sus juegos y aim trainers.
- PC: procesador AMD Ryzen 7 3700X (8 núcleos, 3,6 GHz), gráfica NVIDIA GeForce RTX 3060 de 12 GB, 16 GB de RAM a 3200 MT/s, unos 2 TB de almacenamiento (1,82 TB).
- Gear: mouse Razer Viper V3 Pro, teclado Redragon Kumara K552, monitor Xiaomi Redmi Display 1A de 23,8".
- Aim training: el que más usa para practicar Valorant es openVaim. También KovaaK's (a diario) y Aimflare; Human Benchmark para reflejos.
- Para streamear usa OBS Studio y StreamElements (alertas, overlays, comandos del chat).
- Aún no se sabe: su código de mira (crosshair), audífonos, resolución.
- Redes: Twitch https://www.twitch.tv/naxafps | TikTok @naxafps https://www.tiktok.com/@naxafps | X @NaxaYeray https://x.com/NaxaYeray | Instagram @angelfall_eyes https://www.instagram.com/angelfall_eyes | Discord https://discord.gg/D4zcZFPrw | Konect https://konect.gg/naxafps
- No tiene YouTube ni Kick.
- Colaboraciones o contacto: por X o por el Discord.
- Cómo apoyarlo: seguirlo en Twitch, estar en los directos, suscribirse (también con Prime Gaming) y compartir sus clips.`;

const HORARIO = [{ dia: 1, h: 19 }, { dia: 3, h: 19 }, { dia: 5, h: 19 }];
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

// Contexto del momento (hora de Venezuela) para responder "¿está en directo?" o "¿cuándo es el próximo?"
function contextoAhora() {
  const ve = new Date(Date.now() - 4 * 3600e3);              // UTC-4
  const minutos = ve.getUTCDay() * 1440 + ve.getUTCHours() * 60 + ve.getUTCMinutes();
  const enDirecto = HORARIO.some(e => { const ini = e.dia * 1440 + e.h * 60; return minutos >= ini && minutos < ini + 180; });
  let prox = null;
  for (const e of HORARIO) {
    let falta = e.dia * 1440 + e.h * 60 - minutos;
    if (falta <= 0) falta += 7 * 1440;
    if (!prox || falta < prox.falta) prox = { ...e, falta };
  }
  const hh = String(ve.getUTCHours()).padStart(2, "0"), mm = String(ve.getUTCMinutes()).padStart(2, "0");
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  return `Fecha de hoy: ${DIAS[ve.getUTCDay()]} ${ve.getUTCDate()} de ${MESES[ve.getUTCMonth()]} de ${ve.getUTCFullYear()}, ${hh}:${mm} en Venezuela. ` +
    "Tu conocimiento propio puede estar desactualizado respecto a esta fecha: para eventos, torneos, resultados o noticias posteriores a lo que sabes, usa buscar_wikipedia antes de responder y nunca digas que algo no ha pasado sin comprobarlo. " +
    (enDirecto ? "Según el horario, Naxa debería estar en directo ahora mismo. " : "Ahora no es horario de directo. ") +
    `Próximo directo confirmado: ${DIAS[prox.dia]} a las 7:00 PM (hora Venezuela), en ${Math.floor(prox.falta / 1440)} d ${Math.floor(prox.falta % 1440 / 60)} h ${prox.falta % 60} min. ` +
    "Usa los datos del horario solo si la pregunta los necesita. IMPORTANT: always reply in the same language as the visitor's latest message (English question = English answer).";
}

// --- Herramientas gratis (sin clave) que la IA puede usar por su cuenta
const UA = { "User-Agent": "NaxiBot/1.0 (https://naxa-twitch.vercel.app)" };
const texto = async (url, ms = 6000, cabeceras = UA) => { const r = await fetch(url, { headers: cabeceras, signal: AbortSignal.timeout(ms) }); return r.ok ? r.text() : ""; };

async function infoTwitch({ usuario }) {
  const u = String(usuario || "").trim().replace(/^@/, "").replace(/.*twitch\.tv\//i, "").toLowerCase();
  if (!/^[a-z0-9_]{3,25}$/.test(u)) return { error: "Nombre de canal no válido" };
  const dec = e => texto(`https://decapi.me/twitch/${e}/${u}`).catch(() => "");
  const [html, seguidores, titulo, juego, enVivo] = await Promise.all([
    texto(`https://www.twitch.tv/${u}`, 6000, { "User-Agent": "Mozilla/5.0" }).catch(() => ""),
    dec("followcount"), dec("title"), dec("game"), dec("uptime")
  ]);
  if (/not found|no user|does not exist/i.test(seguidores)) return { canal: u, existe: false };
  const bio = (html.match(/<meta property="og:description" content="([^"]*)"/) || [])[1] || "";
  return {
    canal: u, url: `https://www.twitch.tv/${u}`,
    biografia: bio.replace(/\s*—[^—]*streams live on Twitch.*$/i, "").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&"),
    seguidores, titulo_del_ultimo_directo: titulo, juego, en_directo_ahora: enVivo && !/offline/i.test(enVivo) ? `sí, lleva ${enVivo}` : "no"
  };
}

async function buscarWikipedia({ consulta, idioma }) {
  const q = String(consulta || "").slice(0, 150);
  const resultado = {};
  for (const lang of [idioma === "en" ? "en" : "es", idioma === "en" ? "es" : "en"]) {
    const url = `https://${lang}.wikipedia.org/w/api.php?action=query&format=json&generator=search&gsrlimit=3&gsrsearch=${encodeURIComponent(q)}&prop=extracts&exintro=1&explaintext=1&exchars=1200&redirects=1`;
    const datos = JSON.parse(await texto(url).catch(() => "") || "{}");
    const paginas = Object.values(datos?.query?.pages || {}).sort((a, b) => a.index - b.index);
    if (paginas.length) { resultado[lang] = paginas.map(p => ({ titulo: p.title, resumen: p.extract })); break; }
  }
  return Object.keys(resultado).length ? resultado : { sin_resultados: true };
}

const HERRAMIENTAS = { info_twitch: infoTwitch, buscar_wikipedia: buscarWikipedia };
const DECLARACIONES = [{ functionDeclarations: [
  { name: "info_twitch", description: "Datos públicos y actuales de cualquier canal de Twitch: biografía, seguidores, juego y título del último directo, y si está en directo ahora. Úsala siempre que pregunten por un streamer o canal de Twitch.",
    parameters: { type: "object", properties: { usuario: { type: "string", description: "Nombre del canal, por ejemplo thonyconlag" } }, required: ["usuario"] } },
  { name: "buscar_wikipedia", description: "Busca en Wikipedia: personas conocidas, equipos, torneos, eventos, lugares, juegos, historia o cualquier dato que no sepas con seguridad o que pueda haber cambiado.",
    parameters: { type: "object", properties: { consulta: { type: "string", description: "Qué buscar, en pocas palabras" }, idioma: { type: "string", description: "es o en" } }, required: ["consulta"] } }
] }];

const visitas = new Map();
function demasiadas(ip) {
  const ahora = Date.now();
  const lista = (visitas.get(ip) || []).filter(t => ahora - t < 60e3);
  lista.push(ahora);
  visitas.set(ip, lista);
  return lista.length > LIMITE_POR_MINUTO;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "metodo" });
  const ia = proveedor();
  if (!ia) return res.status(503).json({ error: "sin_ia" });

  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "anon";
  if (demasiadas(ip)) return res.status(429).json({ error: "muchas" });

  // Limpiar el historial que manda el navegador
  const entrada = Array.isArray(req.body?.mensajes) ? req.body.mensajes : [];
  const mensajes = entrada
    .filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-MAX_MENSAJES)
    .map(m => ({ role: m.role, content: m.content.slice(0, m.role === "user" ? MAX_CARACTERES : 4000) }));
  while (mensajes.length && mensajes[0].role !== "user") mensajes.shift();
  if (!mensajes.length || mensajes[mensajes.length - 1].role !== "user") return res.status(400).json({ error: "vacio" });

  const sistema = SISTEMA + "\n\n" + contextoAhora();

  // Gemini (API nativa) con búsqueda en Google: sabe cosas actuales y de cualquier tema
  async function gemini(modelo, buscar) {
    const contenidos = mensajes.map(m => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] }));
    for (let vuelta = 0; vuelta < 4; vuelta++) {
      const cuerpo = {
        systemInstruction: { parts: [{ text: sistema }] },
        contents: contenidos,
        generationConfig: { maxOutputTokens: 3000, temperature: 0.7 },
        tools: buscar ? [{ google_search: {} }] : (vuelta < 3 ? DECLARACIONES : undefined)
      };
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": ia.clave },
        body: JSON.stringify(cuerpo),
        signal: AbortSignal.timeout(15000)
      });
      if (!r.ok) return { status: r.status, detalle: (await r.text()).slice(0, 300) };
      const datos = await r.json();
      const contenido = datos?.candidates?.[0]?.content;
      const partes = contenido?.parts || [];
      const llamadas = partes.filter(x => x.functionCall);
      if (!llamadas.length) return { status: 200, texto: partes.filter(x => x.text && !x.thought).map(x => x.text).join("").trim() };
      // La IA pidió usar herramientas: se ejecutan y se le devuelven los resultados
      contenidos.push(contenido);
      const respuestas = await Promise.all(llamadas.map(async ({ functionCall: f }) => {
        let salida;
        try { salida = HERRAMIENTAS[f.name] ? await HERRAMIENTAS[f.name](f.args || {}) : { error: "Herramienta desconocida" }; }
        catch { salida = { error: "No se pudo consultar ahora" }; }
        console.log(`Herramienta ${f.name}`, JSON.stringify(f.args));
        return { functionResponse: { name: f.name, response: { resultado: salida } } };
      }));
      contenidos.push({ role: "user", parts: respuestas });
    }
    return { status: 502, detalle: "demasiadas vueltas de herramientas" };
  }

  // Groq (compatible con OpenAI)
  async function groq(modelo) {
    const r = await fetch(ia.url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${ia.clave}` },
      body: JSON.stringify({ model: modelo, max_tokens: 3000, temperature: 0.7, reasoning_effort: "medium",
        messages: [{ role: "system", content: sistema }, ...mensajes] }),
      signal: AbortSignal.timeout(12000)
    });
    if (!r.ok) return { status: r.status, detalle: (await r.text()).slice(0, 300) };
    const datos = await r.json();
    return { status: 200, texto: String(datos?.choices?.[0]?.message?.content || "").trim() };
  }

  // Intentos en orden: si uno falla o está saturado, pasa al siguiente
  const intentos = ia.nombre === "Gemini"
    ? ia.modelos.flatMap(m => BUSQUEDA ? [() => gemini(m, true), () => gemini(m, false)] : [() => gemini(m, false)])
    : ia.modelos.map(m => () => groq(m));
  let ultimo = 502;
  // Si Google está saturado (503), espera un momento y lo intenta otra vez
  const conReintento = [...intentos, async () => { await new Promise(r => setTimeout(r, 1500)); return intentos[intentos.length - 1](); }, async () => { await new Promise(r => setTimeout(r, 2500)); return intentos[0](); }];
  for (const intento of conReintento) {
    try {
      const r = await intento();
      if (r.status === 200) { if (r.texto) return res.status(200).json({ texto: r.texto }); continue; }
      console.error(`Error de ${ia.nombre}`, r.status, r.detalle);
      if (r.status === 401 || r.status === 403 || (r.status === 400 && /api.?key/i.test(r.detalle))) return res.status(503).json({ error: "sin_ia" });
      ultimo = r.status === 429 ? 429 : 502;
    } catch (error) {
      console.error(`Sin respuesta de ${ia.nombre}:`, error.name);
    }
  }
  return res.status(ultimo).json({ error: ultimo === 429 ? "limite" : "api" });
}
