/* ─────────── 3d · CHUNKS · los bloques con los que se habla ───────────
   Las 1000 frases enseñan frases enteras; las 231 expresiones, verbos de dos
   palabras. Lo que faltaba es lo que la gente dice SIN PENSAR para opinar,
   ganar tiempo, contar algo o pedir que le repitan: «I'm thinking of…»,
   «Let me think», «What I'm trying to say is…». Quien los tiene listos no arma
   la frase palabra por palabra: solo rellena el hueco. Por eso el que habla
   con bloques suena más fluido (Boers et al. 2006; Tavakoli y Uchihara 2020).

   Formato de cada línea:
     id | escalón | grupo | inglés | español | cuándo se usa | molde | ejemplo EN | ejemplo ES
   · id: FIJO y escrito a mano. El progreso de Práctica y el ★ se guardan por
     este id, nunca por la posición: una línea metida en medio no mueve nada.
   · escalón: 1 Sobrevivir · 2 Conversar · 3 Matizar. Es una progresión propia,
     NO un nivel oficial (A1, B1…): no hay fuente que dé el nivel de cada chunk.
   · el hueco se escribe «…». Si hay dos huecos, los dos trozos tienen que salir
     en ese orden para que el chunk cuente como usado.                        */
const RAW_CHUNKS = `
ab01|1|abrir|Nice to meet you.|Mucho gusto.|al conocer a alguien|Expresión fija|Hi, I'm Laura. Nice to meet you.|Hola, soy Laura. Mucho gusto.
ab02|1|abrir|How's it going?|¿Cómo va todo?|saludo informal entre conocidos|How + 's + it + V-ing ?|Hey, Ana! How's it going?|¡Hola, Ana! ¿Cómo va todo?
ab03|1|abrir|Pretty good, thanks.|Bastante bien, gracias.|responder cuando te preguntan cómo estás|Expresión fija|How are you? — Pretty good, thanks.|¿Cómo estás? — Bastante bien, gracias.
ab04|1|abrir|Long time no see!|¡Cuánto tiempo sin verte!|al encontrar a alguien después de mucho tiempo|Expresión fija|Carlos! Long time no see!|¡Carlos! ¡Cuánto tiempo sin verte!
ab05|2|abrir|What have you been up to?|¿Qué has hecho últimamente?|preguntar por la vida de alguien que no ves hace tiempo|What + have + S + been + up to ?|Long time no see! What have you been up to?|¡Cuánto tiempo! ¿Qué has hecho últimamente?
ab06|1|abrir|It was nice talking to you.|Fue un gusto hablar contigo.|cerrar una conversación con amabilidad|It + was + ADJ + V-ing + to + OBJ|I have to go now. It was nice talking to you.|Me tengo que ir. Fue un gusto hablar contigo.
ab07|1|abrir|See you around.|Nos vemos.|despedida informal, sin fecha fija|Expresión fija|Thanks for the coffee. See you around!|Gracias por el café. ¡Nos vemos!
ab08|1|abrir|Take care.|Cuídate.|despedida cálida|Expresión fija|Take care, and say hi to your mom.|Cuídate, y saluda a tu mamá.
ab09|2|abrir|I'd better get going.|Mejor me voy yendo.|anunciar que te vas sin ser brusco|S + 'd + better + BASE|It's late. I'd better get going.|Ya es tarde. Mejor me voy yendo.
ab10|2|abrir|Let's keep in touch.|Sigamos en contacto.|al despedirte de alguien que quieres volver a ver|Let's + BASE + in touch|Here's my number. Let's keep in touch.|Este es mi número. Sigamos en contacto.
ab11|1|abrir|Excuse me, do you have a minute?|Disculpa, ¿tienes un minuto?|interrumpir con educación para hablar con alguien|do + S + have + OBJ ?|Excuse me, do you have a minute? I have a question.|Disculpa, ¿tienes un minuto? Tengo una pregunta.
ab12|2|abrir|Sorry to bother you, but…|Perdona que te moleste, pero…|antes de pedirle algo a alguien ocupado|Expresión fija + S + V|Sorry to bother you, but the printer isn't working.|Perdona que te moleste, pero la impresora no funciona.
ab13|2|abrir|Anyway, I should let you go.|Bueno, te dejo.|cerrar una llamada o una charla sin cortar en seco|Anyway + S + should + BASE + OBJ + V|Anyway, I should let you go. Talk soon!|Bueno, te dejo. ¡Hablamos pronto!
yo01|1|yo|I'm from…|Soy de…|decir de dónde eres|S + 'm + from + LUGAR|I'm from Colombia, from a city near the coast.|Soy de Colombia, de una ciudad cerca de la costa.
yo02|2|yo|I'm originally from…|Soy de… (aunque vivo en otro lado)|cuando vives en un sitio pero naciste en otro|S + 'm + originally from + LUGAR|I live in Bogotá, but I'm originally from Cali.|Vivo en Bogotá, pero soy de Cali.
yo03|1|yo|I work as…|Trabajo como…|decir tu oficio|S + work + as + a + N|I work as an analyst at a tech company.|Trabajo como analista en una empresa de tecnología.
yo04|2|yo|I've been working… for…|Llevo… trabajando…|decir cuánto tiempo llevas haciendo algo|S + 've + been + V-ing + for + TIEMPO|I've been working in data for two years.|Llevo dos años trabajando con datos.
yo05|1|yo|I'm studying…|Estoy estudiando…|hablar de lo que estudias ahora|S + 'm + V-ing + OBJ|I'm studying systems engineering at night.|Estoy estudiando ingeniería de sistemas por la noche.
yo06|1|yo|I'm into…|Me gusta / Me interesa…|hablar de lo que te gusta, en tono informal|S + 'm + into + N|I'm into music, especially salsa.|Me gusta la música, sobre todo la salsa.
yo07|1|yo|I'm not really into…|No me gusta mucho…|decir con suavidad que algo no te gusta|S + 'm + not + really into + N|I'm not really into horror movies.|No me gustan mucho las películas de terror.
yo08|2|yo|In my free time, I…|En mi tiempo libre…|hablar de tus pasatiempos|In my free time + S + V|In my free time, I play football with my friends.|En mi tiempo libre juego fútbol con mis amigos.
yo09|2|yo|I'm good at…|Soy bueno para…|decir en qué eres hábil|S + 'm + good at + V-ing|I'm good at solving problems.|Soy bueno para resolver problemas.
yo10|2|yo|I'm a big fan of…|Soy muy fan de…|hablar de algo o alguien que te encanta|S + 'm + a big fan of + N|I'm a big fan of Real Madrid.|Soy muy fan del Real Madrid.
yo11|3|yo|What I like most about… is…|Lo que más me gusta de… es…|destacar lo mejor de algo|What + S + like most about + N + is + COMP|What I like most about my job is the people.|Lo que más me gusta de mi trabajo es la gente.
yo12|2|yo|I grew up in…|Crecí en…|hablar de dónde pasaste la infancia|S + grew up + in + LUGAR|I grew up in a small town with my grandparents.|Crecí en un pueblo pequeño con mis abuelos.
yo13|3|yo|I'd describe myself as…|Me describiría como…|cuando te piden que te describas|S + 'd + describe myself as + ADJ|I'd describe myself as calm and curious.|Me describiría como alguien tranquilo y curioso.
ru01|1|rutina|I usually…|Normalmente…|lo que haces casi siempre|S + usually + V|I usually get up at six.|Normalmente me levanto a las seis.
ru02|1|rutina|Every day I…|Todos los días…|una rutina diaria|Every day + S + V|Every day I take the bus to work.|Todos los días tomo el bus al trabajo.
ru03|2|rutina|Most of the time,…|La mayoría de las veces…|lo habitual, con excepciones|Most of the time + S + V|Most of the time, I cook at home.|La mayoría de las veces cocino en casa.
ru04|2|rutina|Every now and then,…|De vez en cuando…|algo que pasa a veces, sin fecha fija|Every now and then + S + V|Every now and then, I go to the movies.|De vez en cuando voy al cine.
ru05|2|rutina|I tend to…|Suelo… / Tiendo a…|una costumbre o tendencia tuya|S + tend to + BASE|I tend to work better in the morning.|Suelo trabajar mejor por la mañana.
ru06|1|rutina|On weekends, I…|Los fines de semana…|lo que haces el fin de semana|On weekends + S + V|On weekends, I visit my family.|Los fines de semana visito a mi familia.
ru07|1|rutina|I never…|Nunca…|algo que no haces jamás|S + never + V|I never drink coffee at night.|Nunca tomo café por la noche.
ru08|2|rutina|It takes me… to…|Me toma… / Tardo…|cuánto tiempo te lleva algo|It + takes + me + TIEMPO + to + BASE|It takes me an hour to get to work.|Me toma una hora llegar al trabajo.
ru09|2|rutina|I'm used to…|Estoy acostumbrado a…|algo que ya es normal para ti|S + 'm + used to + V-ing|I'm used to getting up early.|Estoy acostumbrado a levantarme temprano.
ru10|2|rutina|The first thing I do is…|Lo primero que hago es…|contar cómo empieza tu día|The first thing + S + do + is + BASE|The first thing I do is check my email.|Lo primero que hago es revisar mi correo.
ru11|1|rutina|After that,…|Después de eso…|ordenar los pasos de tu día|After that + S + V|I have breakfast. After that, I go to work.|Desayuno. Después de eso, me voy a trabajar.
ru12|3|rutina|I try to… as much as I can.|Trato de… lo más que puedo.|algo que intentas hacer seguido|S + try to + BASE + as much as + S + can|I try to read in English as much as I can.|Trato de leer en inglés lo más que puedo.
ru13|2|rutina|Once a week,…|Una vez a la semana…|una frecuencia concreta|Once a week + S + V|Once a week, I play football.|Una vez a la semana juego fútbol.
pa01|1|pasado|Last week, I…|La semana pasada…|situar algo en el pasado reciente|Last week + S + V-ed|Last week, I visited my parents.|La semana pasada visité a mis padres.
pa02|1|pasado|A few years ago,…|Hace unos años…|algo que pasó hace tiempo|A few years ago + S + V-ed|A few years ago, I lived in another city.|Hace unos años vivía en otra ciudad.
pa03|2|pasado|I remember when…|Me acuerdo de cuando…|empezar un recuerdo|S + remember + when + S + V-ed|I remember when I got my first job.|Me acuerdo de cuando conseguí mi primer trabajo.
pa04|2|pasado|It was the first time I…|Fue la primera vez que…|contar una experiencia nueva. Hablando se oye «I saw»; la gramática de libro, y los exámenes, piden «I had seen»|It + was + the first time + S + V-ed|It was the first time I saw the sea.|Fue la primera vez que vi el mar.
pa05|1|pasado|At first,…|Al principio…|cómo empezó algo, antes de cambiar|At first + S + V-ed|At first, I didn't like the city.|Al principio no me gustaba la ciudad.
pa06|1|pasado|Then…|Luego… / Entonces…|el siguiente paso de una historia|Then + S + V-ed|We had dinner. Then we went for a walk.|Cenamos. Luego salimos a caminar.
pa07|2|pasado|All of a sudden,…|De repente…|algo inesperado en la historia|All of a sudden + S + V-ed|All of a sudden, the lights went out.|De repente se fue la luz.
pa08|1|pasado|In the end,…|Al final…|cómo terminó la historia|In the end + S + V-ed|In the end, everything worked out.|Al final todo salió bien.
pa09|2|pasado|When I was a kid,…|Cuando era niño…|recuerdos de la infancia|When + S + was + a kid + S + V-ed|When I was a kid, I wanted to be a pilot.|Cuando era niño quería ser piloto.
pa10|2|pasado|I used to…|Antes solía…|una costumbre del pasado que ya no tienes|S + used to + BASE|I used to play the guitar.|Antes solía tocar la guitarra.
pa11|2|pasado|I've never…|Nunca he…|una experiencia que no has tenido|S + 've + never + PP|I've never been to Europe.|Nunca he ido a Europa.
pa12|2|pasado|Have you ever…?|¿Alguna vez has…?|preguntar por experiencias|Have + S + ever + PP ?|Have you ever tried Peruvian food?|¿Alguna vez has probado la comida peruana?
pa13|3|pasado|It turned out that…|Resultó que…|un giro: lo que de verdad pasó|It + turned out that + S + V-ed|It turned out that the meeting was the next day.|Resultó que la reunión era al día siguiente.
pa14|3|pasado|To make a long story short,…|Para no hacer el cuento largo…|saltar al final de una historia larga|Expresión fija + S + V-ed|To make a long story short, we missed the flight.|Para no hacer el cuento largo, perdimos el vuelo.
pa15|2|pasado|I was… when…|Estaba… cuando…|una acción interrumpida por otra|S + was + V-ing + when + S + V-ed|I was cooking when you called.|Estaba cocinando cuando llamaste.
pl01|1|planes|I'm going to…|Voy a…|un plan que ya decidiste|S + 'm + going to + BASE|I'm going to visit my sister this weekend.|Voy a visitar a mi hermana este fin de semana.
pl02|2|planes|I'm planning to…|Estoy planeando…|un plan que estás preparando|S + 'm + planning to + BASE|I'm planning to take a course next year.|Estoy planeando hacer un curso el próximo año.
pl03|2|planes|I'm thinking of…|Estoy pensando en…|una idea que todavía no decides|S + 'm + thinking of + V-ing|I'm thinking of changing jobs.|Estoy pensando en cambiar de trabajo.
pl04|1|planes|I'd like to…|Me gustaría…|un deseo dicho con educación|S + 'd + like to + BASE|I'd like to travel more next year.|Me gustaría viajar más el próximo año.
pl05|2|planes|I'm looking forward to…|Tengo muchas ganas de…|algo futuro que te emociona|S + 'm + looking forward to + V-ing|I'm looking forward to seeing you.|Tengo muchas ganas de verte.
pl06|2|planes|If everything goes well,…|Si todo sale bien…|un plan que depende de algo|If + everything + goes well + S + will + BASE|If everything goes well, I'll finish my degree next year.|Si todo sale bien, terminaré la carrera el próximo año.
pl07|2|planes|One day, I'd love to…|Algún día me encantaría…|un sueño a largo plazo|One day + S + 'd + love to + BASE|One day, I'd love to live near the beach.|Algún día me encantaría vivir cerca de la playa.
pl08|1|planes|Are you free on…?|¿Estás libre el…?|proponer verse|Are + S + free on + TIEMPO ?|Are you free on Saturday?|¿Estás libre el sábado?
pl09|2|planes|My goal is to…|Mi meta es…|hablar de tus objetivos|My goal + is + to + BASE|My goal is to speak English with confidence.|Mi meta es hablar inglés con confianza.
pl10|3|planes|I'm hoping to…|Espero poder…|un plan con algo de incertidumbre|S + 'm + hoping to + BASE|I'm hoping to get a promotion this year.|Espero conseguir un ascenso este año.
pl11|2|planes|By the end of the year,…|Para fin de año…|una fecha límite para un logro|By the end of the year + S + will + BASE|By the end of the year, I'll have more savings.|Para fin de año tendré más ahorros.
pl12|3|planes|It depends on…|Depende de…|un plan que todavía no es seguro|It + depends on + N|We might go to the beach. It depends on the weather.|Tal vez vayamos a la playa. Depende del clima.
pl13|1|planes|What are you doing…?|¿Qué vas a hacer…?|preguntar por los planes de alguien|What + are + S + V-ing + TIEMPO ?|What are you doing this weekend?|¿Qué vas a hacer este fin de semana?
op01|1|opinar|I think…|Creo que…|la forma más simple de opinar|S + think + S + V|I think this movie is too long.|Creo que esta película es demasiado larga.
op02|1|opinar|I don't think…|No creo que…|opinión negativa: en inglés se niega el «think»|S + do + n't + think + S + V|I don't think it's a good idea.|No creo que sea una buena idea.
op03|2|opinar|In my opinion,…|En mi opinión…|opinión un poco más formal|In my opinion + S + V|In my opinion, the city needs more parks.|En mi opinión, la ciudad necesita más parques.
op04|2|opinar|If you ask me,…|Si me preguntas…|opinión informal y segura|If you ask me + S + V|If you ask me, the old version was better.|Si me preguntas, la versión vieja era mejor.
op05|3|opinar|I'd say that…|Yo diría que…|opinar con suavidad|S + 'd + say that + S + V|I'd say that the project is almost ready.|Yo diría que el proyecto está casi listo.
op06|2|opinar|As far as I know,…|Que yo sepa…|decir lo que sabes sin asegurarlo|As far as + S + know + S + V|As far as I know, the store opens at nine.|Que yo sepa, la tienda abre a las nueve.
op07|2|opinar|To be honest,…|Para ser sincero…|una opinión franca|To be honest + S + V|To be honest, I didn't like the food.|Para ser sincero, no me gustó la comida.
op08|2|opinar|It seems to me that…|Me parece que…|una impresión personal|It + seems to me that + S + V|It seems to me that people are tired.|Me parece que la gente está cansada.
op09|3|opinar|The way I see it,…|Como yo lo veo…|presentar tu punto de vista|The way + S + see it + S + V|The way I see it, we need more time.|Como yo lo veo, necesitamos más tiempo.
op10|2|opinar|What do you think about…?|¿Qué piensas de…?|pedir la opinión del otro|What + do + S + think about + N ?|What do you think about the new plan?|¿Qué piensas del nuevo plan?
op11|1|opinar|I like… because…|Me gusta… porque…|una opinión con su razón|S + like + N + because + S + V|I like this city because the people are friendly.|Me gusta esta ciudad porque la gente es amable.
op12|3|opinar|I'm not sure, but I think…|No estoy seguro, pero creo que…|opinar cuando dudas|S + 'm + not + sure, but + S + think + S + V|I'm not sure, but I think the bus leaves at eight.|No estoy seguro, pero creo que el bus sale a las ocho.
op13|2|opinar|For me, the most important thing is…|Para mí, lo más importante es…|decir tu prioridad|For me + the most important thing + is + N|For me, the most important thing is my family.|Para mí, lo más importante es mi familia.
op14|2|opinar|I'd rather… than…|Prefiero… antes que…|comparar dos opciones y elegir una|S + 'd + rather + BASE + than + BASE|I'd rather walk than take the bus.|Prefiero caminar antes que tomar el bus.
ac01|1|acuerdo|I agree.|Estoy de acuerdo.|acuerdo simple: en inglés va SIN «am»|S + agree|I agree. It's a great place to live.|Estoy de acuerdo. Es un gran lugar para vivir.
ac02|2|acuerdo|I agree with you.|Estoy de acuerdo contigo.|acuerdo con la persona que habló|S + agree with + OBJ|I agree with you about the price.|Estoy de acuerdo contigo en lo del precio.
ac03|1|acuerdo|Exactly.|Exacto.|acuerdo total, en una palabra|Expresión fija|Exactly. That's what I was thinking.|Exacto. Eso es lo que estaba pensando.
ac04|2|acuerdo|That's true, but…|Es cierto, pero…|aceptar algo y añadir otra cosa|That + 's + true, but + S + V|That's true, but it's also expensive.|Es cierto, pero también es caro.
ac05|2|acuerdo|I see your point, but…|Entiendo tu punto, pero…|no estar de acuerdo con educación|S + see + your point, but + S + V|I see your point, but I don't agree.|Entiendo tu punto, pero no estoy de acuerdo.
ac06|1|acuerdo|I don't agree.|No estoy de acuerdo.|desacuerdo directo|S + do + n't + agree|I'm sorry, but I don't agree.|Lo siento, pero no estoy de acuerdo.
ac07|2|acuerdo|I'm not so sure about that.|No estoy tan seguro de eso.|desacuerdo suave|S + 'm + not + so sure about that|I'm not so sure about that. The data says something else.|No estoy tan seguro de eso. Los datos dicen otra cosa.
ac08|3|acuerdo|I couldn't agree more.|Estoy totalmente de acuerdo.|acuerdo fuerte|S + could + n't + agree more|I couldn't agree more. We need a break.|Estoy totalmente de acuerdo. Necesitamos un descanso.
ac09|1|acuerdo|You're right.|Tienes razón.|darle la razón a alguien|S + 're + right|You're right. I made a mistake.|Tienes razón. Me equivoqué.
ac10|1|acuerdo|Me too.|Yo también. / A mí también.|sumarte a una frase afirmativa del otro (I love…, I'm…)|Expresión fija|I love this song. — Me too!|Me encanta esta canción. — ¡A mí también!
ac11|2|acuerdo|Me neither.|Yo tampoco. / A mí tampoco.|sumarte a una frase con not, don't o never del otro|Expresión fija|I don't like the cold. — Me neither.|No me gusta el frío. — A mí tampoco.
ac12|3|acuerdo|That's a good point.|Buen punto.|reconocer una buena idea del otro|That + 's + a good point|That's a good point. I didn't think about that.|Buen punto. No había pensado en eso.
ac13|3|acuerdo|Fair enough.|Me parece justo.|aceptar el argumento del otro|Expresión fija|Fair enough. Let's do it your way.|Me parece justo. Hagámoslo a tu manera.
pe01|1|pensar|Let me think.|Déjame pensar.|pedir un segundo antes de responder|Let + me + BASE|Let me think. Maybe on Friday.|Déjame pensar. Tal vez el viernes.
pe02|1|pensar|Let me see.|A ver…|mientras miras o calculas algo|Let + me + BASE|Let me see. It's about ten kilometers.|A ver. Son unos diez kilómetros.
pe03|2|pensar|That's a good question.|Buena pregunta.|ganar tiempo ante una pregunta difícil|That + 's + a good question|That's a good question. Let me think.|Buena pregunta. Déjame pensar.
pe04|2|pensar|How can I put it?|¿Cómo te lo digo?|cuando buscas la forma de explicarte|How + can + S + put it ?|How can I put it? It's not bad, just different.|¿Cómo te lo digo? No es malo, solo diferente.
pe05|2|pensar|Give me a second.|Dame un segundo.|pedir un momento|BASE + me + a second|Give me a second. I'm looking for the file.|Dame un segundo. Estoy buscando el archivo.
pe06|2|pensar|It's hard to say.|Es difícil decirlo.|cuando no tienes una respuesta clara|It + 's + hard to say|It's hard to say. Maybe next month.|Es difícil decirlo. Tal vez el próximo mes.
pe07|2|pensar|I've never thought about it.|Nunca lo había pensado.|ante una pregunta que te sorprende|S + 've + never + thought about it|Good question. I've never thought about it.|Buena pregunta. Nunca lo había pensado.
pe08|3|pensar|I'm trying to remember…|Estoy tratando de recordar…|mientras buscas un dato en la memoria|S + 'm + trying to + BASE + N|I'm trying to remember her name.|Estoy tratando de recordar su nombre.
pe09|3|pensar|It's on the tip of my tongue.|Lo tengo en la punta de la lengua.|cuando casi recuerdas una palabra|Expresión fija|It's on the tip of my tongue. It starts with M.|Lo tengo en la punta de la lengua. Empieza con M.
pe10|3|pensar|Do you know what I mean?|¿Me entiendes?|comprobar que te siguen mientras piensas|Do + S + know + what + S + mean ?|It was strange. Do you know what I mean?|Fue raro. ¿Me entiendes?
pe11|3|pensar|Kind of.|Más o menos. / Algo así.|una respuesta a medias|Expresión fija|Do you understand the rules? — Kind of.|¿Entiendes las reglas? — Más o menos.
re01|1|reparar|Sorry, could you repeat that?|Perdona, ¿podrías repetirlo?|cuando no entendiste|could + S + BASE + that ?|Sorry, could you repeat that? I didn't hear you.|Perdona, ¿podrías repetirlo? No te escuché.
re02|1|reparar|Could you speak more slowly?|¿Podrías hablar más despacio?|cuando hablan muy rápido|Could + S + BASE + more slowly ?|Could you speak more slowly, please?|¿Podrías hablar más despacio, por favor?
re03|1|reparar|What does… mean?|¿Qué significa…?|preguntar por una palabra|What + does + N + mean ?|What does this word mean?|¿Qué significa esta palabra?
re04|1|reparar|How do you say… in English?|¿Cómo se dice… en inglés?|pedir una palabra que no sabes|How + do + S + say + N + in English ?|How do you say this in English?|¿Cómo se dice esto en inglés?
re05|2|reparar|What do you mean by…?|¿Qué quieres decir con…?|pedir que aclaren algo|What + do + S + mean by + N ?|What do you mean by soon?|¿Qué quieres decir con pronto?
re06|2|reparar|I mean…|O sea… / Quiero decir…|aclarar o corregirte sobre la marcha|S + mean + COMP|It's cheap. I mean, it's not expensive.|Es barato. O sea, no es caro.
re07|2|reparar|What I'm trying to say is…|Lo que intento decir es…|decirlo de nuevo cuando no te entendieron|What + S + 'm + trying to say + is + COMP|What I'm trying to say is that we need help.|Lo que intento decir es que necesitamos ayuda.
re08|2|reparar|Sorry, I didn't catch that.|Perdona, no te alcancé a oír.|cuando no oíste bien|S + did + n't + catch that|Sorry, I didn't catch that. Can you say it again?|Perdona, no te alcancé a oír. ¿Puedes decirlo otra vez?
re09|2|reparar|Do you mean…?|¿Quieres decir…?|comprobar si entendiste bien|Do + S + mean + COMP ?|Do you mean tomorrow or next week?|¿Quieres decir mañana o la próxima semana?
re10|3|reparar|In other words,…|En otras palabras…|decir lo mismo de otra forma|In other words + S + V|In other words, we need to start again.|En otras palabras, tenemos que empezar de nuevo.
re11|1|reparar|I don't understand.|No entiendo.|decir que no entendiste|S + do + n't + understand|I'm sorry, I don't understand. Can you explain?|Lo siento, no entiendo. ¿Puedes explicarlo?
re12|2|reparar|Can you give me an example?|¿Me puedes dar un ejemplo?|pedir un ejemplo para entender|Can + S + give + me + an example ?|I'm not sure. Can you give me an example?|No estoy seguro. ¿Me puedes dar un ejemplo?
re13|3|reparar|Let me put it another way.|Déjame decirlo de otra forma.|explicarte otra vez con otras palabras|Let + me + put it another way|Let me put it another way. It's too expensive for us.|Déjame decirlo de otra forma. Es demasiado caro para nosotros.
co01|1|conectar|First of all,…|En primer lugar…|empezar una lista de ideas|First of all + S + V|First of all, I want to thank you.|En primer lugar, quiero darte las gracias.
co02|2|conectar|Apart from that,…|Aparte de eso…|añadir otra cosa distinta|Apart from that + S + V|Apart from that, the hotel was perfect.|Aparte de eso, el hotel estaba perfecto.
co03|1|conectar|That's why…|Por eso…|dar la consecuencia|That + 's + why + S + V|I was tired. That's why I went to bed early.|Estaba cansado. Por eso me acosté temprano.
co04|2|conectar|On the other hand,…|Por otro lado…|presentar la otra cara|On the other hand + S + V|It's cheap. On the other hand, it's far.|Es barato. Por otro lado, queda lejos.
co05|2|conectar|Anyway,…|En fin… / Bueno…|volver al tema o cerrarlo|Anyway + S + V|Anyway, that's not important now.|En fin, eso no es importante ahora.
co06|2|conectar|The thing is,…|Lo que pasa es que…|explicar el problema de fondo|The thing + is + S + V|The thing is, I don't have time.|Lo que pasa es que no tengo tiempo.
co07|1|conectar|For example,…|Por ejemplo…|dar un ejemplo|For example + S + V|I like sports. For example, I play tennis.|Me gustan los deportes. Por ejemplo, juego tenis.
co08|2|conectar|Even though…|Aunque…|un contraste dentro de la misma frase|Even though + S + V + S + V|Even though it was raining, we went out.|Aunque llovía, salimos.
co09|2|conectar|As a result,…|Como resultado…|la consecuencia de algo|As a result + S + V|I studied every day. As a result, I passed.|Estudié todos los días. Como resultado, aprobé.
co10|3|conectar|Not only that, but…|No solo eso, sino que…|sumar algo todavía más fuerte|Not only that, but + S + V|The food was great. Not only that, but it was cheap.|La comida estaba buenísima. No solo eso, sino que era barata.
co11|3|conectar|At the end of the day,…|Al fin y al cabo…|lo que importa al final|At the end of the day + S + V|At the end of the day, it's your decision.|Al fin y al cabo, es tu decisión.
co12|2|conectar|By the way,…|Por cierto…|cambiar de tema o añadir algo de pasada|By the way + S + V|By the way, did you call your mom?|Por cierto, ¿llamaste a tu mamá?
co13|2|conectar|In fact,…|De hecho…|reforzar con un dato|In fact + S + V|I like the city. In fact, I want to live here.|Me gusta la ciudad. De hecho, quiero vivir aquí.
co14|3|conectar|On top of that,…|Además… / Y encima…|añadir un problema o una ventaja más|On top of that + S + V|The bus was late. On top of that, it was raining.|El bus llegó tarde. Y encima, estaba lloviendo.
pd01|1|pedir|Could you…?|¿Podrías…?|pedir algo con educación|Could + S + BASE + OBJ ?|Could you help me with this box?|¿Podrías ayudarme con esta caja?
pd02|1|pedir|Can I have…?|¿Me das…?|pedir algo en una tienda o un restaurante|Can + S + have + N ?|Can I have a glass of water, please?|¿Me das un vaso de agua, por favor?
pd03|2|pedir|Would you mind…?|¿Te importaría…?|pedir un favor con mucha educación|Would + S + mind + V-ing ?|Would you mind closing the window?|¿Te importaría cerrar la ventana?
pd04|1|pedir|Do you want me to…?|¿Quieres que…?|ofrecer ayuda|Do + S + want + me + to + BASE ?|Do you want me to call a taxi?|¿Quieres que llame un taxi?
pd05|2|pedir|Why don't we…?|¿Por qué no…?|sugerir un plan|Why + do + n't + S + BASE ?|Why don't we eat out tonight?|¿Por qué no comemos afuera esta noche?
pd06|2|pedir|How about…?|¿Qué tal si…?|proponer algo|How about + V-ing ?|How about going to the park?|¿Qué tal si vamos al parque?
pd07|3|pedir|I was wondering if…|Me preguntaba si…|pedir algo de forma muy amable|S + was + wondering if + S + could + BASE|I was wondering if you could help me.|Me preguntaba si podrías ayudarme.
pd08|1|pedir|Let's…|Vamos a… / Hagamos…|proponer hacer algo juntos|Let's + BASE|Let's take a break.|Tomemos un descanso.
pd09|2|pedir|Is it OK if I…?|¿Está bien si…?|pedir permiso|Is + it + OK if + S + V ?|Is it OK if I open the window?|¿Está bien si abro la ventana?
pd10|2|pedir|Do you need a hand?|¿Te ayudo?|ofrecer ayuda en tono informal|Do + S + need + a hand ?|That looks heavy. Do you need a hand?|Eso se ve pesado. ¿Te ayudo?
pd11|1|pedir|I'd like…|Quisiera…|pedir algo con educación|S + 'd + like + N|I'd like a coffee, please.|Quisiera un café, por favor.
pd12|2|pedir|You should…|Deberías…|dar un consejo|S + should + BASE|You should see a doctor.|Deberías ver a un médico.
pd13|3|pedir|If I were you, I'd…|Yo en tu lugar… / Si yo fuera tú…|dar un consejo poniéndote en su lugar|If + S + were + you + S + 'd + BASE|If I were you, I'd take the job.|Yo en tu lugar, aceptaría el trabajo.
pd14|2|pedir|Do you mind if I…?|¿Te importa si…?|pedir permiso con educación|Do + S + mind if + S + V ?|Do you mind if I sit here?|¿Te importa si me siento aquí?
rx01|1|reaccionar|That sounds great!|¡Suena genial!|reaccionar a una buena idea|That + sounds + ADJ|A trip to the coast? That sounds great!|¿Un viaje a la costa? ¡Suena genial!
rx02|2|reaccionar|You're kidding!|¡No te creo!|sorpresa ante algo difícil de creer|S + 're + V-ing|You're kidding! Did she really win?|¡No te creo! ¿De verdad ganó?
rx03|2|reaccionar|No way!|¡No puede ser!|sorpresa fuerte|Expresión fija|No way! Did you really meet Shakira?|¡No puede ser! ¿De verdad conociste a Shakira?
rx04|1|reaccionar|That's a shame.|Qué lástima.|reaccionar a una mala noticia leve|That + 's + a shame|Oh, you can't come. That's a shame.|Ah, no puedes venir. Qué lástima.
rx05|2|reaccionar|I'm glad to hear that.|Me alegra oír eso.|reaccionar a una buena noticia|S + 'm + glad to hear that|I got the job! — I'm glad to hear that.|¡Conseguí el trabajo! — Me alegra oír eso.
rx06|2|reaccionar|I'm sorry to hear that.|Lamento oír eso.|reaccionar a una mala noticia|S + 'm + sorry to hear that|Your dog is sick? — I'm sorry to hear that.|¿Tu perro está enfermo? — Lamento oír eso.
rx07|1|reaccionar|Congratulations!|¡Felicitaciones!|felicitar a alguien|Expresión fija|I passed the exam! — Congratulations!|¡Aprobé el examen! — ¡Felicitaciones!
rx08|2|reaccionar|I can't believe…|No puedo creer…|sorpresa o indignación|S + can + n't + believe + S + V|I can't believe it's already December.|No puedo creer que ya sea diciembre.
rx09|2|reaccionar|Good for you!|¡Bien por ti!|alegrarte por un logro de otro|Expresión fija|I run every day now. — Good for you!|Ahora corro todos los días. — ¡Bien por ti!
rx10|2|reaccionar|It doesn't matter.|No importa.|quitarle importancia a algo|It + does + n't + matter|Sorry, I forgot. — It doesn't matter.|Perdón, se me olvidó. — No importa.
rx11|3|reaccionar|That makes sense.|Tiene sentido.|cuando algo te convence|That + makes sense|Ah, that makes sense. Thanks for explaining.|Ah, tiene sentido. Gracias por explicarlo.
rx12|3|reaccionar|I'm so happy for you.|Me alegro mucho por ti.|alegría sincera por otro|S + 'm + so happy for + OBJ|We're getting married! — I'm so happy for you!|¡Nos vamos a casar! — ¡Me alegro mucho por ti!
rx13|2|reaccionar|What a…!|¡Qué…!|exclamar sobre algo. «a» solo con un sustantivo contable en singular (What a day!); sin «a» con plural o incontable (What nice weather!)|What + a + ADJ + N|What a beautiful day!|¡Qué día tan bonito!
rx14|3|reaccionar|No worries.|Tranquilo. / No te preocupes.|responder a una disculpa o a un gracias|Expresión fija|No worries, these things happen.|Tranquilo, son cosas que pasan.
`.trim().split(String.fromCharCode(10));

