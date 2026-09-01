'use client';

import { useEffect, useMemo, useState } from 'react';

type Kind = 'Six Bricks' | 'ScratchJr';
type Status = 'prepare' | 'week' | 'done';
type Seed = { day: string; title: string; objective: string; challenge: string };
type Activity = Seed & { id: string; kind: Kind; duration: 15 | 45; ef: string; materials: string; steps: string[]; observe: string };
type Week = { number: number; title: string; ef: string; intention: string; six: Seed[]; scratch: Seed };

const weeks: Week[] = [
  {
    number: 1, title: 'Regarder, écouter, s’arrêter', ef: 'Attention & inhibition',
    intention: 'Installer les routines et apprendre à différer l’action jusqu’au signal.',
    six: [
      { day:'Lundi', title:'Découvrir les six briques', objective:'Nommer les couleurs, orienter son regard et manipuler sur consigne.', challenge:'Toucher une couleur seulement après le signal « maintenant ».' },
      { day:'Mardi', title:'Écoute et construis', objective:'Maintenir une consigne simple avant d’agir.', challenge:'Ajouter une deuxième consigne sans la répéter.' },
      { day:'Mercredi', title:'Stop / Go', objective:'Inhiber un geste en cours et reprendre au bon signal.', challenge:'Inverser les mots : « stop » signifie construire.' },
      { day:'Jeudi', title:'Copie sous contrainte', objective:'Balayer visuellement un modèle avant de commencer.', challenge:'Observer 5 secondes, puis cacher le modèle.' },
      { day:'Vendredi', title:'Le défi du détail', objective:'Repérer une différence et expliquer où elle se trouve.', challenge:'Créer soi-même une erreur pour un camarade.' },
    ],
    scratch:{ day:'Séance hebdo', title:'Premiers pas dans ScratchJr', objective:'Découvrir l’interface et exécuter une séquence de trois blocs.', challenge:'Prédire le résultat avant d’appuyer sur le drapeau.' },
  },
  {
    number: 2, title: 'Agir au bon signal', ef: 'Inhibition & contrôle attentionnel',
    intention: 'Résister à une réponse automatique et adapter l’action au déclencheur.',
    six: [
      { day:'Lundi', title:'Le dé des décisions', objective:'Attendre le résultat du dé avant de choisir l’action.', challenge:'Associer deux faces à une règle opposée.' },
      { day:'Mardi', title:'Suis le chef… parfois', objective:'Imiter uniquement lorsque la phrase-clé est prononcée.', challenge:'Changer de chef sans interrompre le rythme.' },
      { day:'Mercredi', title:'Couleur interdite', objective:'Écarter une couleur tentante pendant la construction.', challenge:'Changer la couleur interdite à mi-parcours.' },
      { day:'Jeudi', title:'Construis au clap', objective:'Synchroniser le geste avec un signal auditif.', challenge:'Un clap = prendre, deux claps = poser.' },
      { day:'Vendredi', title:'Le faux départ', objective:'Détecter et corriger un départ trop rapide.', challenge:'Un élève devient gardien du signal.' },
    ],
    scratch:{ day:'Séance hebdo', title:'Déclencheurs et arrêts', objective:'Programmer un départ au drapeau, au toucher et un arrêt volontaire.', challenge:'Faire démarrer deux personnages avec deux signaux différents.' },
  },
  {
    number: 3, title: 'Garder l’information en tête', ef: 'Mémoire de travail & attention',
    intention: 'Conserver puis utiliser une information visuelle ou verbale courte.',
    six: [
      { day:'Lundi', title:'Qu’est-ce qui manque ?', objective:'Mémoriser six éléments puis identifier celui qui disparaît.', challenge:'Retirer deux briques.' },
      { day:'Mardi', title:'Regarde 30 secondes', objective:'Observer une structure et la reconstruire de mémoire.', challenge:'Réduire le temps d’observation à 15 secondes.' },
      { day:'Mercredi', title:'Consigne en deux temps', objective:'Retenir deux actions et les réaliser dans l’ordre.', challenge:'Ajouter un troisième geste.' },
      { day:'Jeudi', title:'La place exacte', objective:'Mémoriser position, couleur et orientation.', challenge:'Faire pivoter le support avant la reconstruction.' },
      { day:'Vendredi', title:'Message relais', objective:'Transmettre une consigne sans perdre ses éléments essentiels.', challenge:'Interdire de montrer avec les mains.' },
    ],
    scratch:{ day:'Séance hebdo', title:'Reproduire puis modifier un script', objective:'Mémoriser une courte suite de blocs puis changer un seul paramètre.', challenge:'Expliquer l’effet du changement avant le test.' },
  },
  {
    number: 4, title: 'Mettre les actions dans l’ordre', ef: 'Planification & séquençage',
    intention: 'Décomposer un but en étapes ordonnées et vérifier la séquence.',
    six: [
      { day:'Lundi', title:'Transporter les instructions', objective:'Exécuter une suite de déplacements dans l’ordre.', challenge:'Réaliser la suite sans rappel.' },
      { day:'Mardi', title:'Histoire en briques', objective:'Représenter début, milieu et fin avec trois constructions.', challenge:'Insérer un événement surprise.' },
      { day:'Mercredi', title:'Avant ou après ?', objective:'Justifier la place d’une étape dans une séquence.', challenge:'Réparer une suite volontairement mélangée.' },
      { day:'Jeudi', title:'Le constructeur méthodique', objective:'Annoncer un plan avant de toucher les briques.', challenge:'Limiter le plan à quatre phrases.' },
      { day:'Vendredi', title:'Parcours fléché', objective:'Coder un trajet avec une suite de directions.', challenge:'Trouver un trajet plus court.' },
    ],
    scratch:{ day:'Séance hebdo', title:'Une histoire en trois scènes', objective:'Organiser une histoire avec pages, personnages et ordre des actions.', challenge:'Ajouter une transition qui rend le récit compréhensible sans parole.' },
  },
  {
    number: 5, title: 'Transformer une règle', ef: 'Mémoire de travail & mise à jour',
    intention: 'Manipuler mentalement l’information plutôt que la répéter à l’identique.',
    six: [
      { day:'Lundi', title:'Jeu de mémoire', objective:'Retrouver une construction après un délai court.', challenge:'Introduire un distracteur pendant le délai.' },
      { day:'Mardi', title:'Construire de mémoire', objective:'Conserver plusieurs relations spatiales.', challenge:'Décrire le modèle avant de reconstruire.' },
      { day:'Mercredi', title:'Ordre inverse', objective:'Réaliser une suite de couleurs à rebours.', challenge:'Passer de trois à cinq couleurs.' },
      { day:'Jeudi', title:'La règle qui change', objective:'Mettre à jour une association couleur-action.', challenge:'Changer deux associations simultanément.' },
      { day:'Vendredi', title:'Aller-retour', objective:'Construire puis défaire en suivant l’ordre inverse.', challenge:'Verbaliser chaque étape inverse.' },
    ],
    scratch:{ day:'Séance hebdo', title:'Programmer un aller-retour', objective:'Créer une trajectoire puis construire son inverse.', challenge:'Revenir au point exact avec une autre vitesse.' },
  },
  {
    number: 6, title: 'Voir et produire des régularités', ef: 'Mémoire de travail & automatisation',
    intention: 'Identifier une unité répétée, la prolonger et la traduire en code.',
    six: [
      { day:'Lundi', title:'Copie le motif', objective:'Identifier l’unité d’un motif visuel.', challenge:'Nommer l’unité avant de la prolonger.' },
      { day:'Mardi', title:'Cartes à motifs', objective:'Comparer et classer des régularités.', challenge:'Trouver la carte intruse.' },
      { day:'Mercredi', title:'Motifs sonores', objective:'Maintenir et reproduire une séquence auditive.', challenge:'Traduire les sons en couleurs.' },
      { day:'Jeudi', title:'Continue la suite', objective:'Inférer la règle et anticiper les termes suivants.', challenge:'Inventer une suite à deux règles.' },
      { day:'Vendredi', title:'Motif interrompu', objective:'Repérer où une répétition est rompue.', challenge:'Réparer avec le moins de déplacements possible.' },
    ],
    scratch:{ day:'Séance hebdo', title:'Répéter avec une boucle', objective:'Remplacer une longue suite d’actions par une répétition efficace.', challenge:'Ajouter un son à chaque tour de boucle.' },
  },
  {
    number: 7, title: 'Chercher l’erreur utile', ef: 'Contrôle, erreur & métacognition',
    intention: 'Comparer intention et résultat, localiser l’erreur et tester une correction.',
    six: [
      { day:'Lundi', title:'Repère l’erreur', objective:'Comparer modèle et production avec méthode.', challenge:'Nommer une stratégie de vérification.' },
      { day:'Mardi', title:'Master Mind en briques', objective:'Utiliser des indices pour réviser une hypothèse.', challenge:'Réussir avec un indice de moins.' },
      { day:'Mercredi', title:'Erreur ou choix ?', objective:'Distinguer une erreur d’une solution différente.', challenge:'Défendre une solution inhabituelle.' },
      { day:'Jeudi', title:'Répare une seule chose', objective:'Isoler la modification minimale nécessaire.', challenge:'Justifier pourquoi le reste ne change pas.' },
      { day:'Vendredi', title:'Mon plan de vérification', objective:'Construire une routine regarder-comparer-corriger.', challenge:'Utiliser la routine sans rappel adulte.' },
    ],
    scratch:{ day:'Séance hebdo', title:'La chasse aux bugs', objective:'Tester un projet, localiser un bloc problématique et le corriger.', challenge:'Créer un bug pour qu’un binôme le diagnostique.' },
  },
  {
    number: 8, title: 'Changer de point de vue', ef: 'Flexibilité cognitive',
    intention: 'Abandonner une règle devenue inefficace et produire plusieurs solutions.',
    six: [
      { day:'Lundi', title:'Échange de séquence', objective:'Passer d’un ordre de couleurs à un autre.', challenge:'Changer au signal sans recommencer.' },
      { day:'Mardi', title:'Motif collectif', objective:'Adapter sa contribution à celles du groupe.', challenge:'Modifier la règle après chaque tour.' },
      { day:'Mercredi', title:'Une autre façon', objective:'Trouver deux constructions répondant au même but.', challenge:'N’utiliser aucune forme de la première solution.' },
      { day:'Jeudi', title:'Vue de l’autre côté', objective:'Anticiper ce qu’un partenaire voit depuis sa place.', challenge:'Construire le miroir de sa vue.' },
      { day:'Vendredi', title:'Catégories mouvantes', objective:'Reclasser les mêmes briques selon une nouvelle règle.', challenge:'Inventer une troisième règle de classement.' },
    ],
    scratch:{ day:'Séance hebdo', title:'Deux chemins, un même résultat', objective:'Programmer deux solutions différentes pour atteindre le même but.', challenge:'Comparer les avantages de chaque script.' },
  },
  {
    number: 9, title: 'Prévoir avant de construire', ef: 'Planification & résolution de problème',
    intention: 'Définir un but, anticiper les contraintes et contrôler l’avancement.',
    six: [
      { day:'Lundi', title:'Aider les randonneurs', objective:'Construire un passage répondant à des contraintes.', challenge:'Utiliser seulement quatre briques.' },
      { day:'Mardi', title:'Sauver l’œuf', objective:'Imaginer une protection et expliquer le plan.', challenge:'Modifier le plan après une nouvelle contrainte.' },
      { day:'Mercredi', title:'But, étapes, contrôle', objective:'Nommer trois étapes avant de commencer.', challenge:'Cocher mentalement chaque étape réalisée.' },
      { day:'Jeudi', title:'Le budget de briques', objective:'Planifier avec des ressources limitées.', challenge:'Retirer une brique du budget.' },
      { day:'Vendredi', title:'Test et amélioration', objective:'Utiliser le résultat d’un test pour améliorer.', challenge:'Changer un seul paramètre à la fois.' },
    ],
    scratch:{ day:'Séance hebdo', title:'Du storyboard au programme', objective:'Planifier sur papier puis coder une solution à un problème.', challenge:'Vérifier chaque étape avec la grille but-plan-test.' },
  },
  {
    number: 10, title: 'Penser à deux', ef: 'Collaboration & autorégulation',
    intention: 'Partager l’attention, préciser le langage et coordonner les rôles.',
    six: [
      { day:'Lundi', title:'Dos à dos', objective:'Donner une description précise sans support visuel.', challenge:'Limiter la description à six phrases.' },
      { day:'Mardi', title:'Le récit transmis', objective:'Écouter, reformuler et compléter une idée.', challenge:'Changer de narrateur à chaque brique.' },
      { day:'Mercredi', title:'Architecte et constructeur', objective:'Respecter des rôles complémentaires.', challenge:'Échanger les rôles à mi-parcours.' },
      { day:'Jeudi', title:'Question utile', objective:'Demander l’information manquante plutôt que deviner.', challenge:'Formuler une question fermée puis une ouverte.' },
      { day:'Vendredi', title:'Accord en trois étapes', objective:'Proposer, écouter et décider ensemble.', challenge:'Justifier la décision commune.' },
    ],
    scratch:{ day:'Séance hebdo', title:'Programmer en binôme', objective:'Alterner pilote et navigateur pour construire un projet partagé.', challenge:'Utiliser un message pour coordonner deux personnages.' },
  },
  {
    number: 11, title: 'Comprendre les émotions', ef: 'Régulation émotionnelle & perspective',
    intention: 'Identifier un état émotionnel, envisager plusieurs perspectives et choisir une réponse.',
    six: [
      { day:'Lundi', title:'Exprimer un sentiment', objective:'Représenter une émotion et la nommer.', challenge:'Montrer une émotion d’intensité différente.' },
      { day:'Mardi', title:'La météo intérieure', objective:'Associer sensations, émotion et besoin.', challenge:'Proposer une stratégie de retour au calme.' },
      { day:'Mercredi', title:'Un bon ami', objective:'Imaginer une réponse aidante à une situation sociale.', challenge:'Trouver deux réponses possibles.' },
      { day:'Jeudi', title:'Deux points de vue', objective:'Décrire ce que deux personnages peuvent penser.', challenge:'Changer l’histoire pour réconcilier les points de vue.' },
      { day:'Vendredi', title:'Pause et choix', objective:'S’entraîner à s’arrêter avant de répondre.', challenge:'Utiliser la phrase « je peux choisir de… ».' },
    ],
    scratch:{ day:'Séance hebdo', title:'Raconter une émotion', objective:'Créer une scène avec dialogue, émotion et stratégie de régulation.', challenge:'Faire comprendre l’émotion sans la nommer.' },
  },
  {
    number: 12, title: 'Mobiliser toutes les stratégies', ef: 'Intégration & autonomie',
    intention: 'Planifier, réaliser, tester et expliquer un projet en mobilisant les fonctions exécutives.',
    six: [
      { day:'Lundi', title:'Choisir le défi final', objective:'Sélectionner un défi adapté et préciser le but.', challenge:'Formuler un critère de réussite observable.' },
      { day:'Mardi', title:'Dessiner le plan', objective:'Représenter étapes, contraintes et matériel.', challenge:'Prévoir une solution de secours.' },
      { day:'Mercredi', title:'Construire et observer', objective:'Suivre son plan tout en surveillant le résultat.', challenge:'Noter le moment où le plan doit changer.' },
      { day:'Jeudi', title:'Tester avec un camarade', objective:'Recevoir un retour et choisir une amélioration.', challenge:'Poser une question précise au testeur.' },
      { day:'Vendredi', title:'Expliquer ma stratégie', objective:'Nommer la fonction exécutive qui a le plus aidé.', challenge:'Donner un exemple de transfert en classe.' },
    ],
    scratch:{ day:'Séance hebdo', title:'Projet final et galerie', objective:'Finaliser, tester et présenter un projet ScratchJr autonome.', challenge:'Expliquer une erreur corrigée et une stratégie réutilisable.' },
  },
];

