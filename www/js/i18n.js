/* Textos: clave -> [es, en, pt, fr]. */
(function (g, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else g.KLI18N = f(); })(typeof self !== 'undefined' ? self : this, function () {
  const raw = `
navHome|Inicio|Home|Início|Accueil
navSubjects|Materias|Courses|Matérias|Matières
navReview|Repaso|Review|Revisão|Révision
navPlan|Planificador|Planner|Planejador|Planning
navFocus|Concentración|Focus|Foco|Concentration
navLibrary|Biblioteca|Library|Biblioteca|Bibliothèque
navStats|Estadísticas|Statistics|Estatísticas|Statistiques
navSettings|Ajustes|Settings|Ajustes|Réglages
hello.morning|Buen día|Good morning|Bom dia|Bonjour
hello.afternoon|Buenas tardes|Good afternoon|Boa tarde|Bon après-midi
hello.evening|Buenas noches|Good evening|Boa noite|Bonsoir
cancel|Cancelar|Cancel|Cancelar|Annuler
save|Guardar|Save|Salvar|Enregistrer
delete|Eliminar|Delete|Excluir|Supprimer
close|Cerrar|Close|Fechar|Fermer
edit|Editar|Edit|Editar|Modifier
done|Listo|Done|Pronto|Terminé
back|Volver|Back|Voltar|Retour
next|Siguiente|Next|Próximo|Suivant
skip|Saltar|Skip|Pular|Passer
start|Empezar|Start|Começar|Démarrer
send|Enviar|Send|Enviar|Envoyer
use|Usar|Use|Usar|Utiliser
all|Todos|All|Todos|Tous
name|Nombre|Name|Nome|Nom
kind|Tipo|Type|Tipo|Type
date|Fecha|Date|Data|Date
today|hoy|today|hoje|aujourd’hui
overdue|vencido|overdue|atrasado|en retard
inDays|en {n} d|in {n} d|em {n} d|dans {n} j
saved|Guardado|Saved|Salvo|Enregistré
saveError|No se pudo guardar. Exportá un respaldo.|Could not save. Export a backup.|Não foi possível salvar. Exporte uma cópia.|Enregistrement impossible. Exportez une sauvegarde.
required|Falta: {field}|Missing: {field}|Falta: {field}|Manque : {field}
confirmDelete|¿Eliminar «{name}» y lo que contiene?|Delete “{name}” and its content?|Excluir “{name}” e o conteúdo?|Supprimer « {name} » et son contenu ?
copied|Copiado|Copied|Copiado|Copié
download|Descargar|Download|Baixar|Télécharger
options|Opciones|Options|Opções|Options
notFound|No encontrado|Not found|Não encontrado|Introuvable
nothingYet|Todavía no hay nada.|Nothing yet.|Ainda não há nada.|Rien pour l’instant.
noData|Sin datos todavía.|No data yet.|Sem dados ainda.|Pas encore de données.
addSubject|Nueva materia|New course|Nova matéria|Nouvelle matière
editSubject|Editar materia|Edit course|Editar matéria|Modifier la matière
subject|Materia|Course|Matéria|Matière
subjectName|Nombre de la materia|Course name|Nome da matéria|Nom de la matière
subjectType|Tipo de materia|Kind of course|Tipo de matéria|Type de matière
subjectTypeHint|Cambia los métodos, la herramienta y la plantilla de apuntes.|Changes methods, tool and note template.|Muda métodos, ferramenta e modelo.|Change les méthodes, l’outil et le modèle.
noSubject|Sin materia|No course|Sem matéria|Sans matière
noSubjects|Todavía no tenés materias.|No courses yet.|Ainda não há matérias.|Aucune matière.
searchSubject|Buscar materia|Search course|Buscar matéria|Chercher une matière
allStatuses|Todos los estados|All statuses|Todos os status|Tous les statuts
sortBy|Ordenar por|Sort by|Ordenar por|Trier par
sortName|Nombre|Name|Nome|Nom
sortProgress|Progreso|Progress|Progresso|Progrès
status|Estado|Status|Situação|Statut
status.Cursando|Cursando|In progress|Cursando|En cours
status.Regular|Regular|Regular|Regular|Admise
status.Promocionada|Promocionada|Passed with promotion|Aprovada por promoção|Validée avec mention
status.Aprobada|Aprobada|Passed|Aprovada|Validée
status.Final pendiente|Final pendiente|Final pending|Final pendente|Examen final à passer
status.Libre|Libre|Failed attendance|Reprovada|Non validée
status.Equivalencia|Equivalencia|Credit transfer|Equivalência|Équivalence
customStatus|Otro estado (opcional)|Custom status (optional)|Outro status (opcional)|Autre statut (facultatif)
institution|Institución|Institution|Instituição|Établissement
period|Año o período|Year or term|Ano ou período|Année ou période
grade|Nota final|Final grade|Nota final|Note finale
correlatives|Correlativas|Prerequisite courses|Pré-requisitos|Cours préalables
goal|Objetivo|Goal|Objetivo|Objectif
goalDate|Fecha objetivo|Target date|Data alvo|Date visée
gradeScale|Nota máxima|Top grade|Nota máxima|Note maximale
passMark|Nota para aprobar|Pass mark|Nota de aprovação|Note de passage
program|Carrera, curso u objetivo|Degree, course or goal|Curso ou objetivo|Cursus ou objectif
addProgram|Nueva carrera o curso|New degree or course|Novo curso|Nouveau cursus
career|Carrera|Degree|Graduação|Cursus
course|Curso|Course|Curso|Cours
learningGoal|Objetivo de aprendizaje|Learning goal|Objetivo de estudo|Objectif d’apprentissage
noProgram|Sin carrera|No degree|Sem curso|Sans cursus
programEmpty|Sin materias todavía.|No courses yet.|Sem matérias ainda.|Aucune matière.
welcomeTitle|Armá tu primer plan|Build your first plan|Monte seu primeiro plano|Créez votre premier plan
welcomeText|Creá una materia, partí de una plantilla o traé un respaldo. Todo funciona sin internet y sin cuenta.|Create a course, start from a template or restore a backup. Everything works offline and without an account.|Crie uma matéria, use um modelo ou restaure uma cópia. Funciona offline e sem conta.|Créez une matière, partez d’un modèle ou restaurez une sauvegarde. Tout marche hors ligne, sans compte.
todayGoal|Meta de hoy|Today’s goal|Meta de hoje|Objectif du jour
ofMinutes|de {n} min|of {n} min|de {n} min|sur {n} min
thisWeek|Esta semana|This week|Esta semana|Cette semaine
vsPrev|que la anterior|vs last week|vs anterior|vs précédente
streak|Racha|Streak|Sequência|Série
daysInRow|días seguidos|days in a row|dias seguidos|jours d’affilée
level|Nivel|Level|Nível|Niveau
points_|{n} puntos|{n} points|{n} pontos|{n} points
points|{n} puntos|{n} points|{n} pontos|{n} points
accuracy|Aciertos|Accuracy|Acertos|Réussite
inExercises|en ejercicios|in exercises|em exercícios|aux exercices
continue|Seguir donde dejaste|Pick up where you left off|Continuar de onde parou|Reprendre
recommended|Conviene seguir con|Recommended next|Recomendado agora|Conseillé ensuite
noTopicsYet|Cargá el temario de una materia para ver qué sigue.|Add a syllabus to see what comes next.|Adicione o programa para ver o próximo.|Ajoutez un programme pour voir la suite.
needsAttention|Para atender|Needs attention|Precisa de atenção|À traiter
allClear|Nada pendiente por ahora.|Nothing pending.|Nada pendente.|Rien en attente.
cardsDue|{n} tarjetas para repasar|{n} cards due|{n} cartões para revisar|{n} cartes à réviser
itemsQueue|{n} cosas en la cola de repaso|{n} items in the review queue|{n} itens na fila|{n} éléments en file
minutesPerDay|Minutos por día|Minutes per day|Minutos por dia|Minutes par jour
progressBySubject|Progreso por materia|Progress by course|Progresso por matéria|Progrès par matière
progress|Progreso|Progress|Progresso|Progrès
studied|Estudiado|Studied|Estudado|Étudié
performance|Rendimiento|Performance|Desempenho|Résultats
mastery|Dominio|Mastery|Domínio|Maîtrise
continueStudying|Continuar estudiando|Continue studying|Continuar estudando|Continuer d’étudier
addFirstUnit|Agregar la primera unidad|Add the first unit|Adicionar a primeira unidade|Ajouter la première unité
general|General|General|Geral|Général
unit|Unidad|Unit|Unidade|Unité
addUnit|Agregar unidad|Add unit|Adicionar unidade|Ajouter une unité
nTopics|{n} temas|{n} topics|{n} temas|{n} thèmes
topic|Tema|Topic|Tema|Thème
noTopic|Sin tema|No topic|Sem tema|Sans thème
addTopic|Agregar tema|Add topic|Adicionar tema|Ajouter un thème
topicNames|Temas (uno por línea)|Topics (one per line)|Temas (um por linha)|Thèmes (un par ligne)
moveUp|Subir|Move up|Subir|Monter
moveDown|Bajar|Move down|Descer|Descendre
requires|Antes conviene:|First study:|Antes estude:|D’abord :
prerequisites|Prerrequisitos|Prerequisites|Pré-requisitos|Prérequis
estimatedHours|Horas estimadas|Estimated hours|Horas estimadas|Heures estimées
estimatedMinutes|Minutos estimados|Estimated minutes|Minutos estimados|Minutes estimées
importSyllabus|Importar temario|Import syllabus|Importar programa|Importer le programme
aiPlan|Plan o contenido de una IA|Plan or content from an AI|Plano ou conteúdo de IA|Plan ou contenu d’une IA
howToStudy|Cómo estudiar esta materia|How to study this course|Como estudar esta matéria|Comment étudier cette matière
state.pending|Pendiente|Pending|Pendente|À faire
state.studying|Estudiando|Studying|Estudando|En étude
state.practicing|Practicando|Practising|Praticando|En pratique
state.review|Necesita repaso|Needs review|Precisa revisar|À revoir
state.mastered|Dominado|Mastered|Dominado|Maîtrisé
tabSyllabus|Temario|Syllabus|Programa|Programme
tabNotes|Apuntes|Notes|Anotações|Notes
tabExercises|Ejercicios|Exercises|Exercícios|Exercices
tabExams|Exámenes|Exams|Provas|Examens
tabReview|Repasar|Review|Revisar|Réviser
tabStats|Estadísticas|Statistics|Estatísticas|Statistiques
tabMaterial|Material|Material|Material|Documents
tool.feynman|Explicar|Explain|Explicar|Expliquer
tool.formulas|Formulario|Formula sheet|Formulário|Formulaire
tool.occlusion|Rotular imágenes|Label images|Rotular imagens|Légender
tool.market|Oferta y demanda|Supply and demand|Oferta e demanda|Offre et demande
tool.timeline|Línea de tiempo|Timeline|Linha do tempo|Frise
tool.vocab|Vocabulario|Vocabulary|Vocabulário|Vocabulaire
tool.snippets|Fragmentos de código|Code snippets|Trechos de código|Extraits de code
tool.cases|Casos|Cases|Casos|Cas
study25|Estudiar ahora|Study now|Estudar agora|Étudier
study|Estudiar|Study|Estudar|Étudier
lesson|Clase|Lesson|Aula|Leçon
lessons|Clases|Lessons|Aulas|Leçons
addLesson|Agregar clase|Add lesson|Adicionar aula|Ajouter une leçon
lessonNames|Clases (una por línea)|Lessons (one per line)|Aulas (uma por linha)|Leçons (une par ligne)
nExercises|{n} ejercicios|{n} exercises|{n} exercícios|{n} exercices
nCards|{n} tarjetas|{n} cards|{n} cartões|{n} cartes
newNote|Nuevo apunte|New note|Nova anotação|Nouvelle note
noNotes|Todavía no hay apuntes.|No notes yet.|Ainda não há anotações.|Aucune note.
practice|Practicar|Practise|Praticar|S’exercer
reviewCards|Repasar tarjetas|Review cards|Revisar cartões|Réviser les cartes
addExercise|Nuevo ejercicio|New exercise|Novo exercício|Nouvel exercice
addCard|Nueva tarjeta|New card|Novo cartão|Nouvelle carte
addMaterial|Agregar material|Add material|Adicionar material|Ajouter un document
noMaterial|Todavía no hay material.|No material yet.|Ainda não há material.|Aucun document.
fileLabel|Archivo (PDF, documento, imagen, video)|File (PDF, document, image, video)|Arquivo (PDF, documento, imagem, vídeo)|Fichier (PDF, document, image, vidéo)
fileHint|Hasta 40 MB. Queda en este dispositivo.|Up to 40 MB. Stays on this device.|Até 40 MB. Fica neste aparelho.|40 Mo max. Reste sur cet appareil.
orLink|O un enlace https|Or an https link|Ou um link https|Ou un lien https
needFileOrLink|Elegí un archivo o pegá un enlace https.|Choose a file or paste an https link.|Escolha um arquivo ou cole um link https.|Choisissez un fichier ou un lien https.
fileTooBig|No se pudo guardar el archivo (máximo 40 MB).|Could not store the file (40 MB max).|Não foi possível salvar o arquivo (máx. 40 MB).|Fichier non enregistré (40 Mo max).
fileMissing|Ese archivo no está en este dispositivo.|That file is not on this device.|Esse arquivo não está neste aparelho.|Ce fichier n’est pas sur cet appareil.
material.link|Enlace|Link|Link|Lien
material.document|Documento|Document|Documento|Document
material.pdf|PDF|PDF|PDF|PDF
material.video|Video|Video|Vídeo|Vidéo
material.image|Imagen|Image|Imagem|Image
concept|Concepto|Concept|Conceito|Notion
explainSimple|Explicalo con tus palabras|Explain it in your own words|Explique com suas palavras|Expliquez avec vos mots
whatUnclear|Qué no te cierra|What is still unclear|O que não ficou claro|Ce qui reste flou
analogy|Una analogía o ejemplo|An analogy or example|Uma analogia ou exemplo|Une analogie ou un exemple
feynman|Explicación Feynman|Feynman explanation|Explicação Feynman|Explication Feynman
index|Índice|Contents|Índice|Sommaire
bookmarks|Marcadores|Bookmarks|Marcadores|Signets
bookmark|Marcar aquí|Bookmark here|Marcar aqui|Marquer ici
noHeadings|Agregá un título (## Título) para marcarlo.|Add a heading (## Title) to bookmark it.|Adicione um título (## Título).|Ajoutez un titre (## Titre).
related|Relacionados|Related|Relacionados|Liés
noteNotFound|No hay un apunte llamado «{title}».|No note called “{title}”.|Não há anotação “{title}”.|Aucune note « {title} ».
content|Contenido|Content|Conteúdo|Contenu
format|Formato|Format|Formato|Format
image|Imagen|Image|Imagem|Image
text|Texto|Text|Texto|Texte
audio|Audio|Audio|Áudio|Audio
code|Código|Code|Código|Code
exerciseType|Tipo de ejercicio|Exercise type|Tipo de exercício|Type d’exercice
ex.open|Para resolver|Open problem|Resolver|À résoudre
ex.choice|Opción múltiple|Multiple choice|Múltipla escolha|Choix multiple
ex.tf|Verdadero o falso|True or false|Verdadeiro ou falso|Vrai ou faux
ex.num|Resultado numérico|Numeric result|Resultado numérico|Résultat numérique
ex.text|Respuesta corta|Short answer|Resposta curta|Réponse courte
ex.code|Código|Code|Código|Code
ex.essay|A desarrollar|Essay|Dissertativa|Rédaction
prompt|Consigna|Question|Enunciado|Énoncé
markdownHint|Admite Markdown y fórmulas con $…$.|Markdown and $…$ formulas work.|Aceita Markdown e $…$.|Markdown et $…$ acceptés.
options|Opciones (una por línea)|Options (one per line)|Opções (uma por linha)|Options (une par ligne)
optionsHint|Solo para opción múltiple.|Multiple choice only.|Só para múltipla escolha.|Pour le choix multiple.
answer|Respuesta correcta|Correct answer|Resposta correta|Bonne réponse
answerHint|Respuesta corta: separá variantes con |.|Short answer: separate variants with a vertical bar.|Resposta curta: variantes com barra vertical.|Réponse courte : variantes avec une barre.
solution|Solución explicada|Worked solution|Solução comentada|Corrigé
hintsLabel|Pistas (una por línea)|Hints (one per line)|Dicas (uma por linha)|Indices (un par ligne)
hintsHint|Se muestran de a una.|Shown one at a time.|Aparecem uma a uma.|Affichés un par un.
difficulty|Dificultad|Difficulty|Dificuldade|Difficulté
easy|Fácil|Easy|Fácil|Facile
medium|Media|Medium|Média|Moyen
hard|Difícil|Hard|Difícil|Difficile
again|Otra vez|Again|De novo|Encore
good|Bien|Good|Bom|Bien
true|Verdadero|True|Verdadeiro|Vrai
false|Falso|False|Falso|Faux
tfAnswer|La respuesta tiene que ser «{a}» o «{b}».|The answer must be “{a}” or “{b}”.|A resposta deve ser “{a}” ou “{b}”.|La réponse doit être « {a} » ou « {b} ».
needOptions|Cargá al menos dos opciones.|Add at least two options.|Adicione ao menos duas opções.|Ajoutez au moins deux options.
answerInOptions|La respuesta tiene que ser una de las opciones.|The answer must be one of the options.|A resposta deve ser uma das opções.|La réponse doit être une des options.
noExercises|Todavía no hay ejercicios.|No exercises yet.|Ainda não há exercícios.|Aucun exercice.
practiceMixed|Práctica mezclada|Mixed practice|Prática misturada|Pratique mélangée
practiceFailed|Rehacer {n} fallados|Redo {n} missed|Refazer {n} errados|Refaire {n} ratés
allTopics|Todos los temas|All topics|Todos os temas|Tous les thèmes
allLevels|Toda dificultad|Any difficulty|Qualquer dificuldade|Toute difficulté
onlyFailed|Solo fallados|Missed only|Só errados|Ratés seulement
nothingRunning|No hay una práctica en curso.|No session running.|Nenhuma sessão ativa.|Aucune session.
sessionDone|Práctica terminada|Session complete|Sessão concluída|Session terminée
correctOf|{a} de {b} bien|{a} of {b} right|{a} de {b} certas|{a} sur {b} justes
yourAnswer|Tu respuesta|Your answer|Sua resposta|Votre réponse
workArea|Desarrollo del procedimiento|Working area|Desenvolvimento|Brouillon
photo|Foto de tu hoja (opcional)|Photo of your sheet (optional)|Foto da folha (opcional)|Photo de la feuille (facultatif)
hint|Pista|Hint|Dica|Indice
showHint|Ver una pista|Show a hint|Ver uma dica|Voir un indice
checkAnswer|Comprobar|Check|Verificar|Vérifier
writeSomething|Intentá una respuesta antes de ver la solución.|Try an answer before seeing the solution.|Tente responder antes de ver a solução.|Tentez une réponse avant de voir la solution.
correct|Correcto|Correct|Correto|Correct
incorrect|Incorrecto|Incorrect|Incorreto|Incorrect
selfCheck|Compará y corregite|Compare and grade yourself|Compare e se corrija|Comparez et corrigez-vous
expected|Respuesta esperada|Expected answer|Resposta esperada|Réponse attendue
iGotIt|La hice bien|I got it right|Acertei|J’ai réussi
iMissed|Me equivoqué|I missed it|Errei|Je me suis trompé
countAsRight|Contar como correcta|Count as correct|Contar como certa|Compter juste
partialCredit|Medio punto|Half credit|Meio ponto|Demi-point
logError|Anotar error|Log mistake|Anotar erro|Noter l’erreur
whatFailed|Qué salió mal|What went wrong|O que deu errado|Ce qui a échoué
correction|Cómo se corrige|How to fix it|Como corrigir|Correction
errorLog|Registro de errores|Mistake log|Registro de erros|Journal d’erreurs
noErrors|Sin errores anotados.|No mistakes logged.|Sem erros anotados.|Aucune erreur notée.
resolved|Resuelto|Resolved|Resolvido|Résolu
reopen|Reabrir|Reopen|Reabrir|Rouvrir
front|Frente|Front|Frente|Recto
back_|Dorso|Back|Verso|Verso
explanationLabel|Explicación (opcional)|Explanation (optional)|Explicação (opcional)|Explication (facultatif)
mediaUrl|Imagen o audio (enlace https)|Image or audio (https link)|Imagem ou áudio (link https)|Image ou audio (lien https)
httpsOnly|El enlace tiene que empezar con https.|The link must start with https.|O link deve começar com https.|Le lien doit commencer par https.
alsoReverse|Crear también al revés|Also create reversed|Criar também invertido|Créer aussi à l’envers
listen|Escuchar|Listen|Ouvir|Écouter
noSpeech|Este dispositivo no tiene voz.|No speech on this device.|Sem voz neste aparelho.|Pas de synthèse vocale.
recallFirst|Respondé de memoria antes de ver|Answer from memory first|Responda de memória antes|Répondez de mémoire
showAnswer|Ver respuesta|Show answer|Ver resposta|Voir la réponse
reviewDone|No quedan tarjetas para repasar.|No cards left to review.|Não há cartões para revisar.|Plus de cartes à réviser.
reviewNow|Repasar {n}|Review {n}|Revisar {n}|Réviser {n}
quiz|Cuestionario|Quiz|Questionário|Quiz
quizMode|Formato|Format|Formato|Format
exportDeck|Exportar mazo|Export deck|Exportar baralho|Exporter le paquet
importDeck|Importar mazo|Import deck|Importar baralho|Importer un paquet
smartQueue|Cola de repaso|Review queue|Fila de revisão|File de révision
failedExercise|Ejercicio fallado|Missed exercise|Exercício errado|Exercice raté
allCards|Todas las tarjetas ({n})|All cards ({n})|Todos os cartões ({n})|Toutes les cartes ({n})
due|para repasar|due|vencido|à réviser
cards|Tarjetas|Cards|Cartões|Cartes
addExam|Nueva fecha de examen|New exam date|Nova data de prova|Nouvelle date d’examen
exam.partial|Parcial|Midterm|Parcial|Partiel
exam.final|Final|Final|Final|Final
exam.makeup|Recuperatorio|Resit|Recuperação|Rattrapage
exam.practical|Práctico|Practical|Prática|TP
examDates|Fechas de examen|Exam dates|Datas de prova|Dates d’examen
noExams|Sin exámenes cargados.|No exams added.|Sem provas.|Aucun examen.
newMock|Nuevo simulacro|New mock exam|Novo simulado|Nouvel examen blanc
mock|Simulacro|Mock exam|Simulado|Examen blanc
mockHistory|Historial de simulacros|Mock history|Histórico de simulados|Historique
noMocks|Todavía no hiciste simulacros.|No mock exams yet.|Nenhum simulado ainda.|Aucun examen blanc.
needExercisesForMock|Primero cargá ejercicios en el banco.|Add exercises to the bank first.|Adicione exercícios primeiro.|Ajoutez d’abord des exercices.
noExercisesMatch|Ningún ejercicio cumple ese filtro.|No exercise matches.|Nenhum exercício atende.|Aucun exercice ne correspond.
questionCount|Cantidad de preguntas|Number of questions|Número de questões|Nombre de questions
timeLimit|Tiempo (minutos)|Time (minutes)|Tempo (minutos)|Durée (minutes)
topicsOptional|Temas (ninguno marcado = todos)|Topics (none checked = all)|Temas (nenhum = todos)|Thèmes (aucun = tous)
points|{n} puntos|{n} points|{n} pontos|{n} points
submitExam|Entregar|Submit|Entregar|Rendre
unanswered|Quedan {n} sin responder. ¿Entregar igual?|{n} unanswered. Submit anyway?|{n} sem resposta. Entregar?|{n} sans réponse. Rendre ?
timeUp|Se terminó el tiempo.|Time is up.|O tempo acabou.|Temps écoulé.
retry|Intentar de nuevo|Try again|Tentar de novo|Réessayer
pendingGrade|Falta corregir {n}|{n} to grade|Falta corrigir {n}|{n} à corriger
passed|Aprobado|Passed|Aprovado|Réussi
failedResult|No aprobado|Not passed|Reprovado|Échoué
scoreOf|Nota {a} de {b}, se aprueba con {c}|Score {a} of {b}, pass at {c}|Nota {a} de {b}, passa com {c}|Note {a} sur {b}, seuil {c}
compareAttempts|Comparación de intentos (%)|Attempt comparison (%)|Comparação (%)|Comparaison (%)
inProgress|en curso|in progress|em andamento|en cours
addFormula|Nueva fórmula|New formula|Nova fórmula|Nouvelle formule
addSnippet|Nuevo fragmento|New snippet|Novo trecho|Nouvel extrait
addCase|Nuevo caso|New case|Novo caso|Nouveau cas
formulaLatex|Fórmula en LaTeX (sin $)|LaTeX formula (no $)|Fórmula LaTeX (sem $)|Formule LaTeX (sans $)
whenToUse|Cuándo se usa|When to use it|Quando usar|Quand l’utiliser
facts|Hechos|Facts|Fatos|Faits
legalIssue|Problema jurídico|Legal issue|Problema jurídico|Problème juridique
rule|Norma aplicable|Applicable rule|Norma aplicável|Règle applicable
application|Aplicación|Application|Aplicação|Application
conclusion|Conclusión|Conclusion|Conclusão|Conclusion
empty.formulas|Armá tu formulario para tenerlo a mano.|Build your formula sheet.|Monte seu formulário.|Créez votre formulaire.
empty.snippets|Guardá el código que querés recordar.|Save code worth remembering.|Salve código para lembrar.|Gardez le code à retenir.
empty.cases|Cargá casos con hechos, norma y conclusión.|Add cases with facts, rule and conclusion.|Adicione casos com fatos, norma e conclusão.|Ajoutez des cas : faits, règle, conclusion.
empty.timeline|Agregá hechos con su año para ver la línea.|Add dated events to see the timeline.|Adicione fatos com o ano.|Ajoutez des faits datés.
empty.occlusion|Subí un esquema y marcá las partes que querés memorizar.|Upload a diagram and mark the parts to memorise.|Envie um esquema e marque as partes.|Importez un schéma et marquez les parties.
empty.vocab|Pegá una lista de palabras para empezar.|Paste a word list to start.|Cole uma lista de palavras.|Collez une liste de mots.
addEvent|Agregar hecho|Add event|Adicionar fato|Ajouter un fait
whenLabel|Año o fecha|Year or date|Ano ou data|Année ou date
whenHint|Por ejemplo: 1789, 44 a.C.|For example: 1789, 44 BC|Ex.: 1789, 44 a.C.|Ex. : 1789, 44 av.
causesEffects|Causas y consecuencias|Causes and effects|Causas e efeitos|Causes et effets
orderEvents|Ordenar de memoria|Order from memory|Ordenar de memória|Classer de mémoire
addImage|Agregar imagen|Add image|Adicionar imagem|Ajouter une image
editLabels|Marcar partes|Mark parts|Marcar partes|Marquer
occHelpEdit|Tocá la imagen para agregar un rótulo. Tocá un rótulo para quitarlo.|Tap the image to add a label. Tap a label to remove it.|Toque a imagem para rotular; toque o rótulo para remover.|Touchez l’image pour légender ; touchez une légende pour la retirer.
occHelpStudy|Nombrá cada número y tocalo para comprobar.|Name each number, then tap to check.|Nomeie cada número e toque para conferir.|Nommez chaque numéro puis touchez.
labelName|Rótulo|Label|Rótulo|Légende
nLabels|{n} rótulos|{n} labels|{n} rótulos|{n} légendes
demandShift|Mover la demanda|Shift demand|Mover a demanda|Déplacer la demande
supplyShift|Mover la oferta|Shift supply|Mover a oferta|Déplacer l’offre
equilibrium|Equilibrio: precio {p} ({dp}) y cantidad {q} ({dq})|Equilibrium: price {p} ({dp}), quantity {q} ({dq})|Equilíbrio: preço {p} ({dp}) e quantidade {q} ({dq})|Équilibre : prix {p} ({dp}), quantité {q} ({dq})
marketPrompt|Antes de mover una curva, decí qué creés que va a pasar.|Predict the result before moving a curve.|Preveja antes de mover.|Prévoyez avant de déplacer.
explainIt|Explicar el cambio|Explain the change|Explicar a mudança|Expliquer le changement
addWords|Agregar palabras|Add words|Adicionar palavras|Ajouter des mots
wordPairs|Una por línea: palabra = significado|One per line: word = meaning|Uma por linha: palavra = significado|Une par ligne : mot = sens
wordPairsHint|Usá «=», «;», tabulación o « - » entre las dos.|Use “=”, “;”, tab or “ - ” between them.|Use “=”, “;”, tab ou “ - ”.|Utilisez « = », « ; », tab ou « - ».
voiceLang|Idioma de la voz|Voice language|Idioma da voz|Langue de la voix
addTask|Nueva tarea|New task|Nova tarefa|Nouvelle tâche
taskText|Qué hay que hacer|What to do|O que fazer|À faire
tasks|Tareas|Tasks|Tarefas|Tâches
noTasks|Sin tareas.|No tasks.|Sem tarefas.|Aucune tâche.
dateOptional|Opcional: podés planificar sin fechas.|Optional: plan without dates.|Opcional: planeje sem datas.|Facultatif.
prevMonth|Mes anterior|Previous month|Mês anterior|Mois précédent
nextMonth|Mes siguiente|Next month|Próximo mês|Mois suivant
mark.exam|examen|exam|prova|examen
mark.task|tarea|task|tarefa|tâche
mark.goal|objetivo|goal|objetivo|objectif
mark.studied|estudiado|studied|estudado|étudié
dailyMinutes|Minutos disponibles por día|Minutes available per day|Minutos disponíveis por dia|Minutes disponibles par jour
loadToday|Carga de hoy: {a} de {b} min|Today’s load: {a} of {b} min|Carga de hoje: {a} de {b} min|Charge du jour : {a} sur {b} min
hoursNeeded|Horas que faltan|Hours still needed|Horas restantes|Heures restantes
perDay|{n} min por día|{n} min per day|{n} min por dia|{n} min par jour
flexiblePlan|El plan es flexible: sin fecha objetivo solo se muestra el total.|Flexible plan: without a target date only the total is shown.|Plano flexível: sem data, só o total.|Plan souple : sans date, seul le total.
focusBlock|Bloque de concentración|Focus block|Bloco de foco|Période de concentration
breakLabel|Descanso|Break|Pausa|Pause
pause|Pausar|Pause|Pausar|Pause
resume|Seguir|Resume|Retomar|Reprendre
reset|Reiniciar|Reset|Reiniciar|Réinitialiser
saveSession|Guardar lo estudiado|Save time studied|Salvar o tempo|Enregistrer
minutesLabel|Minutos|Minutes|Minutos|Minutes
soundOn|Sonido ambiente|Ambient sound|Som ambiente|Son d’ambiance
soundOff|Apagar sonido|Sound off|Desligar som|Couper le son
logInterruption|Anotar distracción|Log distraction|Anotar distração|Noter une distraction
interruptionLogged|Distracción anotada.|Distraction logged.|Distração anotada.|Distraction notée.
interruptionsToday|{n} hoy|{n} today|{n} hoje|{n} aujourd’hui
distractionFree|Sin distracciones|Distraction free|Sem distrações|Sans distraction
exitFocus|Salir|Exit|Sair|Quitter
blockDone|Bloque terminado|Block complete|Bloco concluído|Période terminée
takeBreak|Tomate un descanso.|Take a break.|Faça uma pausa.|Faites une pause.
breakDone|Descanso terminado|Break over|Pausa encerrada|Pause finie
backToWork|Volvamos.|Back to work.|De volta.|On reprend.
sessionHistory|Historial de sesiones|Session history|Histórico de sessões|Historique des sessions
noSessions|Todavía no hay sesiones.|No sessions yet.|Ainda não há sessões.|Aucune session.
hoursStudied|Horas estudiadas|Time studied|Tempo estudado|Temps étudié
nAttempts|{n} intentos|{n} attempts|{n} tentativas|{n} essais
pendingReview|Para repasar|To review|A revisar|À revoir
goalProgress|Avance del objetivo|Goal progress|Avanço do objetivo|Avancement
performanceTrend|Evolución del rendimiento (%)|Performance trend (%)|Evolução (%)|Évolution (%)
last8weeks|Aciertos de las últimas 8 semanas|Accuracy over the last 8 weeks|Acertos nas últimas 8 semanas|Réussite sur 8 semaines
topicStates|Estado de los temas|Topic status|Situação dos temas|État des thèmes
weakTopics|Temas que cuestan|Weak topics|Temas difíceis|Points faibles
strongTopics|Fortalezas|Strengths|Pontos fortes|Points forts
timeBySubject|Tiempo por materia|Time by course|Tempo por matéria|Temps par matière
consistency|Constancia, 16 semanas|Consistency, 16 weeks|Constância, 16 semanas|Régularité, 16 semaines
searchAll|Buscar en todo (Ctrl K)|Search everything (Ctrl K)|Buscar tudo (Ctrl K)|Tout chercher (Ctrl K)
noResults|Sin resultados.|No results.|Sem resultados.|Aucun résultat.
conceptMap|Mapa de conceptos|Concept map|Mapa de conceitos|Carte des notions
addConcept|Nuevo concepto|New concept|Novo conceito|Nouvelle notion
parentConcept|Depende de|Under|Ligado a|Rattaché à
description|Descripción|Description|Descrição|Description
templates|Plantillas de estudio|Study templates|Modelos de estudo|Modèles
noTemplates|Guardá una materia como plantilla desde su menú.|Save a course as a template from its menu.|Salve uma matéria como modelo pelo menu.|Enregistrez une matière comme modèle.
fromTemplate|Desde plantilla|From template|De um modelo|Depuis un modèle
saveTemplate|Guardar como plantilla|Save as template|Salvar como modelo|Enregistrer comme modèle
templateSaved|Plantilla guardada.|Template saved.|Modelo salvo.|Modèle enregistré.
importHelp|Pegá un temario (Unidad, tema y clase con sangría), Markdown o el JSON que te dio una IA.|Paste a syllabus (unit, topic, indented lesson), Markdown or JSON from an AI.|Cole um programa, Markdown ou o JSON de uma IA.|Collez un programme, du Markdown ou le JSON d’une IA.
orFile|O elegí un archivo (.json, .md, .txt)|Or pick a file (.json, .md, .txt)|Ou escolha um arquivo|Ou choisissez un fichier
import|Importar|Import|Importar|Importer
badFile|Ese contenido no se pudo leer.|That content could not be read.|Não foi possível ler.|Contenu illisible.
imported|Entraron {u} unidades, {t} temas, {e} ejercicios, {c} tarjetas y {n} apuntes.|Added {u} units, {t} topics, {e} exercises, {c} cards and {n} notes.|Entraram {u} unidades, {t} temas, {e} exercícios, {c} cartões e {n} anotações.|{u} unités, {t} thèmes, {e} exercices, {c} cartes et {n} notes ajoutés.
reviewApplied|Se aplicaron {n} correcciones.|{n} corrections applied.|{n} correções aplicadas.|{n} corrections appliquées.
aiTitle|Trabajar con ChatGPT o Claude (sin API)|Work with ChatGPT or Claude (no API)|Usar ChatGPT ou Claude (sem API)|Avec ChatGPT ou Claude (sans API)
copyPrompt|1. Copiar el pedido y pegarlo en la IA|1. Copy the request and paste it into the AI|1. Copiar o pedido para a IA|1. Copier la demande pour l’IA
aiStep2|Pegá su respuesta acá abajo.|Paste its answer below.|Cole a resposta abaixo.|Collez la réponse ci-dessous.
aiStep3|Para corregir respuestas, copiá tu contexto y pedile que lo corrija.|To grade answers, copy your context and ask it to grade.|Para corrigir, copie seu contexto.|Pour corriger, copiez votre contexte.
aiContext|Copiar mi contexto para una IA|Copy my context for an AI|Copiar meu contexto para IA|Copier mon contexte pour une IA
restoreConfirm|Ya hay datos en este dispositivo. ¿Combinar con el respaldo? No se borra nada.|This device already has data. Merge with the backup? Nothing is deleted.|Já há dados aqui. Combinar? Nada é apagado.|Des données existent. Fusionner ? Rien n’est supprimé.
mergeData|Combinar|Merge|Combinar|Fusionner
restored|Datos importados.|Data imported.|Dados importados.|Données importées.
exportBackup|Exportar respaldo|Export backup|Exportar cópia|Exporter
importBackup|Importar respaldo|Import backup|Importar cópia|Importer
yourData|Tus datos|Your data|Seus dados|Vos données
dataHint|Se guardan en este dispositivo. El respaldo incluye los archivos adjuntos y también acepta los de la versión anterior.|Stored on this device. Backups include attachments and older backups still work.|Ficam neste aparelho. A cópia inclui anexos.|Stockées sur cet appareil. La sauvegarde inclut les fichiers.
appearance|Apariencia y avisos|Appearance and notices|Aparência e avisos|Apparence et alertes
language|Idioma|Language|Idioma|Langue
theme|Tema|Theme|Tema|Thème
system|Seguir el sistema|Follow system|Seguir o sistema|Selon le système
light|Claro|Light|Claro|Clair
dark|Oscuro|Dark|Escuro|Sombre
perfMode|Modo rendimiento|Performance mode|Modo desempenho|Mode performance
perfHelp|Quita animaciones, sombras y desenfoques en este dispositivo.|Removes animations, shadows and blur on this device.|Remove animações, sombras e desfoques neste dispositivo.|Supprime animations, ombres et flous sur cet appareil.
actionError|No se pudo completar:|Could not complete:|Não foi possível concluir:|Impossible de terminer :
motion|Animaciones|Animations|Animações|Animations
on|Activadas|On|Ativadas|Activées
off|Desactivadas|Off|Desativadas|Désactivées
openingAnim|Animación al abrir|Opening animation|Animação de abertura|Animation d’ouverture
notifications|Avisos de repasos, exámenes y descansos|Notices for reviews, exams and breaks|Avisos de revisão, provas e pausas|Alertes de révision, examens et pauses
account|Cuenta Koluva|Koluva account|Conta Koluva|Compte Koluva
accountWhy|Es opcional: sirve para tener tus materias en varios dispositivos. Es la misma cuenta que Koluva Book.|Optional: keeps your courses on several devices. Same account as Koluva Book.|Opcional: sincroniza entre aparelhos. Mesma conta do Book.|Facultatif : synchronise vos appareils. Même compte que Book.
google|Continuar con Google|Continue with Google|Continuar com o Google|Continuer avec Google
googleError|No se pudo iniciar sesión con Google.|Could not sign in with Google.|Falha no login com Google.|Connexion Google impossible.
email|Correo|Email|E-mail|E-mail
password|Contraseña|Password|Senha|Mot de passe
password2|Repetir contraseña|Repeat password|Repetir senha|Confirmer le mot de passe
show|Ver|Show|Ver|Voir
signIn|Iniciar sesión|Sign in|Entrar|Se connecter
signUp|Crear cuenta|Create account|Criar conta|Créer un compte
signOut|Cerrar sesión|Sign out|Sair|Se déconnecter
noAccount|No tengo cuenta|I don’t have an account|Não tenho conta|Je n’ai pas de compte
haveAccount|Ya tengo cuenta|I have an account|Já tenho conta|J’ai un compte
forgot|Olvidé mi contraseña|Forgot password|Esqueci a senha|Mot de passe oublié
recoverSent|Si el correo existe, te llega un mensaje.|If the email exists, a message is on its way.|Se o e-mail existir, enviaremos uma mensagem.|Si l’adresse existe, un message arrive.
checkMail|Revisá tu correo para confirmar la cuenta.|Check your email to confirm the account.|Confirme pelo e-mail.|Confirmez par e-mail.
resend|Reenviar correo|Resend email|Reenviar e-mail|Renvoyer
authError|No se pudo completar. Revisá los datos.|Could not complete. Check your details.|Não foi possível. Confira os dados.|Échec. Vérifiez vos informations.
noConnection|Sin conexión a internet.|No internet connection.|Sem internet.|Pas de connexion.
passwordShort|La contraseña necesita 8 caracteres o más.|Use at least 8 characters.|Use ao menos 8 caracteres.|Au moins 8 caractères.
passwordMismatch|Las contraseñas no coinciden.|Passwords do not match.|As senhas não coincidem.|Les mots de passe diffèrent.
mustAccept|Tenés que aceptar los términos.|You need to accept the terms.|É preciso aceitar os termos.|Acceptez les conditions.
consentText|Acepto los documentos de Koluva:|I accept Koluva’s:|Aceito os documentos Koluva:|J’accepte les documents Koluva :
consentTitle|Antes de sincronizar|Before syncing|Antes de sincronizar|Avant de synchroniser
terms|Términos|Terms|Termos|Conditions
privacy|Privacidad|Privacy|Privacidade|Confidentialité
continueLabel|Continuar|Continue|Continuar|Continuer
signedInOk|Sesión iniciada.|Signed in.|Sessão iniciada.|Connecté.
otherAccount|Este dispositivo tiene datos de otra cuenta. ¿Combinarlos con esta? Si cancelás, se usan solo los de esta cuenta.|This device holds another account’s data. Merge it? Cancel to use only this account’s data.|Há dados de outra conta. Combinar? Cancelar usa só os desta conta.|Données d’un autre compte. Fusionner ? Annuler garde celles de ce compte.
syncNow|Sincronizar ahora|Sync now|Sincronizar|Synchroniser
filesLocal|Los archivos adjuntos no se sincronizan: pasalos con el respaldo.|Attachments are not synced: move them with a backup.|Anexos não sincronizam: use a cópia.|Les fichiers ne sont pas synchronisés : utilisez la sauvegarde.
downloadMyData|Descargar mis datos de la cuenta|Download my account data|Baixar meus dados|Télécharger mes données
manageAccount|Administrar o borrar mi cuenta|Manage or delete account|Gerenciar ou excluir conta|Gérer ou supprimer
sync.idle|Cuenta conectada.|Account connected.|Conta conectada.|Compte connecté.
sync.syncing|Sincronizando…|Syncing…|Sincronizando…|Synchronisation…
sync.ok|Todo sincronizado.|All synced.|Tudo sincronizado.|Tout est synchronisé.
sync.offline|Sin conexión: se sincroniza al volver.|Offline: will sync when back.|Sem internet: sincroniza depois.|Hors ligne : à la reconnexion.
sync.error|No se pudo sincronizar. Tus datos siguen en este dispositivo.|Sync failed. Your data is still on this device.|Falha. Os dados seguem aqui.|Échec. Vos données restent ici.
sync.unavailable|La sincronización no está disponible ahora.|Sync is not available right now.|Sincronização indisponível.|Synchronisation indisponible.
sync.tooBig|Hay demasiado contenido para sincronizar. Usá el respaldo.|Too much content to sync. Use a backup.|Conteúdo grande demais. Use a cópia.|Trop de contenu. Utilisez la sauvegarde.
sync.signedOut|La sesión venció. Volvé a entrar.|Session expired. Sign in again.|Sessão expirada.|Session expirée.
updates|Actualizaciones|Updates|Atualizações|Mises à jour
checkUpdates|Buscar actualizaciones|Check for updates|Buscar atualizações|Rechercher
upToDate|Tenés la última versión.|You are up to date.|Você está na última versão.|Version à jour.
updateAvailable|Hay una versión nueva: {v}|New version available: {v}|Nova versão: {v}|Nouvelle version : {v}
downloading|Descargando|Downloading|Baixando|Téléchargement
installRestart|Instalar y reiniciar|Install and restart|Instalar e reiniciar|Installer et redémarrer
updateFailed|No se pudo consultar las actualizaciones.|Could not check for updates.|Falha ao buscar atualizações.|Vérification impossible.
getApp|Instalar la app|Get the app|Instalar o app|Installer l’appli
getAppText|Instalada funciona sin internet.|Installed, it works offline.|Instalado, funciona offline.|Installée, elle marche hors ligne.
installPwa|Instalar en este dispositivo|Install on this device|Instalar neste aparelho|Installer ici
downloadWindows|App para Windows|Windows app|App para Windows|Appli Windows
iosHint|En iPhone: Safari, Compartir, Agregar a pantalla de inicio.|On iPhone: Safari, Share, Add to Home Screen.|No iPhone: Safari, Compartilhar, Adicionar à Tela de Início.|Sur iPhone : Safari, Partager, Sur l’écran d’accueil.
`;
  const out = {};
  for (const line of raw.trim().split('\n')) {
    const key = line.slice(0, line.indexOf('|')), rest = line.slice(key.length + 1);
    const parts = rest.split('|');
    // answerHint lleva una barra dentro del texto en español
    out[key] = parts.length > 4 ? [parts.slice(0, parts.length - 3).join('|'), ...parts.slice(-3)] : parts;
  }
  return out;
});