/* Temas para «Habla 1 minuto». De la vida, no de un examen: una charla de
   verdad es eso. Formato: id | tema | pregunta | guía (separada por ;) | chunks sugeridos */
const RAW_TEMAS = `
t01|Tu trabajo|Tell me about your job.|¿Qué haces?;¿Qué es lo que más te gusta?;¿Qué cambiarías?|yo03,yo04,yo11,co06
t02|Tus estudios|What are you studying, and why?|¿Qué estudias?;¿Por qué lo elegiste?;¿Qué quieres hacer después?|yo05,pl09,co03,pl06
t03|Tu familia|Tell me about your family.|¿Con quién vives?;¿Cómo son?;¿Qué hacen juntos?|yo12,ru06,op13,co07
t04|La música|What kind of music do you like?|¿Qué escuchas?;¿Desde cuándo?;¿Una canción que te marcó?|yo06,yo07,pa03,op04
t05|El fútbol|Do you like football? Which team do you support?|¿Cuál es tu equipo?;¿Un partido que recuerdes?;¿Por qué te gusta?|yo10,pa04,op07,pa08
t06|Tecnología e IA|How do you use technology in your life?|¿Qué usas cada día?;¿Te ayuda o te distrae?;¿Qué opinas de la IA?|ru01,op03,ac04,co04
t07|Un viaje|Tell me about a trip you remember.|¿A dónde fuiste?;¿Qué pasó?;¿Volverías?|pa01,pa06,pa07,pa08
t08|Tu ciudad|What's your city like?|¿Qué tiene de bueno?;¿Qué tiene de malo?;¿Vivirías en otra?|op01,co02,co04,op14
t09|Un día normal|Describe a normal day in your life.|¿A qué hora empiezas?;¿Qué haces primero?;¿Cómo termina?|ru10,ru11,ru08,ru03
t10|Algo que aprendiste|Tell me about something you learned recently.|¿Qué aprendiste?;¿Cómo lo aprendiste?;¿Para qué te sirve?|pa05,pa13,co09,re06
t11|Una película o serie|Tell me about a movie or a series you liked.|¿De qué trata?;¿Qué te gustó?;¿La recomendarías?|op05,op07,pa08,op11
t12|Tus planes|What are your plans for next year?|¿Qué quieres lograr?;¿Qué tienes que hacer?;¿Qué podría salir mal?|pl02,pl03,pl06,pl12
`.trim().split(String.fromCharCode(10));

