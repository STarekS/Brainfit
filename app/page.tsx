'use client';

import { useEffect, useMemo, useState } from 'react';
import { LESSON_BLUEPRINTS, type BrickColor, type InteractionMode } from './activity-blueprints';
import { COLOR_COPY, DAY_COPY, LANGUAGES, MODE_COPY, MODE_LABEL_COPY, translatedTitle, UI, WEEK_COPY, type Locale } from './i18n';

type Kind = 'Six Bricks' | 'ScratchJr';
type Status = 'prepare' | 'week' | 'done';
type Seed = { day: string; title: string; objective: string; challenge: string };
type InteractiveSpec = {
  id: string;
  mode: InteractionMode;
  mission: string;
  teacherCue: string;
  success: string;
  reference: string;
  setup: string;
  rounds: [string, string, string];
  prompt: string;
  target: BrickColor[];
  alternateTarget: BrickColor[];
};
type ActivityBase = Seed & { id: string; sourceTitle:string; duration: 15 | 45; ef: string; materials: string; steps: string[]; observe: string };
type SixBricksActivity = ActivityBase & { kind: 'Six Bricks'; duration: 15; interactive: InteractiveSpec };
type ScratchActivity = ActivityBase & { kind: 'ScratchJr'; duration: 45 };
type Activity = SixBricksActivity | ScratchActivity;
type Week = { number: number; title: string; ef: string; intention: string; six: Seed[]; scratch: Seed };
type BrickOrientation = 'horizontal' | 'vertical';
type PlacedBrick = { color: BrickColor; orientation: BrickOrientation };
type BrickStack = PlacedBrick[];
type ModelLayout = 'row' | 'column' | 'stair' | 'tower' | 'corner' | 'arch' | 'mirror' | 'path' | 'zigzag' | 'cluster' | 'scatter' | 'groups';
type ModelBrick = { color: BrickColor; x: number; y: number; rotation: 0 | 90 };

const BRICK_COLORS: BrickColor[] = ['Rouge','Bleu','Jaune','Vert','Orange','Violet'];
const WEEK_MODES: InteractionMode[] = ['focus','signal','memory','sequence','update','pattern','debug','flex','plan','collab','emotion','project'];

function localizeWeek(week:Week,locale:Locale):Week {
  if (locale === 'fr') return week;
  const meta = WEEK_COPY[locale][week.number - 1];
  const mode = WEEK_MODES[week.number - 1];
  const protocol = MODE_COPY[locale][mode];
  return {
    ...week, ...meta,
    six:week.six.map(seed => ({ ...seed, day:DAY_COPY[locale][seed.day] ?? seed.day, title:translatedTitle(seed.title,locale), objective:protocol.sixObjective, challenge:protocol.challenge })),
    scratch:{ ...week.scratch, day:DAY_COPY[locale][week.scratch.day] ?? week.scratch.day, title:translatedTitle(week.scratch.title,locale), objective:protocol.scratchObjective, challenge:protocol.scratchChallenge },
  };
}

function interactiveFor(week: Week, seed: Seed, index: number, locale:Locale): InteractiveSpec {
  const mode = WEEK_MODES[week.number - 1];
  const blueprint = LESSON_BLUEPRINTS[seed.title];
  if (!blueprint) throw new Error(`Protocole Six Bricks manquant : ${seed.title}`);
  const localizedWeek = localizeWeek(week,locale);
  const localizedSeed = localizedWeek.six[index];
  const protocol = locale === 'fr' ? null : MODE_COPY[locale][mode];
  return {
    id: `board-${week.number}-${index + 1}`,
    mode,
    mission: `${localizedSeed.title} — ${localizedSeed.objective}`,
    teacherCue: protocol?.prompt ?? blueprint.prompt,
    success: locale === 'fr' ? `${blueprint.criterion} Défi final : ${seed.challenge}` : `${protocol?.criterion} ${UI[locale].challenge}: ${localizedSeed.challenge}`,
    reference: blueprint.reference,
    setup: protocol?.setup ?? blueprint.setup,
    rounds: protocol?.rounds ?? blueprint.rounds,
    prompt: protocol?.prompt ?? blueprint.prompt,
    target: blueprint.target,
    alternateTarget: blueprint.alternateTarget,
  };
}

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