function activitiesFor(week: Week): Activity[] {
  const commonSix = (seed: Seed, index: number): Activity => ({
    ...seed, id:`s${week.number}-b${index + 1}`, kind:'Six Bricks', duration:15, ef:week.ef,
    materials:'Un jeu de six briques par élève ou binôme.',
    steps:['2 min · Annoncer la règle et faire reformuler.', '8 min · Réaliser deux ou trois essais progressifs.', `3 min · Défi : ${seed.challenge}`, '2 min · Nommer la stratégie utilisée.'],
    observe:'L’élève attend le signal, garde la consigne active, contrôle son résultat et peut expliquer sa stratégie.',
  });
  const s = week.scratch;
  return [
    ...week.six.map(commonSix),
    { ...s, id:`s${week.number}-sj`, kind:'ScratchJr', duration:45, ef:week.ef, materials:'Une tablette pour deux élèves, ScratchJr, fiche storyboard et crayons.',
      steps:['5 min · Rappeler le défi et prévoir le résultat.', '30 min · Programmer, tester et ajuster en binôme.', `5 min · Test croisé : ${s.challenge}`, '5 min · Sauvegarder et verbaliser une stratégie.'],
      observe:'Le binôme planifie avant d’agir, alterne les rôles, teste par petites étapes et justifie une modification.',
    },
  ];
}