const CHUNKS = (() => {
  const FUN = [
    { id:'abrir',      n:'👋 Abrir y cerrar',   d:'Saludar, empezar una charla y despedirte sin cortar en seco' },
    { id:'yo',         n:'🙋 Hablar de ti',      d:'De dónde eres, qué haces, qué te gusta' },
    { id:'rutina',     n:'🔁 Tu día a día',      d:'Lo que haces normalmente y cada cuánto' },
    { id:'pasado',     n:'⏪ Contar lo que pasó', d:'Empezar, encadenar y terminar una historia' },
    { id:'planes',     n:'🗓 Planes',            d:'Lo que vas a hacer, lo que te gustaría y lo que depende de algo' },
    { id:'opinar',     n:'💭 Opinar',            d:'Decir lo que piensas, con fuerza o con suavidad' },
    { id:'acuerdo',    n:'🤝 De acuerdo o no',   d:'Dar la razón o llevar la contraria sin pelear' },
    { id:'pensar',     n:'⏳ Ganar tiempo',      d:'Lo que se dice mientras piensas, para no quedarte callado' },
    { id:'reparar',    n:'🛟 No entendí',        d:'Pedir que repitan, aclarar y decirlo de otra forma' },
    { id:'conectar',   n:'🔗 Unir ideas',        d:'Las palabras que pegan una frase con la siguiente' },
    { id:'pedir',      n:'🙏 Pedir y sugerir',   d:'Pedir, ofrecer, dar permiso y aconsejar' },
    { id:'reaccionar', n:'😮 Reaccionar',        d:'Responder a una noticia buena, mala o increíble' }
  ];
  const ESC = [
    { id:1, n:'Sobrevivir', d:'Lo mínimo para no quedarte mudo' },
    { id:2, n:'Conversar',  d:'Para sostener una charla de verdad' },
    { id:3, n:'Matizar',    d:'Para sonar natural y con cortesía' }
  ];
  /* Lo que se ofrece en Habla 1 minuto cuando te trabas */
  const SALVAVIDAS = ['pe01', 'pe04', 'pe05', 're06', 're07'];

  /* Normalizar para detectar. «I'm», «I am» e «I’m» tienen que ser lo mismo,
     así que las contracciones de pronombre y de auxiliar se abren. La 's del
     posesivo («Miguel's») NO se toca: solo se abre detrás de las palabras que
     la llevan como «is». Abrir todas las 's convertía «Miguel's plan» en
     «Miguel is plan». */
  const ES_IS = /\b(it|that|what|there|here|he|she|who|how|where)'s\b/g;
  function normaliza(t){
    return ' ' + String(t || '').toLowerCase()
      .replace(/[’‘`´]/g, "'")
      .replace(/\bwon't\b/g, 'will not').replace(/\bcan't\b/g, 'can not').replace(/\bcannot\b/g, 'can not')
      .replace(/\bshan't\b/g, 'shall not').replace(/n't\b/g, ' not')
      .replace(/\blet's\b/g, 'let us').replace(ES_IS, '$1 is')
      .replace(/'m\b/g, ' am').replace(/'re\b/g, ' are').replace(/'ve\b/g, ' have')
      .replace(/'ll\b/g, ' will').replace(/'d\b/g, ' would')
      .replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
  }

  /* Las tildes se quitan ANTES de normalizar: normaliza() borra todo lo que no
     es a-z, y «todavía» quedaba «todav a» (buscar «dejame» no encontraba «Déjame»). */
  const sinTildes = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '');

  const LISTA = RAW_CHUNKS.map(l => {
    const p = l.split('|');
    const c = { id:p[0], esc:+p[1], fun:p[2], en:p[3], es:p[4], cuando:p[5], m:p[6], xe:p[7], xs:p[8] };
    c.seg = c.en.split('…').map(s => normaliza(s).trim()).filter(Boolean);
    c.k = normaliza(sinTildes(c.en + ' ' + c.es + ' ' + c.cuando));
    return c;
  });
  const IDX = new Map(LISTA.map(c => [c.id, c]));
  const porId = id => IDX.get(id) || null;

  const TEMAS = RAW_TEMAS.map(l => {
    const p = l.split('|');
    return { id:p[0], n:p[1], q:p[2], guia:p[3].split(';'), ids:p[4].split(',') };
  });

  /* ¿Qué chunks hay en este texto? Cada trozo del chunk tiene que aparecer
     entero (con espacios alrededor, así «then» no salta dentro de «authentic») y
     en orden: «I'd rather… than…» no cuenta si «than» va antes. Y cerca: en un
     hueco «…» caben como mucho MAXH palabras («I was born in Cali… [once palabras]…
     when» no es «I was… when…»; en Vídeos se junta la letra entera).
     huellas() devuelve cada aparición como [inicio, fin] en el texto normalizado. */
  const MAXH = 6;
  /* Detrás de un determinante, el trozo no es el chunk: «What kind of music» no es
     «Kind of.» y «there's no way to» no es «No way!». */
  const ANTES_NO = {
    pe11: ['what', 'which', 'this', 'that', 'these', 'those', 'the', 'a', 'any', 'some', 'every', 'same', 'other', 'another'],
    rx03: ['is', 'was', 'be', 'been', 'a', 'the', 'any', 'no', 'only', 'one', 'some', 'this', 'that', 'other', 'another', 'same', 'every', 'which']
  };
  function huellas(norm, c){
    const seg = c.seg, out = [], no = ANTES_NO[c.id];
    if(!seg.length) return out;
    const hallar = (i, desde) => norm.indexOf(' ' + seg[i] + ' ', desde);
    function sigue(i, pos){            // fin de la aparición desde el trozo i, o -1
      for(let p = hallar(i, pos); p >= 0; p = hallar(i, p + 1)){
        const h = norm.slice(pos, p).trim();
        if(h && h.split(' ').length > MAXH) return -1;   // las siguientes quedan aún más lejos
        const fin = p + seg[i].length + 1;
        if(i === seg.length - 1) return fin;
        const f = sigue(i + 1, fin);
        if(f >= 0) return f;
      }
      return -1;
    }
    for(let p = hallar(0, 0); p >= 0; p = hallar(0, p + 1)){
      if(no && no.includes(norm.slice(0, p).trim().split(' ').pop())) continue;
      const fin = p + seg[0].length + 1;
      const f = seg.length === 1 ? fin : sigue(1, fin);
      if(f >= 0) out.push([p, f]);
    }
    return out;
  }
  const contiene = (norm, c) => huellas(norm, c).length > 0;
  /** ¿Lleva este texto el chunk? Sin quitar los que van dentro de otro. */
  const usa = (t, c) => !!c && contiene(normaliza(t), c);

  /** Los chunks que se USARON. Uno que solo aparece dentro de otro más largo
     («I agree» dentro de «I agree with you», «Could you…?» dentro de «Could you
     speak more slowly?») no cuenta aparte; si además sale suelto, sí. */
  function enTexto(t){
    const n = normaliza(t);
    const hay = LISTA.map(c => ({ c, h: huellas(n, c) })).filter(x => x.h.length);
    const dentro = ([a, b], x) => hay.some(y => y !== x &&
      y.h.some(([a2, b2]) => a2 <= a && b <= b2 && b2 - a2 > b - a));
    return hay.filter(x => x.h.some(s => !dentro(s, x))).map(x => x.c);
  }

  /* Para el enlace a Frases: el primer trozo, escrito como se ve («I'm thinking
     of»), porque la búsqueda de Frases compara letra a letra con lo escrito. */
  function nucleo(c){
    return String((c && c.en) || '').split('…')[0].replace(/[\s,.;:!?¿¡]+$/, '').trim();
  }

  function buscar(q){
    const n = normaliza(sinTildes(q)).trim();
    if(!n) return LISTA.slice();
    return LISTA.filter(c => c.k.indexOf(n) >= 0);
  }

  /* Comprobación repetible desde consola: CHUNKS.auditar()
     Lo que de verdad importa de un ejemplo es que sea inglés correcto y que USE
     el chunk. Lo primero lo dice el corrector del propio documento (ANL para el
     inglés, ES para el español); lo segundo, el mismo detector que usan
     Escribir y Vídeos. */
  function auditar(){
    const malas = [];
    const A = (typeof window !== 'undefined' && window.APP) || null;
    const rojos = o => (o && typeof o.rojos === 'number') ? o.rojos : 0;
    const vistos = new Set();
    LISTA.forEach(c => {
      if(vistos.has(c.id)) malas.push('id repetido: ' + c.id);
      vistos.add(c.id);
      if(!/^[a-z]{2}\d{2}$/.test(c.id)) malas.push('id con forma rara: ' + c.id);
      if(!FUN.some(f => f.id === c.fun)) malas.push(c.id + ': grupo que no existe «' + c.fun + '»');
      if(!(c.esc >= 1 && c.esc <= 3)) malas.push(c.id + ': escalón fuera de 1-3');
      if(!(c.en && c.es && c.cuando && c.m && c.xe && c.xs)) malas.push(c.id + ': hay un campo vacío');
      if(!contiene(normaliza(c.xe), c)) malas.push(c.id + ': el ejemplo no usa «' + c.en + '»: ' + c.xe);
      if(A){
        try { if(rojos(A.ANL.analizar(c.xe)) > 0) malas.push(c.id + ': el corrector marca en rojo el ejemplo: ' + c.xe); }
        catch(e){ malas.push(c.id + ': el corrector falló con el ejemplo'); }
        try { if(rojos(A.ES.analizar(c.xs)) > 0) malas.push(c.id + ': el corrector de español marca en rojo: ' + c.xs); }
        catch(e){ malas.push(c.id + ': el corrector de español falló'); }
      }
    });
    TEMAS.forEach(t => t.ids.forEach(i => { if(!porId(i)) malas.push('el tema ' + t.id + ' sugiere un chunk que no existe: ' + i); }));
    SALVAVIDAS.forEach(i => { if(!porId(i)) malas.push('salvavidas que no existe: ' + i); });

    /* Pruebas de fuego. Sin las negativas, un detector que dijera «sí» a todo
       aprobaría este examen. */
    const ids = t => enTexto(t).map(c => c.id);
    if(!ids('I am thinking of moving').includes('pl03')) malas.push('«I am thinking of» no detecta pl03');
    if(!ids('I’m thinking of it').includes('pl03')) malas.push('el apóstrofo curvo no detecta pl03');
    if(ids("Miguel's plan is good.").length) malas.push("la 's posesiva inventa chunks");
    if(ids('Blue cars are fast.').length) malas.push('una frase sin chunks devuelve alguno');
    if(ids("than walking, I'd rather sleep").includes('op14')) malas.push('los trozos al revés cuentan');
    if(ids('What kind of music do you like?').includes('pe11')) malas.push('«What kind of» cuenta como «Kind of.»');
    if(ids('I agree with you.').includes('ac01')) malas.push('un chunk dentro de otro cuenta doble');
    if(!buscar('dejame').length) malas.push('buscar sin tildes no encuentra «Déjame»');

    return { malas, ok: malas.length === 0, total: LISTA.length, temas: TEMAS.length, conCorrector: !!A };
  }

  return { LISTA, FUN, ESC, TEMAS, SALVAVIDAS, porId, buscar, enTexto, usa, normaliza, nucleo, auditar };
})();