function activitiesFor(sourceWeek: Week,locale:Locale = 'fr'): Activity[] {
  const week = localizeWeek(sourceWeek,locale);
  const copy = UI[locale];
  const commonSix = (seed: Seed, index: number): Activity => ({
    ...seed, sourceTitle:sourceWeek.six[index].title, id:`s${week.number}-b${index + 1}`, kind:'Six Bricks', duration:15, ef:week.ef,
    materials:copy.sixMaterials,
    steps:[copy.sixStep1, copy.sixStep2, `3 min · ${copy.challenge}: ${seed.challenge}`, copy.sixStep4],
    observe:copy.sixObserve,
    interactive:interactiveFor(sourceWeek, sourceWeek.six[index], index, locale),
  });
  const s = week.scratch;
  return [
    ...week.six.map(commonSix),
    { ...s, sourceTitle:sourceWeek.scratch.title, id:`s${week.number}-sj`, kind:'ScratchJr', duration:45, ef:week.ef, materials:copy.scratchMaterials,
      steps:[copy.scratchStep1, copy.scratchStep2, `${copy.scratchStep3}: ${s.challenge}`, copy.scratchStep4],
      observe:copy.scratchObserve,
    },
  ];
}

const allActivities = weeks.flatMap(week => activitiesFor(week,'fr'));
const STORAGE_KEY = 'cap-executif-progress-v1';
const LOCALE_KEY = 'cap-executif-locale-v1';

export default function Home() {
  const [weekNumber, setWeekNumber] = useState(1);
  const [statuses, setStatuses] = useState<Record<string, Status>>({});
  const [filter, setFilter] = useState<'all' | Kind>('all');
  const [selected, setSelected] = useState<Activity | null>(null);
  const [locale, setLocale] = useState<Locale>('fr');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      const savedLocale = window.localStorage.getItem(LOCALE_KEY) as Locale | null;
      if (saved) {
        try { setStatuses(JSON.parse(saved)); } catch { /* démarrage propre si stockage invalide */ }
      }
      if (savedLocale === 'fr' || savedLocale === 'en' || savedLocale === 'ar') setLocale(savedLocale);
      else if (window.navigator.language.startsWith('ar')) setLocale('ar');
      else if (window.navigator.language.startsWith('en')) setLocale('en');
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => { if (hydrated) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(statuses)); }, [statuses, hydrated]);
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
    if (hydrated) window.localStorage.setItem(LOCALE_KEY,locale);
  },[locale,hydrated]);

  const sourceWeek = weeks[weekNumber - 1];
  const week = localizeWeek(sourceWeek,locale);
  const copy = UI[locale];
  const weekActivities = useMemo(() => activitiesFor(sourceWeek,locale), [sourceWeek,locale]);
  const visible = weekActivities.filter(a => filter === 'all' || a.kind === filter);
  const statusOf = (id: string): Status => statuses[id] ?? 'prepare';
  const doneTotal = allActivities.filter(a => statusOf(a.id) === 'done').length;
  const doneWeek = weekActivities.filter(a => statusOf(a.id) === 'done').length;
  const progress = Math.round((doneTotal / allActivities.length) * 100);

  function move(id: string, status: Status) { setStatuses(prev => ({ ...prev, [id]:status })); }
  function resetWeek() {
    if (!window.confirm(`${copy.resetWeekConfirm} ${weekNumber} ?`)) return;
    const ids = new Set(weekActivities.map(a => a.id));
    setStatuses(prev => Object.fromEntries(Object.entries(prev).filter(([id]) => !ids.has(id))));
  }
  function resetAll() {
    if (window.confirm(copy.resetAllConfirm)) setStatuses({});
  }

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand"><span className="brick-logo" aria-hidden="true">6</span><span>Cap Exécutif</span></div>
        <div className="topbar-actions"><div className="dosage"><strong>{copy.daily}</strong> Six Bricks <i /> <strong>{copy.weekly}</strong> ScratchJr</div><div className="language-switcher" role="group" aria-label="Language / Langue / اللغة">{LANGUAGES.map(language => <button key={language.code} className={locale === language.code ? 'active' : ''} onClick={() => { setLocale(language.code); setSelected(null); setFilter('all'); }} lang={language.code} aria-pressed={locale === language.code} title={language.label}>{language.short}</button>)}</div></div>
      </header>

      <section className="hero">
        <div>
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1>{copy.headline.split('\n').map((line,index) => <span key={line}>{line}{index === 0 && <br />}</span>)}</h1>
          <p className="lede">{copy.lede}</p>
        </div>
        <div className="overall-progress" aria-label={`${progress}% ${copy.journeyDone}`}>
          <div><span>{copy.globalProgress}</span><strong>{doneTotal}<small>/72</small></strong></div>
          <div className="progress-track"><span style={{width:`${progress}%`}} /></div>
          <p>{progress}% {copy.journeyDone}</p>
        </div>
      </section>

      <section className="planner-head">
        <div>
          <span className="section-label">{copy.week} {String(weekNumber).padStart(2,'0')}</span>
          <h2>{week.title}</h2>
          <p><strong>{week.ef}</strong> · {week.intention}</p>
        </div>
        <div className="week-score"><strong>{doneWeek}/6</strong><span>{copy.activitiesDone}</span></div>
      </section>

      <nav className="week-nav" aria-label={copy.chooseWeek}>
        {weeks.map(w => {
          const completed = activitiesFor(w).filter(a => statusOf(a.id) === 'done').length;
          return <button className={w.number === weekNumber ? 'active' : ''} onClick={() => setWeekNumber(w.number)} key={w.number} aria-current={w.number === weekNumber ? 'page' : undefined}><span>S{w.number}</span><small>{completed}/6</small></button>;
        })}
      </nav>

      <div className="toolbar">
        <div className="filters" aria-label={copy.filter}>
          {(['all','Six Bricks','ScratchJr'] as const).map(item => <button className={filter === item ? 'selected' : ''} onClick={() => setFilter(item)} key={item}>{item === 'all' ? copy.all : item}</button>)}
        </div>
        <button className="reset" onClick={resetWeek}>{copy.resetWeek}</button>
      </div>

      <section className="board" aria-label={copy.kanban}>
        <KanbanColumn title={copy.prepare} status="prepare" cards={visible.filter(a => statusOf(a.id) === 'prepare')} onMove={move} onOpen={setSelected} locale={locale} />
        <KanbanColumn title={copy.thisWeek} status="week" cards={visible.filter(a => statusOf(a.id) === 'week')} onMove={move} onOpen={setSelected} locale={locale} accent />
        <KanbanColumn title={copy.done} status="done" cards={visible.filter(a => statusOf(a.id) === 'done')} onMove={move} onOpen={setSelected} locale={locale} />
      </section>

      <footer className="site-footer">
        <span>{copy.saved}</span>
        <div className="footer-actions">
          <a href="./Guide_Cap_Executif.docx" download>{copy.guide}</a>
          <button onClick={resetAll}>{copy.resetAll}</button>
        </div>
      </footer>

      {selected && <ActivityDialog activity={selected} status={statusOf(selected.id)} onMove={move} onClose={() => setSelected(null)} locale={locale} />}
    </main>
  );
}