const allActivities = weeks.flatMap(activitiesFor);
const STORAGE_KEY = 'cap-executif-progress-v1';

export default function Home() {
  const [weekNumber, setWeekNumber] = useState(1);
  const [statuses, setStatuses] = useState<Record<string, Status>>({});
  const [filter, setFilter] = useState<'Tous' | Kind>('Tous');
  const [selected, setSelected] = useState<Activity | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try { setStatuses(JSON.parse(saved)); } catch { /* démarrage propre si stockage invalide */ }
      }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => { if (hydrated) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(statuses)); }, [statuses, hydrated]);

  const week = weeks[weekNumber - 1];
  const weekActivities = useMemo(() => activitiesFor(week), [week]);
  const visible = weekActivities.filter(a => filter === 'Tous' || a.kind === filter);
  const statusOf = (id: string): Status => statuses[id] ?? 'prepare';
  const doneTotal = allActivities.filter(a => statusOf(a.id) === 'done').length;
  const doneWeek = weekActivities.filter(a => statusOf(a.id) === 'done').length;
  const progress = Math.round((doneTotal / allActivities.length) * 100);

  function move(id: string, status: Status) { setStatuses(prev => ({ ...prev, [id]:status })); }
  function resetWeek() {
    if (!window.confirm(`Réinitialiser les activités de la semaine ${weekNumber} ?`)) return;
    const ids = new Set(weekActivities.map(a => a.id));
    setStatuses(prev => Object.fromEntries(Object.entries(prev).filter(([id]) => !ids.has(id))));
  }
  function resetAll() {
    if (window.confirm('Réinitialiser la progression des 12 semaines ?')) setStatuses({});
  }

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand"><span className="brick-logo" aria-hidden="true">6</span><span>Cap Exécutif</span></div>
        <div className="dosage"><strong>15 min / jour</strong> Six Bricks <i /> <strong>45 min / semaine</strong> ScratchJr</div>
      </header>

      <section className="hero">
        <div>
          <p className="eyebrow">Programme enseignant · Classe préparatoire</p>
          <h1>Planifier la semaine,<br />faire grandir l’autonomie.</h1>
          <p className="lede">Un parcours de 12 semaines pour exercer l’attention, la mémoire de travail, l’inhibition et la flexibilité — sans préparer les activités à la dernière minute.</p>
        </div>
        <div className="overall-progress" aria-label={`${progress}% du programme terminé`}>
          <div><span>Progression globale</span><strong>{doneTotal}<small>/72</small></strong></div>
          <div className="progress-track"><span style={{width:`${progress}%`}} /></div>
          <p>{progress}% du parcours réalisé</p>
        </div>
      </section>

      <section className="planner-head">
        <div>
          <span className="section-label">Semaine {String(weekNumber).padStart(2,'0')}</span>
          <h2>{week.title}</h2>
          <p><strong>{week.ef}</strong> · {week.intention}</p>
        </div>
        <div className="week-score"><strong>{doneWeek}/6</strong><span>activités terminées</span></div>
      </section>

      <nav className="week-nav" aria-label="Choisir une semaine">
        {weeks.map(w => {
          const completed = activitiesFor(w).filter(a => statusOf(a.id) === 'done').length;
          return <button className={w.number === weekNumber ? 'active' : ''} onClick={() => setWeekNumber(w.number)} key={w.number} aria-current={w.number === weekNumber ? 'page' : undefined}><span>S{w.number}</span><small>{completed}/6</small></button>;
        })}
      </nav>

      <div className="toolbar">
        <div className="filters" aria-label="Filtrer les activités">
          {(['Tous','Six Bricks','ScratchJr'] as const).map(item => <button className={filter === item ? 'selected' : ''} onClick={() => setFilter(item)} key={item}>{item}</button>)}
        </div>
        <button className="reset" onClick={resetWeek}>Réinitialiser la semaine</button>
      </div>

      <section className="board" aria-label="Tableau Kanban des activités">
        <KanbanColumn title="À préparer" status="prepare" cards={visible.filter(a => statusOf(a.id) === 'prepare')} onMove={move} onOpen={setSelected} />
        <KanbanColumn title="Cette semaine" status="week" cards={visible.filter(a => statusOf(a.id) === 'week')} onMove={move} onOpen={setSelected} accent />
        <KanbanColumn title="Terminé" status="done" cards={visible.filter(a => statusOf(a.id) === 'done')} onMove={move} onOpen={setSelected} />
      </section>

      <footer className="site-footer">
        <span>La progression est enregistrée sur cet appareil.</span>
        <div className="footer-actions">
          <a href="./Guide_Cap_Executif.docx" download>Télécharger le guide enseignant</a>
          <button onClick={resetAll}>Réinitialiser tout le programme</button>
        </div>
      </footer>

      {selected && <ActivityDialog activity={selected} status={statusOf(selected.id)} onMove={move} onClose={() => setSelected(null)} />}
    </main>
  );
}

