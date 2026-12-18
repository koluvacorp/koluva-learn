/* Textos de Explorá: clave|es|en|pt|fr */
(function (g) {
  'use strict';
  const raw = `
navExplore|Explorá|Explore|Explore|Explorer
x.intro|Cursos de cultura general de Koluva. Funcionan sin internet y sin cuenta.|General knowledge courses by Koluva. They work offline, no account needed.|Cursos de cultura geral da Koluva. Funcionam sem internet e sem conta.|Cours de culture générale Koluva. Hors ligne et sans compte.
x.flags|Banderas del mundo|World flags|Bandeiras do mundo|Drapeaux du monde
x.flags.d|195 países: reconocé cada bandera.|195 countries: know every flag.|195 países: reconheça cada bandeira.|195 pays : reconnaissez chaque drapeau.
x.capitals|Capitales y países|Capitals and countries|Capitais e países|Capitales et pays
x.capitals.d|Capitales y continentes.|Capitals and continents.|Capitais e continentes.|Capitales et continents.
x.world|Historia universal|World history|História universal|Histoire universelle
x.world.d|Fechas, hechos y personajes.|Dates, events and people.|Datas, fatos e personagens.|Dates, faits et personnages.
x.argentina|Historia argentina|Argentine history|História argentina|Histoire argentine
x.argentina.d|De la colonia a la democracia.|From colony to democracy.|Da colônia à democracia.|De la colonie à la démocratie.
x.science|Ciencia|Science|Ciência|Sciences
x.science.d|Tabla periódica, sistema solar y cuerpo humano.|Periodic table, solar system and human body.|Tabela periódica, sistema solar e corpo humano.|Tableau périodique, système solaire et corps humain.
x.math|Matemática|Maths|Matemática|Mathématiques
x.math.d|Ejercicios nuevos cada vez (1 a 5 estrellas) y teoría.|Fresh exercises every time (1 to 5 stars) and theory.|Exercícios novos sempre (1 a 5 estrelas) e teoria.|Des exercices toujours neufs (1 à 5 étoiles) et de la théorie.
x.theory|Teoría|Theory|Teoria|Théorie
x.theoryMix|Teoría mixta|Mixed theory|Teoria mista|Théorie mixte
x.onlyEs|Este curso está solo en español.|This course is in Spanish only.|Este curso está só em espanhol.|Ce cours est uniquement en espagnol.
x.mastered|Dominado|Mastered|Dominado|Maîtrisé
x.masteredOf|{n} de {t} fichas dominadas|{n} of {t} cards mastered|{n} de {t} fichas dominadas|{n} fiches maîtrisées sur {t}
x.dueToday|Para repasar hoy|Due today|Para revisar hoje|À réviser aujourd’hui
x.seen|Vistas|Seen|Vistas|Vues
x.best|Mejor contrarreloj|Best time attack|Melhor contra o tempo|Meilleur contre-la-montre
x.bestStreak|Mejor racha|Best streak|Melhor sequência|Meilleure série
x.all|Todo|All|Tudo|Tout
x.section|Tema|Topic|Tema|Thème
x.modes|Cómo estudiar|How to study|Como estudar|Comment étudier
x.cards|Tarjetas|Flashcards|Cartões|Cartes
x.cards.d|Repaso espaciado, dando vuelta la tarjeta.|Spaced repetition with flip cards.|Repetição espaçada virando o cartão.|Répétition espacée avec cartes à retourner.
x.choice|Elegir 1 de 4|Pick 1 of 4|Escolher 1 de 4|1 parmi 4
x.choice.d|Mirá la pregunta y elegí la respuesta.|Read the prompt and pick the answer.|Leia a pergunta e escolha a resposta.|Lisez la question et choisissez.
x.rchoice|Al revés|Reversed|Ao contrário|Inversé
x.rchoice.d|Te damos la capital, elegí el país.|Given the capital, pick the country.|Dada a capital, escolha o país.|La capitale est donnée, trouvez le pays.
x.pick|Elegir la bandera|Pick the flag|Escolher a bandeira|Choisir le drapeau
x.pick.d|Te damos el nombre, elegí entre 4 banderas.|Given the name, choose among 4 flags.|Dado o nome, escolha entre 4 bandeiras.|Le nom est donné, choisissez parmi 4 drapeaux.
x.type|Escribir|Type it|Escrever|Écrire
x.type.d|Escribí la respuesta. Perdona tildes y un error de tipeo.|Type the answer. Accents and one typo are forgiven.|Escreva a resposta. Acentos e um erro são perdoados.|Écrivez la réponse. Accents et une faute tolérés.
x.tf|Verdadero o falso|True or false|Verdadeiro ou falso|Vrai ou faux
x.tf.d|Decidí rápido si la afirmación es correcta.|Decide whether the statement is right.|Decida se a afirmação está certa.|Dites si l’affirmation est juste.
x.order|Ordenar|Put in order|Ordenar|Classer
x.order.d|Acomodá cuatro elementos en su orden.|Put four items in order.|Coloque quatro itens em ordem.|Mettez quatre éléments dans l’ordre.
x.orderTime|Ordená del más antiguo al más reciente|Order from oldest to newest|Ordene do mais antigo ao mais recente|Classez du plus ancien au plus récent
x.timed|Contrarreloj|Time attack|Contra o tempo|Contre-la-montre
x.timed.d|60 segundos. Cada acierto seguido suma más.|60 seconds. Streaks score more.|60 segundos. Sequências valem mais.|60 secondes. Les séries rapportent plus.
x.errors|Repasar errores|Review mistakes|Revisar erros|Revoir les erreurs
x.errors.d|Solo lo que te costó.|Only what you missed.|Só o que você errou.|Seulement ce que vous avez raté.
x.due|Repasar lo de hoy|Review what’s due|Revisar o de hoje|Réviser l’essentiel du jour
x.due.d|Las fichas que vencieron.|Cards whose turn has come.|As fichas vencidas.|Les fiches arrivées à échéance.
x.noDue|Nada vence hoy.|Nothing is due today.|Nada vence hoje.|Rien n’est dû aujourd’hui.
x.noErrors|No hay errores pendientes.|No pending mistakes.|Sem erros pendentes.|Aucune erreur en attente.
x.check|Comprobar|Check|Conferir|Vérifier
x.next|Siguiente|Next|Próxima|Suivant
x.show|Mostrar respuesta|Show answer|Mostrar resposta|Voir la réponse
x.knew|La sabía|I knew it|Eu sabia|Je savais
x.missed|No la sabía|I missed it|Não sabia|Je ne savais pas
x.right|Correcto|Correct|Correto|Correct
x.wrong|Incorrecto. Era: {a}|Not quite. It was: {a}|Incorreto. Era: {a}|Raté. La réponse : {a}
x.true|Verdadero|True|Verdadeiro|Vrai
x.false|Falso|False|Falso|Faux
x.answerIs|¿La respuesta es esta?|Is this the answer?|A resposta é esta?|Est-ce la bonne réponse ?
x.yourAnswer|Tu respuesta|Your answer|Sua resposta|Votre réponse
x.score|{n} de {t} correctas|{n} of {t} correct|{n} de {t} certas|{n} bonnes sur {t}
x.points|{n} puntos|{n} points|{n} pontos|{n} points
x.done|Tanda terminada|Round finished|Rodada concluída|Série terminée
x.again|Otra tanda|Another round|Outra rodada|Une autre série
x.back|Volver al curso|Back to course|Voltar ao curso|Retour au cours
x.toReview|Para repasar|To review|Para revisar|À revoir
x.streak|Racha {n}|Streak {n}|Sequência {n}|Série {n}
x.seconds|{n} s|{n} s|{n} s|{n} s
x.convert|Pasar a mis tarjetas|Add to my cards|Levar para meus cartões|Ajouter à mes cartes
x.converted|Se agregaron {n} tarjetas a tu repaso.|{n} cards added to your review.|{n} cartões adicionados à sua revisão.|{n} cartes ajoutées à votre révision.
x.nothingNew|Esas tarjetas ya estaban en tu repaso.|Those cards were already there.|Esses cartões já estavam lá.|Ces cartes y sont déjà.
x.source|Fuente|Source|Fonte|Source
x.sources|Fuentes del curso|Course sources|Fontes do curso|Sources du cours
x.loading|Cargando curso…|Loading course…|Carregando o curso…|Chargement du cours…
x.loadError|No se pudo cargar el curso.|The course could not be loaded.|Não foi possível carregar o curso.|Impossible de charger le cours.
x.retry|Reintentar|Retry|Tentar de novo|Réessayer
x.stars|{n} estrellas|{n} stars|{n} estrelas|{n} étoiles
x.starsOf|{n} de {t} estrellas ganadas|{n} of {t} stars earned|{n} de {t} estrelas ganhas|{n} étoiles sur {t}
x.level|Dificultad {n}|Difficulty {n}|Dificuldade {n}|Difficulté {n}
x.mathHow|Tocá una estrella para practicar ese nivel. Con 8 de 10 la ganás.|Tap a star to practise that level. 8 out of 10 earns it.|Toque numa estrela para praticar o nível. 8 de 10 para ganhá-la.|Touchez une étoile pour ce niveau. 8 sur 10 pour la gagner.
x.guided|Desbloqueo guiado: abrir cada estrella al ganar la anterior|Guided: unlock each star after earning the previous one|Modo guiado: liberar cada estrela ao ganhar a anterior|Mode guidé : débloquer chaque étoile après la précédente
x.locked|Ganá la estrella anterior|Earn the previous star first|Ganhe a estrela anterior|Gagnez d’abord l’étoile précédente
x.typedMode|Escribir el resultado cuando es un número|Type the result when it is a number|Digitar o resultado quando for número|Saisir le résultat quand c’est un nombre
x.earned|Ganaste la estrella {n}|You earned star {n}|Você ganhou a estrela {n}|Étoile {n} gagnée
x.mix|Contrarreloj mixto|Mixed time attack|Contra o tempo misto|Contre-la-montre mixte
x.reviewExplore|Explorá: {n} fichas para hoy|Explore: {n} cards due|Explore: {n} fichas para hoje|Explorer : {n} fiches aujourd’hui
x.up|Subir|Move up|Subir|Monter
x.down|Bajar|Move down|Descer|Descendre
`;
  for (const line of raw.trim().split('\n')) { const [key, ...v] = line.split('|'); g.KLI18N[key] = v; }
})(typeof self !== 'undefined' ? self : globalThis);