function KanbanColumn({ title, status, cards, onMove, onOpen, locale, accent = false }: { title:string; status:Status; cards:Activity[]; onMove:(id:string,status:Status)=>void; onOpen:(a:Activity)=>void; locale:Locale; accent?:boolean }) {
  function onDrop(event: React.DragEvent) { event.preventDefault(); const id = event.dataTransfer.getData('text/plain'); if (id) onMove(id,status); }
  return (
    <section className={`column ${accent ? 'column-accent' : ''}`} onDragOver={e => e.preventDefault()} onDrop={onDrop}>
      <header><h3>{title}</h3><span>{cards.length}</span></header>
      <div className="card-stack">
        {cards.map(card => <TaskCard key={card.id} card={card} status={status} onMove={onMove} onOpen={onOpen} locale={locale} />)}
        {!cards.length && <div className="empty">{UI[locale].empty.split('\n').map((line,index) => <span key={line}>{line}{index === 0 && <br />}</span>)}</div>}
      </div>
    </section>
  );
}

function TaskCard({ card, status, onMove, onOpen, locale }: { card:Activity; status:Status; onMove:(id:string,status:Status)=>void; onOpen:(a:Activity)=>void; locale:Locale }) {
  const left: Status | null = status === 'done' ? 'week' : status === 'week' ? 'prepare' : null;
  const right: Status | null = status === 'prepare' ? 'week' : status === 'week' ? 'done' : null;
  const copy = UI[locale];
  return (
    <article className={`task ${status === 'done' ? 'task-done' : ''}`} draggable onDragStart={e => e.dataTransfer.setData('text/plain',card.id)}>
      <button className="card-main" onClick={() => onOpen(card)}>
        <div className="task-meta"><span className={card.kind === 'ScratchJr' ? 'tag tag-code' : 'tag'}>{card.kind}</span>{card.kind === 'Six Bricks' && <span className="interactive-badge">✦ {copy.interactive}</span>}<span>{card.duration} min</span></div>
        <h4>{card.title}</h4><p>{card.objective}</p>
      </button>
      <footer>
        <span>{card.day}</span>
        <div className="move-actions">
          {left && <button onClick={() => onMove(card.id,left)} aria-label={`${copy.moveLeft}: ${card.title}`}>{locale === 'ar' ? '→' : '←'}</button>}
          {right && <button className="next" onClick={() => onMove(card.id,right)} aria-label={`${copy.moveRight}: ${card.title}`}>{right === 'done' ? '✓' : locale === 'ar' ? '←' : '→'}</button>}
        </div>
      </footer>
    </article>
  );
}