function KanbanColumn({ title, status, cards, onMove, onOpen, accent = false }: { title:string; status:Status; cards:Activity[]; onMove:(id:string,status:Status)=>void; onOpen:(a:Activity)=>void; accent?:boolean }) {
  function onDrop(event: React.DragEvent) { event.preventDefault(); const id = event.dataTransfer.getData('text/plain'); if (id) onMove(id,status); }
  return (
    <section className={`column ${accent ? 'column-accent' : ''}`} onDragOver={e => e.preventDefault()} onDrop={onDrop}>
      <header><h3>{title}</h3><span>{cards.length}</span></header>
      <div className="card-stack">
        {cards.map(card => <TaskCard key={card.id} card={card} status={status} onMove={onMove} onOpen={onOpen} />)}
        {!cards.length && <div className="empty">Déposez une activité ici<br />ou utilisez les flèches.</div>}
      </div>
    </section>
  );
}

function TaskCard({ card, status, onMove, onOpen }: { card:Activity; status:Status; onMove:(id:string,status:Status)=>void; onOpen:(a:Activity)=>void }) {
  const left: Status | null = status === 'done' ? 'week' : status === 'week' ? 'prepare' : null;
  const right: Status | null = status === 'prepare' ? 'week' : status === 'week' ? 'done' : null;
  return (
    <article className={`task ${status === 'done' ? 'task-done' : ''}`} draggable onDragStart={e => e.dataTransfer.setData('text/plain',card.id)}>
      <button className="card-main" onClick={() => onOpen(card)}>
        <div className="task-meta"><span className={card.kind === 'ScratchJr' ? 'tag tag-code' : 'tag'}>{card.kind}</span><span>{card.duration} min</span></div>
        <h4>{card.title}</h4><p>{card.objective}</p>
      </button>
      <footer>
        <span>{card.day}</span>
        <div className="move-actions">
          {left && <button onClick={() => onMove(card.id,left)} aria-label={`Déplacer ${card.title} vers la gauche`}>←</button>}
          {right && <button className="next" onClick={() => onMove(card.id,right)} aria-label={`Déplacer ${card.title} vers la droite`}>{right === 'done' ? '✓' : '→'}</button>}
        </div>
      </footer>
    </article>
  );
}