function ActivityDialog({ activity, status, onMove, onClose, locale }: { activity:Activity; status:Status; onMove:(id:string,status:Status)=>void; onClose:()=>void; locale:Locale }) {
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const copy = UI[locale];
  useEffect(() => {
    const close = (e:KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (workspaceOpen) setWorkspaceOpen(false); else onClose();
    };
    window.addEventListener('keydown',close);
    return () => window.removeEventListener('keydown',close);
  }, [onClose, workspaceOpen]);
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="activity-title">
        <button className="modal-close" onClick={onClose} aria-label={copy.close}>×</button>
        <div className="modal-kicker"><span className={activity.kind === 'ScratchJr' ? 'tag tag-code' : 'tag'}>{activity.kind}</span><span>{activity.day} · {activity.duration} min</span></div>
        <h2 id="activity-title">{activity.title}</h2>
        <p className="modal-objective">{activity.objective}</p>
        <div className="detail-grid"><div><span>{copy.executiveFunctions}</span><strong>{activity.ef}</strong></div><div><span>{copy.materials}</span><strong>{activity.materials}</strong></div></div>
        <h3>{copy.readyFlow}</h3>
        <ol className="steps">{activity.steps.map(step => <li key={step}>{step}</li>)}</ol>
        <div className="observe"><span>{copy.observe}</span><p>{activity.observe}</p></div>
        {activity.kind === 'Six Bricks' && <button className="launch-workspace" onClick={() => setWorkspaceOpen(true)}>
          <span aria-hidden="true">✦</span>
          <span><strong>{copy.launch}</strong><small>{copy.launchHint}</small></span>
          <b aria-hidden="true">{locale === 'ar' ? '←' : '→'}</b>
        </button>}
        <div className="modal-actions">
          <button className={status === 'prepare' ? 'active' : ''} onClick={() => onMove(activity.id,'prepare')}>{copy.prepare}</button>
          <button className={status === 'week' ? 'active' : ''} onClick={() => onMove(activity.id,'week')}>{copy.thisWeek}</button>
          <button className={status === 'done' ? 'active done' : ''} onClick={() => onMove(activity.id,'done')}>✓ {copy.done}</button>
        </div>
      </section>
      {workspaceOpen && activity.kind === 'Six Bricks' && <InteractiveWorkspace activity={activity} onClose={() => setWorkspaceOpen(false)} locale={locale} />}
    </div>
  );
}

const COLOR_CLASS: Record<BrickColor,string> = {
  Rouge:'red', Bleu:'dark-blue', Jaune:'yellow', Vert:'green', Orange:'orange', Violet:'light-blue',
};

const DEFAULT_LAYOUT: Record<InteractionMode,ModelLayout> = {
  focus:'row', signal:'scatter', memory:'cluster', sequence:'path', update:'column', pattern:'zigzag',
  debug:'cluster', flex:'mirror', plan:'arch', collab:'tower', emotion:'mirror', project:'tower',
};

const MODEL_LAYOUTS: Partial<Record<string,ModelLayout>> = {
  'Écoute et construis':'corner', 'Copie sous contrainte':'stair', 'Le défi du détail':'zigzag',
  'Suis le chef… parfois':'tower', 'Construis au clap':'stair', 'Le faux départ':'column',
  'Qu’est-ce qui manque ?':'cluster', 'Regarde 30 secondes':'tower', 'La place exacte':'corner', 'Message relais':'cluster',
  'Histoire en briques':'groups', 'Avant ou après ?':'path', 'Le constructeur méthodique':'tower', 'Parcours fléché':'path',
  'Jeu de mémoire':'cluster', 'Construire de mémoire':'tower', 'Ordre inverse':'column', 'Aller-retour':'stair',
  'Copie le motif':'zigzag', 'Cartes à motifs':'cluster', 'Motifs sonores':'row', 'Continue la suite':'stair', 'Motif interrompu':'zigzag',
  'Repère l’erreur':'corner', 'Master Mind en briques':'tower', 'Erreur ou choix ?':'groups', 'Répare une seule chose':'cluster',
  'Échange de séquence':'column', 'Motif collectif':'zigzag', 'Une autre façon':'groups', 'Vue de l’autre côté':'mirror', 'Catégories mouvantes':'groups',
  'Aider les randonneurs':'arch', 'Sauver l’œuf':'arch', 'But, étapes, contrôle':'stair', 'Le budget de briques':'stair', 'Test et amélioration':'tower',
  'Dos à dos':'corner', 'Le récit transmis':'path', 'Architecte et constructeur':'tower', 'Question utile':'cluster', 'Accord en trois étapes':'groups',
  'Exprimer un sentiment':'tower', 'La météo intérieure':'groups', 'Un bon ami':'arch', 'Deux points de vue':'mirror', 'Pause et choix':'stair',
  'Choisir le défi final':'scatter', 'Dessiner le plan':'path', 'Construire et observer':'tower', 'Tester avec un camarade':'groups', 'Expliquer ma stratégie':'stair',
};

function arrangeModel(colors: BrickColor[], layout: ModelLayout): ModelBrick[] {
  const count = Math.max(1, colors.length);
  const spread = count === 1 ? 0 : 184 / (count - 1);
  return colors.map((color,index) => {
    if (layout === 'row') return { color, x:8 + index * spread, y:29, rotation:0 };
    if (layout === 'column') return { color, x:105 + (index % 2) * 8, y:5 + index * 10, rotation:index % 3 === 2 ? 90 : 0 };
    if (layout === 'stair') return { color, x:12 + index * 34, y:50 - index * 8, rotation:index % 3 === 1 ? 90 : 0 };
    if (layout === 'tower') return { color, x:94 + (index % 2) * 15, y:52 - index * 9, rotation:index % 2 ? 90 : 0 };
    if (layout === 'corner') return index < Math.ceil(count / 2)
      ? { color, x:20 + index * 38, y:46, rotation:0 }
      : { color, x:20 + (Math.ceil(count / 2) - 1) * 38, y:39 - (index - Math.ceil(count / 2)) * 24, rotation:90 };
    if (layout === 'arch') {
      if (index === 0) return { color, x:34, y:34, rotation:90 };
      if (index === 1) return { color, x:176, y:34, rotation:90 };
      return { color, x:52 + (index - 2) * 38, y:10, rotation:0 };
    }
    if (layout === 'mirror') {
      const side = index % 2 === 0 ? -1 : 1;
      const level = Math.floor(index / 2);
      return { color, x:103 + side * (30 + level * 22), y:18 + level * 17, rotation:side < 0 ? 90 : 0 };
    }
    if (layout === 'path') return { color, x:10 + index * 35, y:index % 2 ? 42 : 10, rotation:index % 2 ? 90 : 0 };
    if (layout === 'zigzag') return { color, x:10 + index * 36, y:index % 2 ? 40 : 12, rotation:index % 3 === 2 ? 90 : 0 };
    if (layout === 'groups') return { color, x:index < Math.ceil(count / 2) ? 36 + index * 34 : 130 + (index - Math.ceil(count / 2)) * 34, y:index < Math.ceil(count / 2) ? 18 : 44, rotation:index % 2 ? 90 : 0 };
    if (layout === 'scatter') return { color, x:12 + ((index * 71) % 190), y:7 + ((index * 29) % 50), rotation:index % 2 ? 90 : 0 };
    return { color, x:58 + (index % 3) * 42, y:8 + Math.floor(index / 3) * 36, rotation:index % 2 ? 90 : 0 };
  });
}