function ActivityDialog({ activity, status, onMove, onClose }: { activity:Activity; status:Status; onMove:(id:string,status:Status)=>void; onClose:()=>void }) {
  useEffect(() => { const close = (e:KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown',close); return () => window.removeEventListener('keydown',close); }, [onClose]);
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="activity-title">
        <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        <div className="modal-kicker"><span className={activity.kind === 'ScratchJr' ? 'tag tag-code' : 'tag'}>{activity.kind}</span><span>{activity.day} · {activity.duration} min</span></div>
        <h2 id="activity-title">{activity.title}</h2>
        <p className="modal-objective">{activity.objective}</p>
        <div className="detail-grid"><div><span>Fonctions exécutives</span><strong>{activity.ef}</strong></div><div><span>Matériel</span><strong>{activity.materials}</strong></div></div>
        <h3>Déroulé prêt à l’emploi</h3>
        <ol className="steps">{activity.steps.map(step => <li key={step}>{step}</li>)}</ol>
        <div className="observe"><span>À observer</span><p>{activity.observe}</p></div>
        <div className="modal-actions">
          <button className={status === 'prepare' ? 'active' : ''} onClick={() => onMove(activity.id,'prepare')}>À préparer</button>
          <button className={status === 'week' ? 'active' : ''} onClick={() => onMove(activity.id,'week')}>Cette semaine</button>
          <button className={status === 'done' ? 'active done' : ''} onClick={() => onMove(activity.id,'done')}>✓ Terminé</button>
        </div>
      </section>
    </div>
  );
}