function InteractiveWorkspace({ activity, onClose, locale }: { activity:SixBricksActivity; onClose:()=>void; locale:Locale }) {
  const copy = UI[locale];
  return (
    <div className="workspace-backdrop" role="presentation">
      <section className="workspace" role="dialog" aria-modal="true" aria-labelledby="workspace-title">
        <header className="workspace-header">
          <button className="workspace-close" onClick={onClose} aria-label={copy.back}>{locale === 'ar' ? '→' : '←'}</button>
          <div><span>{MODE_LABEL_COPY[locale][activity.interactive.mode]} · {activity.day}</span><h2 id="workspace-title">{activity.title}</h2></div>
          <WorkshopTimer minutes={activity.duration} locale={locale} />
        </header>
        <BrickWorkspace activity={activity} locale={locale} />
      </section>
    </div>
  );
}

function WorkshopTimer({ minutes, locale }: { minutes:number; locale:Locale }) {
  const [seconds, setSeconds] = useState(minutes * 60);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running || seconds <= 0) return;
    const timer = window.setInterval(() => setSeconds(value => {
      if (value <= 1) { setRunning(false); return 0; }
      return value - 1;
    }), 1000);
    return () => window.clearInterval(timer);
  }, [running, seconds]);
  const display = `${String(Math.floor(seconds / 60)).padStart(2,'0')}:${String(seconds % 60).padStart(2,'0')}`;
  return (
    <div className="workshop-timer" aria-label={`${UI[locale].timer} ${display}`}>
      <strong>{display}</strong>
      <button onClick={() => setRunning(value => !value)}>{running ? UI[locale].pause : seconds === 0 ? UI[locale].finished : UI[locale].start}</button>
      <button onClick={() => { setRunning(false); setSeconds(minutes * 60); }} aria-label={UI[locale].resetTimer}>↺</button>
    </div>
  );
}

const WORKSPACE_MESSAGES = {
  fr:{ initial:'Choisis une couleur puis touche une case. Retouche la même case pour empiler.', changed:'Construction modifiée. Pense à expliquer ta stratégie.', stop:'STOP : garde la consigne en tête et attends le signal GO.', empty:'Cette case est déjà vide.', full:'Pile complète : six briques maximum sur une même case.', undone:'Dernière action annulée.', cleared:'Plateau effacé, prêt pour un nouvel essai.', exact:'Les couleurs sont justes. Compare maintenant positions, dessus/dessous et orientations avec le repère.', wrong:(placed:number,target:number) => `Observe encore : ${placed}/${target} briques correspondent à la quantité attendue.`, ready:'Production prête : explique maintenant ton plan ou ton choix.', add:(count:number) => `Ajoute encore ${count} brique(s), puis verbalise ta stratégie.`, challenge:'Défi + activé : le repère et la consigne évoluent.', round:(index:number) => `Étape ${index} prête.`, freeze:'STOP : immobilise les mains.', go:'GO : tu peux construire.' },
  en:{ initial:'Choose a colour and touch a cell. Touch the same cell again to stack.', changed:'Construction updated. Remember to explain your strategy.', stop:'STOP: keep the instruction in mind and wait for GO.', empty:'This cell is already empty.', full:'Stack complete: no more than six bricks in one cell.', undone:'Last action undone.', cleared:'Board cleared and ready for another attempt.', exact:'The colours are correct. Now compare positions, above/below relations and orientations with the model.', wrong:(placed:number,target:number) => `Look again: ${placed}/${target} bricks match the expected quantity.`, ready:'The construction is ready. Explain your plan or choice.', add:(count:number) => `Add ${count} more brick(s), then explain your strategy.`, challenge:'Challenge + activated: the model and instruction have changed.', round:(index:number) => `Step ${index} is ready.`, freeze:'STOP: keep your hands still.', go:'GO: you may build.' },
  ar:{ initial:'اختر لوناً والمس خانة. المس الخانة نفسها مرة أخرى للتكديس.', changed:'تم تعديل البناء. تذكّر أن تشرح استراتيجيتك.', stop:'توقّف: احتفظ بالتعليمة وانتظر إشارة الانطلاق.', empty:'هذه الخانة فارغة أصلاً.', full:'اكتملت الكومة: ست قطع كحد أقصى في الخانة الواحدة.', undone:'تم التراجع عن آخر فعل.', cleared:'مُسحت اللوحة وأصبحت جاهزة لمحاولة جديدة.', exact:'الألوان صحيحة. قارن الآن المواقع وعلاقات فوق/تحت والاتجاهات بالنموذج.', wrong:(placed:number,target:number) => `لاحظ من جديد: ${placed}/${target} قطع توافق العدد المطلوب.`, ready:'البناء جاهز. اشرح خطتك أو اختيارك.', add:(count:number) => `أضف ${count} قطعة ثم اشرح استراتيجيتك.`, challenge:'تم تفعيل التحدّي الإضافي: تغيّر النموذج والتعليمة.', round:(index:number) => `المرحلة ${index} جاهزة.`, freeze:'توقّف: ثبّت يديك.', go:'انطلق: يمكنك البناء.' },
};

function BrickWorkspace({ activity, locale }: { activity:SixBricksActivity; locale:Locale }) {
  const spec = activity.interactive;
  const copy = UI[locale];
  const messages = WORKSPACE_MESSAGES[locale];
  const [cells, setCells] = useState<BrickStack[]>(() => Array.from({length:48},() => []));
  const [history, setHistory] = useState<BrickStack[][]>([]);
  const [selectedColor, setSelectedColor] = useState<BrickColor>('Rouge');
  const [selectedOrientation, setSelectedOrientation] = useState<BrickOrientation>('horizontal');
  const [deleteMode, setDeleteMode] = useState(false);
  const [modelVisible, setModelVisible] = useState(true);
  const [roundIndex, setRoundIndex] = useState(0);
  const [goSignal, setGoSignal] = useState(spec.mode !== 'signal');
  const [feedback, setFeedback] = useState(messages.initial);
  const target = roundIndex === 2 ? spec.alternateTarget : spec.target;
  const modelBricks = arrangeModel(target, MODEL_LAYOUTS[activity.sourceTitle] ?? DEFAULT_LAYOUT[spec.mode]);

  function commit(next: BrickStack[]) {
    setHistory(previous => [...previous.slice(-19), cells.map(stack => [...stack])]);
    setCells(next);
    setFeedback(messages.changed);
  }
  function place(index: number) {
    if (spec.mode === 'signal' && !goSignal) { setFeedback(messages.stop); return; }
    const next = cells.map(stack => [...stack]);
    if (deleteMode) {
      if (!next[index].length) { setFeedback(messages.empty); return; }
      next[index].pop();
    } else {
      if (next[index].length >= 6) { setFeedback(messages.full); return; }
      next[index].push({ color:selectedColor, orientation:selectedOrientation });
    }
    commit(next);
  }
  function undo() {
    if (!history.length) return;
    setCells(history[history.length - 1]);
    setHistory(history.slice(0,-1));
    setFeedback(messages.undone);
  }
  function clear() {
    if (!cells.some(stack => stack.length)) return;
    commit(Array.from({length:48},() => []));
    setFeedback(messages.cleared);
  }
  function moveBrick(from: number, to: number) {
    if (from === to || !cells[from].length || cells[to].length >= 6) return;
    const next = cells.map(stack => [...stack]);
    const brick = next[from].pop();
    if (!brick) return;
    next[to].push(brick);
    commit(next);
  }
  function check() {
    const placed = cells.flat();
    const exactModes: InteractionMode[] = ['focus','memory','sequence','update','pattern','debug'];
    const exact = placed.length === target.length && placed.every((brick,index) => brick.color === target[index]);
    if (exactModes.includes(spec.mode)) setFeedback(exact ? messages.exact : messages.wrong(placed.length,target.length));
    else setFeedback(placed.length >= target.length ? messages.ready : messages.add(target.length - placed.length));
  }
  function selectRound(index: number) {
    setRoundIndex(index);
    setModelVisible(true);
    setFeedback(index === 2 ? messages.challenge : messages.round(index + 1));
  }

  return (
    <div className="brick-workspace">
      <aside className="mission-panel">
        <span className="workspace-label">{copy.mission} {spec.id}</span>
        <h3>{spec.mission}</h3>
        <div className="reference-cue"><span>{copy.adaptedReference}</span><p>{spec.reference}</p></div>
        <p className="workspace-setup">{spec.setup}</p>
        <div className="round-list" aria-label={copy.activityProgress}>
          {spec.rounds.map((round,index) => <button key={round} className={roundIndex === index ? 'active' : ''} onClick={() => selectRound(index)}><b>{index + 1}</b><span>{round}</span></button>)}
        </div>
        <div className="teacher-cue"><span>{copy.teacherCue}</span><p>{spec.teacherCue}</p></div>
        <div className="success-cue"><span>{copy.observable}</span><p>{spec.success}</p></div>
      </aside>

      <div className="work-surface">
        <div className="brick-toolbar">
          <div className="brick-palette" aria-label={copy.chooseColor}>
            {BRICK_COLORS.map(color => <button key={color} className={`mini-brick ${COLOR_CLASS[color]} ${selectedColor === color && !deleteMode ? 'selected' : ''}`} onClick={() => { setSelectedColor(color); setDeleteMode(false); }} aria-label={`${copy.brick} ${COLOR_COPY[locale][color]}`} title={COLOR_COPY[locale][color]}><i /><i /><i /><i /><i /><i /><i /><i /></button>)}
          </div>
          <div className="board-tools">
            <button className={selectedOrientation === 'vertical' ? 'active' : ''} onClick={() => { setSelectedOrientation(value => value === 'horizontal' ? 'vertical' : 'horizontal'); setDeleteMode(false); }}>↻ {selectedOrientation === 'horizontal' ? copy.horizontal : copy.vertical}</button>
            <button className={deleteMode ? 'active' : ''} onClick={() => setDeleteMode(value => !value)}>⌫ {copy.erase}</button>
            <button onClick={undo} disabled={!history.length}>↶ {copy.undo}</button>
            <button onClick={clear}>{copy.clear}</button>
          </div>
        </div>

        <div className="model-row">
          <div><span>{copy.spatialModel}</span><div className={`target-board ${modelVisible ? '' : 'hidden-model'}`} aria-label={modelVisible ? copy.modelAria : copy.modelMasked}>{modelVisible ? modelBricks.map((brick,index) => <span key={`${brick.color}-${index}`} className={`target-brick ${COLOR_CLASS[brick.color]}`} style={{left:brick.x,top:brick.y,transform:`rotate(${brick.rotation}deg)`,zIndex:index + 1}}><i /><i /><i /><i /><i /><i /><i /><i /></span>) : <span className="opaque-cover">{copy.fullyMasked}</span>}</div><small className="model-legend">{copy.overlap}</small></div>
          <div className="model-actions">
            <button onClick={() => setModelVisible(value => !value)}>{modelVisible ? copy.hideModel : copy.showModel}</button>
            {spec.mode === 'signal' && <button className={`signal ${goSignal ? 'go' : 'stop'}`} onClick={() => { setGoSignal(value => !value); setFeedback(goSignal ? messages.freeze : messages.go); }}>{goSignal ? 'GO' : 'STOP'}</button>}
          </div>
        </div>

        <div className="brick-board" aria-label={copy.boardAria}>
          {cells.map((stack,index) => {
            const topBrick = stack[stack.length - 1];
            return <button key={index} className={`board-cell ${stack.length ? 'filled' : ''}`} onClick={() => place(index)} draggable={Boolean(stack.length)} onDragStart={event => event.dataTransfer.setData('text/plain',String(index))} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); const from = Number(event.dataTransfer.getData('text/plain')); if (Number.isInteger(from)) moveBrick(from,index); }} aria-label={topBrick ? `${copy.cell} ${index + 1}, ${copy.stack} ${stack.length} ${copy.bricks}, ${copy.top} ${COLOR_COPY[locale][topBrick.color]}` : `${copy.cell} ${index + 1}, ${copy.emptyCell}`}>
              {stack.length > 0 && <span className="brick-stack" aria-hidden="true">{stack.map((brick,layer) => <span key={`${brick.color}-${layer}`} className={`board-brick ${COLOR_CLASS[brick.color]} ${brick.orientation === 'vertical' ? 'vertical' : ''}`} style={{top:`calc(56% - ${layer * 5}px)`,zIndex:layer + 1}}><i /><i /><i /><i /><i /><i /><i /><i /></span>)}{stack.length > 1 && <b className="stack-height">×{stack.length}</b>}</span>}
            </button>;
          })}
        </div>

        <div className="workspace-feedback" role="status"><p><strong>{copy.step} {roundIndex + 1}/3.</strong> {feedback}</p><div><button className="next-round" onClick={() => selectRound(Math.min(2,roundIndex + 1))} disabled={roundIndex === 2}>{copy.nextStep}</button><button onClick={check}>{copy.check}</button></div></div>
      </div>
    </div>
  );
}
