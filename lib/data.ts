// Données de démonstration locales — entièrement fictives.

export type AgentId = "memo" | "minutes" | "organize" | "formation" | "strategy" | "flow";
export type AgentStatus = "disponible" | "en-mission" | "veille";

export interface AgentMissionRef {
  title: string;
  client: string;
  progress: number;
}

export interface AgentPastMission {
  title: string;
  client: string;
  date: string;
  result: string;
}

export interface AgentDemo {
  title: string;
  inputLabel: string;
  inputFile: string;
  steps: string[];
  outputTitle: string;
  output: string[];
}

export interface Agent {
  id: AgentId;
  name: string;
  specialty: string;
  role: string;
  short: string;
  quote: string;
  accent: string;
  ink: string;
  soft: string;
  pole: string;
  status: AgentStatus;
  missionsActive: number;
  missionsTotal: number;
  metricLabel: string;
  metricValue: number;
  lastActivity: string;
  tasks: string[];
  skills: string[];
  currentMissions: AgentMissionRef[];
  pastMissions: AgentPastMission[];
  demo: AgentDemo;
  weekly: number[]; // activité sur 7 jours
}

export const AGENTS: Agent[] = [
  {
    id: "memo",
    name: "MEMO",
    specialty: "Intelligence documentaire",
    role: "Assistant d'intelligence documentaire",
    short: "Analyse vos fichiers, extrait l'essentiel et organise vos connaissances.",
    quote:
      "Je centralise, analyse et structure vos documents afin de faciliter l'exploitation de vos connaissances.",
    accent: "#40BFC0",
    ink: "#1F8A8B",
    soft: "#E8F6F6",
    pole: "Pôle Connaissance",
    status: "en-mission",
    missionsActive: 3,
    missionsTotal: 41,
    metricLabel: "Documents traités",
    metricValue: 148,
    lastActivity: "Il y a 4 min",
    tasks: ["Analyser les fichiers", "Extraire les informations", "Préparer des synthèses", "Organiser les connaissances"],
    skills: ["Analyse documentaire", "Extraction d'informations", "Synthèse", "Classement", "Recherche contextuelle"],
    currentMissions: [
      { title: "Synthèse du fonds documentaire RH", client: "Clinique des Tilleuls", progress: 72 },
      { title: "Cartographie des procédures qualité", client: "Atelier Morvan", progress: 45 },
      { title: "Veille réglementaire — formation", client: "Interne Alterinno", progress: 18 },
    ],
    pastMissions: [
      { title: "Analyse de 32 entretiens individuels", client: "Mutuelle Ouest Horizon", date: "02 déc.", result: "Synthèse de 6 pages, 14 verbatims clés" },
      { title: "Classement de la base documentaire", client: "Interne Alterinno", date: "27 nov.", result: "212 fichiers indexés en 9 catégories" },
      { title: "Note de cadrage — projet de service", client: "EHPAD Les Charmilles", date: "21 nov.", result: "Note de 3 pages validée" },
    ],
    demo: {
      title: "Analyse d'un dossier documentaire",
      inputLabel: "Dossier analysé",
      inputFile: "Dossier_projet_service_2026.pdf · 38 pages",
      steps: ["Lecture du document", "Repérage des sections clés", "Extraction des informations", "Rédaction de la synthèse", "Classement dans la base"],
      outputTitle: "Synthèse générée",
      output: [
        "3 objectifs stratégiques identifiés pour 2026",
        "7 indicateurs de suivi extraits et classés",
        "2 points de vigilance : charge des équipes, calendrier",
        "Document rangé dans « Projets de service »",
      ],
    },
    weekly: [6, 8, 7, 9, 11, 5, 4],
  },
  {
    id: "minutes",
    name: "MINUTES",
    specialty: "Réunions et comptes rendus",
    role: "Assistant de réunions et comptes rendus",
    short: "Structure vos réunions, repère les décisions et rédige les comptes rendus.",
    quote:
      "Je transforme vos réunions en décisions claires, en comptes rendus structurés et en plans d'action concrets.",
    accent: "#C5234E",
    ink: "#C5234E",
    soft: "#FBEAEE",
    pole: "Pôle Connaissance",
    status: "en-mission",
    missionsActive: 2,
    missionsTotal: 29,
    metricLabel: "Comptes rendus",
    metricValue: 64,
    lastActivity: "Il y a 12 min",
    tasks: ["Structurer les réunions", "Identifier les décisions", "Préparer les comptes rendus", "Générer des plans d'action"],
    skills: ["Ordre du jour", "Prise de notes structurée", "Relevé de décisions", "Plan d'action", "Suivi des engagements"],
    currentMissions: [
      { title: "Comité de pilotage — transformation managériale", client: "Groupe Hérel", progress: 60 },
      { title: "Séminaire de direction 2027", client: "Mairie de Saint-Aignan", progress: 30 },
    ],
    pastMissions: [
      { title: "Compte rendu du CODIR de novembre", client: "Groupe Hérel", date: "03 déc.", result: "11 décisions, 8 actions attribuées" },
      { title: "Atelier participatif — 40 collaborateurs", client: "Clinique des Tilleuls", date: "25 nov.", result: "Restitution illustrée de 5 pages" },
      { title: "Réunion de lancement", client: "Atelier Morvan", date: "18 nov.", result: "Plan d'action en 12 étapes" },
    ],
    demo: {
      title: "Compte rendu d'une réunion",
      inputLabel: "Notes de réunion",
      inputFile: "Notes_COPIL_04-12.txt · 52 min",
      steps: ["Lecture des notes", "Identification des sujets", "Relevé des décisions", "Attribution des actions", "Mise en forme du compte rendu"],
      outputTitle: "Compte rendu prêt",
      output: ["4 sujets traités, 6 décisions actées", "9 actions attribuées avec échéances", "Prochain COPIL proposé le 15 janvier", "Version courte prête à diffuser"],
    },
    weekly: [4, 6, 5, 7, 6, 2, 1],
  },
  {
    id: "organize",
    name: "ORGANIZE",
    specialty: "Diagnostic organisationnel",
    role: "Assistant de diagnostic organisationnel",
    short: "Analyse les questionnaires et fait émerger les axes d'amélioration.",
    quote:
      "J'analyse le fonctionnement de vos organisations pour révéler les axes d'amélioration prioritaires.",
    accent: "#FFD333",
    ink: "#8A6A00",
    soft: "#FFF8DC",
    pole: "Pôle Diagnostic & Formation",
    status: "en-mission",
    missionsActive: 2,
    missionsTotal: 17,
    metricLabel: "Questionnaires analysés",
    metricValue: 386,
    lastActivity: "Il y a 25 min",
    tasks: ["Analyser les questionnaires", "Identifier les axes d'amélioration", "Structurer les diagnostics", "Organiser les informations"],
    skills: ["Analyse de questionnaires", "Lecture des irritants", "Priorisation", "Matrice forces / faiblesses", "Restitution"],
    currentMissions: [
      { title: "Diagnostic qualité de vie au travail", client: "Clinique des Tilleuls", progress: 82 },
      { title: "Audit organisationnel du service achats", client: "Atelier Morvan", progress: 38 },
    ],
    pastMissions: [
      { title: "Diagnostic d'équipe — 120 réponses", client: "Mutuelle Ouest Horizon", date: "01 déc.", result: "3 axes d'amélioration prioritaires" },
      { title: "Baromètre interne", client: "Groupe Hérel", date: "20 nov.", result: "Tableau de bord en 6 dimensions" },
      { title: "Cartographie des irritants", client: "EHPAD Les Charmilles", date: "12 nov.", result: "24 irritants classés par impact" },
    ],
    demo: {
      title: "Diagnostic à partir d'un questionnaire",
      inputLabel: "Questionnaire",
      inputFile: "Questionnaire_QVT_2026.xlsx · 124 réponses",
      steps: ["Import des réponses", "Nettoyage des données", "Analyse par dimension", "Repérage des irritants", "Priorisation des axes"],
      outputTitle: "Diagnostic structuré",
      output: ["Taux de participation : 78 %", "Axe 1 — clarté des rôles et responsabilités", "Axe 2 — circulation de l'information", "Axe 3 — reconnaissance au quotidien"],
    },
    weekly: [3, 5, 4, 6, 8, 3, 1],
  },
  {
    id: "formation",
    name: "FORMATION",
    specialty: "Conception pédagogique",
    role: "Assistant de conception pédagogique",
    short: "Conçoit des parcours, des exercices et des supports de formation.",
    quote:
      "Je conçois des parcours pédagogiques clairs, des exercices concrets et des supports prêts à animer.",
    accent: "#E8849C",
    ink: "#B23A5A",
    soft: "#FCEFF2",
    pole: "Pôle Diagnostic & Formation",
    status: "disponible",
    missionsActive: 2,
    missionsTotal: 22,
    metricLabel: "Modules conçus",
    metricValue: 57,
    lastActivity: "Il y a 1 h",
    tasks: ["Préparer des formations", "Créer des exercices", "Concevoir des supports", "Structurer des parcours pédagogiques"],
    skills: ["Ingénierie pédagogique", "Objectifs d'apprentissage", "Exercices et cas pratiques", "Supports d'animation", "Évaluation"],
    currentMissions: [
      { title: "Parcours « Manager en transition »", client: "Groupe Hérel", progress: 55 },
      { title: "Module prévention des risques psychosociaux", client: "Clinique des Tilleuls", progress: 24 },
    ],
    pastMissions: [
      { title: "Formation à la conduite de réunion", client: "Mairie de Saint-Aignan", date: "29 nov.", result: "Parcours de 2 jours, 6 exercices" },
      { title: "Quiz d'évaluation des acquis", client: "Mutuelle Ouest Horizon", date: "19 nov.", result: "20 questions, corrigé détaillé" },
      { title: "Support d'accueil des nouveaux arrivants", client: "Atelier Morvan", date: "08 nov.", result: "Livret de 14 pages" },
    ],
    demo: {
      title: "Conception d'un module de formation",
      inputLabel: "Besoin exprimé",
      inputFile: "Brief_formation_feedback.docx · 2 pages",
      steps: ["Analyse du besoin", "Définition des objectifs", "Construction du déroulé", "Création des exercices", "Préparation du support"],
      outputTitle: "Module prêt à animer",
      output: ["Module de 3 h 30 en 4 séquences", "3 objectifs pédagogiques mesurables", "2 mises en situation et 1 quiz final", "Support de 18 diapositives"],
    },
    weekly: [2, 4, 5, 3, 6, 2, 0],
  },
  {
    id: "strategy",
    name: "STRATEGY",
    specialty: "Accompagnement stratégique",
    role: "Assistant d'accompagnement stratégique",
    short: "Structure les réflexions, compare les scénarios et prépare les décisions.",
    quote:
      "Je structure vos réflexions stratégiques, compare les scénarios possibles et prépare vos décisions.",
    accent: "#202124",
    ink: "#202124",
    soft: "#F1F1F0",
    pole: "Pôle Pilotage",
    status: "veille",
    missionsActive: 1,
    missionsTotal: 12,
    metricLabel: "Scénarios comparés",
    metricValue: 31,
    lastActivity: "Il y a 2 h",
    tasks: ["Préparer les analyses", "Structurer les réflexions", "Comparer des scénarios", "Préparer les décisions"],
    skills: ["Analyse stratégique", "Comparaison de scénarios", "Matrice de décision", "Synthèse dirigeant", "Feuille de route"],
    currentMissions: [{ title: "Feuille de route 2027–2029", client: "Mutuelle Ouest Horizon", progress: 40 }],
    pastMissions: [
      { title: "Comparaison de 3 scénarios d'organisation", client: "Groupe Hérel", date: "26 nov.", result: "Scénario B recommandé, note de 4 pages" },
      { title: "Analyse SWOT — nouvelle offre", client: "Interne Alterinno", date: "14 nov.", result: "Matrice et 5 recommandations" },
      { title: "Préparation du séminaire stratégique", client: "Mairie de Saint-Aignan", date: "05 nov.", result: "Trame d'animation en 3 temps" },
    ],
    demo: {
      title: "Comparaison de scénarios",
      inputLabel: "Contexte",
      inputFile: "Note_reorganisation_pole_ouest.pdf · 9 pages",
      steps: ["Lecture du contexte", "Formulation des scénarios", "Définition des critères", "Évaluation comparée", "Recommandation"],
      outputTitle: "Aide à la décision",
      output: ["3 scénarios évalués sur 5 critères", "Scénario 2 : meilleur équilibre coût / impact", "Risque principal : adhésion des équipes", "Note de décision d'une page"],
    },
    weekly: [1, 2, 3, 2, 4, 1, 0],
  },
  {
    id: "flow",
    name: "FLOW",
    specialty: "Suivi opérationnel",
    role: "Assistant de suivi opérationnel",
    short: "Suit les missions, organise les échéances et actualise les plans d'action.",
    quote:
      "Je suis l'avancement de vos missions, j'organise les échéances et je garde vos plans d'action à jour.",
    accent: "#2A8F90",
    ink: "#1E6E6F",
    soft: "#E6F2F2",
    pole: "Pôle Pilotage",
    status: "en-mission",
    missionsActive: 2,
    missionsTotal: 46,
    metricLabel: "Tâches actualisées",
    metricValue: 213,
    lastActivity: "Il y a 7 min",
    tasks: ["Suivre les missions", "Organiser les échéances", "Actualiser les tâches", "Suivre les plans d'action"],
    skills: ["Planification", "Suivi des échéances", "Relances", "Tableaux de bord", "Plans d'action"],
    currentMissions: [
      { title: "Suivi du plan d'action QVT", client: "Clinique des Tilleuls", progress: 64 },
      { title: "Planning des formations du 1er trimestre", client: "Groupe Hérel", progress: 50 },
    ],
    pastMissions: [
      { title: "Mise à jour hebdomadaire des actions", client: "Groupe Hérel", date: "04 déc.", result: "18 tâches actualisées, 3 relances" },
      { title: "Calendrier des ateliers", client: "Clinique des Tilleuls", date: "28 nov.", result: "6 ateliers planifiés" },
      { title: "Tableau de bord des missions", client: "Interne Alterinno", date: "22 nov.", result: "Vue consolidée de 12 missions" },
    ],
    demo: {
      title: "Actualisation d'un plan d'action",
      inputLabel: "Plan d'action",
      inputFile: "Plan_action_QVT.xlsx · 26 actions",
      steps: ["Lecture du plan", "Vérification des échéances", "Mise à jour des statuts", "Préparation des relances", "Synthèse d'avancement"],
      outputTitle: "Plan d'action actualisé",
      output: ["26 actions suivies, 17 terminées (65 %)", "4 échéances à surveiller cette semaine", "3 relances préparées pour les responsables", "Synthèse d'avancement prête à partager"],
    },
    weekly: [7, 6, 8, 7, 9, 3, 2],
  },
];

export const agentById = (id: AgentId) => AGENTS.find((a) => a.id === id)!;

export const STATUS_LABEL: Record<AgentStatus, string> = {
  disponible: "Disponible",
  "en-mission": "En mission",
  veille: "En veille",
};

// ---------------------------------------------------------------- Missions

export type MissionStatus = "en-cours" | "en-attente" | "terminee";

export interface Mission {
  id: string;
  name: string;
  client: string;
  agent: AgentId;
  created: string; // ISO
  status: MissionStatus;
  progress: number;
  expected: string;
}

export const MISSION_STATUS_LABEL: Record<MissionStatus, string> = {
  "en-cours": "En cours",
  "en-attente": "En attente",
  terminee: "Terminée",
};

export const MISSIONS: Mission[] = [
  { id: "M-1042", name: "Synthèse du fonds documentaire RH", client: "Clinique des Tilleuls", agent: "memo", created: "2026-11-24", status: "en-cours", progress: 72, expected: "Synthèse de 5 pages et index des documents" },
  { id: "M-1043", name: "Cartographie des procédures qualité", client: "Atelier Morvan", agent: "memo", created: "2026-11-28", status: "en-cours", progress: 45, expected: "Cartographie des 30 procédures et doublons" },
  { id: "M-1047", name: "Veille réglementaire — formation", client: "Interne Alterinno", agent: "memo", created: "2026-12-03", status: "en-cours", progress: 18, expected: "Note de veille mensuelle" },
  { id: "M-1038", name: "Comité de pilotage — transformation managériale", client: "Groupe Hérel", agent: "minutes", created: "2026-11-18", status: "en-cours", progress: 60, expected: "Comptes rendus et relevé de décisions" },
  { id: "M-1045", name: "Séminaire de direction 2027", client: "Mairie de Saint-Aignan", agent: "minutes", created: "2026-12-01", status: "en-cours", progress: 30, expected: "Trame, notes et restitution du séminaire" },
  { id: "M-1036", name: "Diagnostic qualité de vie au travail", client: "Clinique des Tilleuls", agent: "organize", created: "2026-11-12", status: "en-cours", progress: 82, expected: "Diagnostic et 3 axes prioritaires" },
  { id: "M-1044", name: "Audit organisationnel du service achats", client: "Atelier Morvan", agent: "organize", created: "2026-11-30", status: "en-cours", progress: 38, expected: "Rapport d'audit et recommandations" },
  { id: "M-1039", name: "Parcours « Manager en transition »", client: "Groupe Hérel", agent: "formation", created: "2026-11-20", status: "en-cours", progress: 55, expected: "Parcours de 3 modules et supports" },
  { id: "M-1046", name: "Module prévention des risques psychosociaux", client: "Clinique des Tilleuls", agent: "formation", created: "2026-12-02", status: "en-cours", progress: 24, expected: "Module d'une demi-journée" },
  { id: "M-1041", name: "Feuille de route 2027–2029", client: "Mutuelle Ouest Horizon", agent: "strategy", created: "2026-11-22", status: "en-cours", progress: 40, expected: "Feuille de route et scénarios chiffrés" },
  { id: "M-1037", name: "Suivi du plan d'action QVT", client: "Clinique des Tilleuls", agent: "flow", created: "2026-11-15", status: "en-cours", progress: 64, expected: "Tableau de suivi hebdomadaire" },
  { id: "M-1040", name: "Planning des formations du 1er trimestre", client: "Groupe Hérel", agent: "flow", created: "2026-11-21", status: "en-cours", progress: 50, expected: "Calendrier consolidé et convocations" },
  { id: "M-1048", name: "Analyse des entretiens annuels", client: "Mutuelle Ouest Horizon", agent: "memo", created: "2026-12-04", status: "en-attente", progress: 0, expected: "Synthèse anonymisée des besoins" },
  { id: "M-1049", name: "Compte rendu de l'assemblée du personnel", client: "EHPAD Les Charmilles", agent: "minutes", created: "2026-12-05", status: "en-attente", progress: 0, expected: "Compte rendu diffusable" },
  { id: "M-1050", name: "Questionnaire climat social", client: "Mairie de Saint-Aignan", agent: "organize", created: "2026-12-05", status: "en-attente", progress: 0, expected: "Questionnaire et plan d'analyse" },
  { id: "M-1051", name: "Formation tutorat", client: "Atelier Morvan", agent: "formation", created: "2026-12-05", status: "en-attente", progress: 0, expected: "Parcours tuteur en 2 jours" },
  { id: "M-1052", name: "Scénarios de mutualisation", client: "EHPAD Les Charmilles", agent: "strategy", created: "2026-12-06", status: "en-attente", progress: 0, expected: "Comparatif de 3 scénarios" },
  { id: "M-1031", name: "Analyse de 32 entretiens individuels", client: "Mutuelle Ouest Horizon", agent: "memo", created: "2026-11-04", status: "terminee", progress: 100, expected: "Synthèse et verbatims clés" },
  { id: "M-1032", name: "Compte rendu du CODIR de novembre", client: "Groupe Hérel", agent: "minutes", created: "2026-11-06", status: "terminee", progress: 100, expected: "Relevé de décisions" },
  { id: "M-1033", name: "Diagnostic d'équipe", client: "Mutuelle Ouest Horizon", agent: "organize", created: "2026-11-02", status: "terminee", progress: 100, expected: "Axes d'amélioration" },
  { id: "M-1034", name: "Formation à la conduite de réunion", client: "Mairie de Saint-Aignan", agent: "formation", created: "2026-10-28", status: "terminee", progress: 100, expected: "Parcours de 2 jours" },
  { id: "M-1035", name: "Comparaison de 3 scénarios d'organisation", client: "Groupe Hérel", agent: "strategy", created: "2026-10-30", status: "terminee", progress: 100, expected: "Note de recommandation" },
  { id: "M-1030", name: "Calendrier des ateliers", client: "Clinique des Tilleuls", agent: "flow", created: "2026-10-26", status: "terminee", progress: 100, expected: "6 ateliers planifiés" },
];

// ---------------------------------------------------------------- Documents

export type DocStatus = "analyse" | "en-cours" | "en-file";
export type DocCategory = "Diagnostics" | "Réunions" | "Formations" | "Stratégie" | "Procédures" | "Suivi";

export interface DocItem {
  id: string;
  name: string;
  format: "PDF" | "DOCX" | "XLSX" | "PPTX" | "TXT";
  size: string;
  date: string; // ISO
  agent: AgentId;
  category: DocCategory;
  status: DocStatus;
  pages?: number;
  summary: string;
  local?: boolean;
}

export const DOC_STATUS_LABEL: Record<DocStatus, string> = {
  analyse: "Analysé",
  "en-cours": "Analyse en cours",
  "en-file": "En file d'attente",
};

export const DOC_CATEGORIES: DocCategory[] = ["Diagnostics", "Réunions", "Formations", "Stratégie", "Procédures", "Suivi"];

export const DOCUMENTS: DocItem[] = [
  { id: "D-301", name: "Dossier_projet_service_2026", format: "PDF", size: "2,4 Mo", date: "2026-12-05", agent: "memo", category: "Stratégie", status: "analyse", pages: 38, summary: "Projet de service 2026 : 3 objectifs stratégiques, 7 indicateurs de suivi et un calendrier de déploiement sur 18 mois." },
  { id: "D-302", name: "Notes_COPIL_04-12", format: "TXT", size: "18 Ko", date: "2026-12-04", agent: "minutes", category: "Réunions", status: "analyse", summary: "Notes du comité de pilotage : 6 décisions actées, 9 actions attribuées, prochain COPIL mi-janvier." },
  { id: "D-303", name: "Questionnaire_QVT_2026", format: "XLSX", size: "640 Ko", date: "2026-12-04", agent: "organize", category: "Diagnostics", status: "analyse", summary: "124 réponses, taux de participation de 78 %. Trois axes d'amélioration prioritaires identifiés." },
  { id: "D-304", name: "Parcours_manager_transition_v2", format: "PPTX", size: "5,1 Mo", date: "2026-12-03", agent: "formation", category: "Formations", status: "en-cours", pages: 42, summary: "Parcours en 3 modules : posture managériale, conduite du changement, feedback." },
  { id: "D-305", name: "Plan_action_QVT", format: "XLSX", size: "210 Ko", date: "2026-12-03", agent: "flow", category: "Suivi", status: "analyse", summary: "26 actions suivies, 17 terminées, 4 échéances à surveiller cette semaine." },
  { id: "D-306", name: "Note_reorganisation_pole_ouest", format: "PDF", size: "980 Ko", date: "2026-12-02", agent: "strategy", category: "Stratégie", status: "analyse", pages: 9, summary: "Trois scénarios de réorganisation, critères de comparaison et premières hypothèses de coût." },
  { id: "D-307", name: "Procedures_qualite_atelier", format: "DOCX", size: "1,2 Mo", date: "2026-12-01", agent: "memo", category: "Procédures", status: "en-cours", pages: 64, summary: "Recueil de 30 procédures qualité ; 4 doublons et 3 procédures obsolètes repérés à ce stade." },
  { id: "D-308", name: "CR_atelier_participatif", format: "DOCX", size: "420 Ko", date: "2026-11-28", agent: "minutes", category: "Réunions", status: "analyse", pages: 5, summary: "Restitution de l'atelier participatif : 40 participants, 5 thèmes, 12 propositions retenues." },
  { id: "D-309", name: "Barometre_interne_T4", format: "XLSX", size: "380 Ko", date: "2026-11-27", agent: "organize", category: "Diagnostics", status: "analyse", summary: "Baromètre trimestriel : progression de la clarté des rôles, recul de la circulation de l'information." },
  { id: "D-310", name: "Quiz_evaluation_acquis", format: "DOCX", size: "96 Ko", date: "2026-11-26", agent: "formation", category: "Formations", status: "analyse", pages: 4, summary: "20 questions d'évaluation avec corrigé détaillé et barème." },
  { id: "D-311", name: "Feuille_de_route_2027-2029_draft", format: "PPTX", size: "3,8 Mo", date: "2026-11-25", agent: "strategy", category: "Stratégie", status: "en-cours", pages: 24, summary: "Première version de la feuille de route : 4 ambitions, 11 chantiers, jalons annuels." },
  { id: "D-312", name: "Calendrier_ateliers_T1", format: "XLSX", size: "74 Ko", date: "2026-11-24", agent: "flow", category: "Suivi", status: "analyse", summary: "6 ateliers planifiés entre janvier et mars, salles et animateurs confirmés." },
  { id: "D-313", name: "Entretiens_individuels_synthese", format: "PDF", size: "1,6 Mo", date: "2026-11-21", agent: "memo", category: "Diagnostics", status: "analyse", pages: 6, summary: "Synthèse de 32 entretiens : 14 verbatims clés, attentes fortes sur la reconnaissance." },
  { id: "D-314", name: "Livret_accueil_nouveaux_arrivants", format: "PDF", size: "2,9 Mo", date: "2026-11-19", agent: "formation", category: "Formations", status: "analyse", pages: 14, summary: "Livret d'accueil en 5 chapitres : organisation, interlocuteurs, outils, sécurité, premiers jours." },
  { id: "D-315", name: "Releve_decisions_CODIR_nov", format: "DOCX", size: "120 Ko", date: "2026-11-18", agent: "minutes", category: "Réunions", status: "analyse", pages: 3, summary: "11 décisions et 8 actions attribuées avec responsables et échéances." },
  { id: "D-316", name: "Entretiens_annuels_2026", format: "PDF", size: "4,2 Mo", date: "2026-12-06", agent: "memo", category: "Diagnostics", status: "en-file", pages: 86, summary: "En attente de traitement par MEMO." },
];

// ---------------------------------------------------------------- Historique

export type HistoryType = "analyse" | "synthese" | "diagnostic" | "planification" | "formation" | "decision";

export const HISTORY_TYPE_LABEL: Record<HistoryType, string> = {
  analyse: "Analyse",
  synthese: "Synthèse",
  diagnostic: "Diagnostic",
  planification: "Planification",
  formation: "Formation",
  decision: "Aide à la décision",
};

export interface HistoryEvent {
  id: string;
  agent: AgentId;
  type: HistoryType;
  title: string;
  detail: string;
  at: string; // ISO datetime
}

export const HISTORY: HistoryEvent[] = [
  { id: "H-1", agent: "memo", type: "analyse", title: "MEMO a terminé l'analyse d'un dossier", detail: "Dossier_projet_service_2026.pdf — 38 pages analysées", at: "2026-12-06T11:48:00" },
  { id: "H-2", agent: "flow", type: "planification", title: "FLOW a actualisé le suivi d'une mission", detail: "Suivi du plan d'action QVT — 64 % d'avancement", at: "2026-12-06T11:21:00" },
  { id: "H-3", agent: "minutes", type: "synthese", title: "MINUTES a préparé un compte rendu", detail: "COPIL du 4 décembre — 6 décisions, 9 actions", at: "2026-12-06T10:52:00" },
  { id: "H-4", agent: "organize", type: "diagnostic", title: "ORGANIZE a identifié trois axes d'amélioration", detail: "Diagnostic qualité de vie au travail — Clinique des Tilleuls", at: "2026-12-06T09:40:00" },
  { id: "H-5", agent: "formation", type: "formation", title: "FORMATION a structuré un parcours pédagogique", detail: "Parcours « Manager en transition » — module 2", at: "2026-12-05T17:15:00" },
  { id: "H-6", agent: "strategy", type: "decision", title: "STRATEGY a comparé trois scénarios", detail: "Réorganisation du pôle Ouest — note de décision", at: "2026-12-05T15:02:00" },
  { id: "H-7", agent: "memo", type: "analyse", title: "MEMO a classé 24 documents", detail: "Procédures qualité — Atelier Morvan", at: "2026-12-05T11:30:00" },
  { id: "H-8", agent: "flow", type: "planification", title: "FLOW a actualisé un plan d'action", detail: "18 tâches mises à jour, 3 relances préparées", at: "2026-12-04T16:45:00" },
  { id: "H-9", agent: "minutes", type: "synthese", title: "MINUTES a généré une synthèse", detail: "Atelier participatif — 12 propositions retenues", at: "2026-12-04T10:10:00" },
  { id: "H-10", agent: "organize", type: "diagnostic", title: "ORGANIZE a terminé un diagnostic", detail: "Diagnostic d'équipe — Mutuelle Ouest Horizon", at: "2026-12-01T14:20:00" },
  { id: "H-11", agent: "formation", type: "formation", title: "FORMATION a créé un quiz d'évaluation", detail: "20 questions avec corrigé détaillé", at: "2026-11-29T09:55:00" },
  { id: "H-12", agent: "strategy", type: "decision", title: "STRATEGY a préparé une matrice de décision", detail: "Analyse SWOT — nouvelle offre", at: "2026-11-27T16:30:00" },
  { id: "H-13", agent: "memo", type: "synthese", title: "MEMO a préparé une synthèse", detail: "32 entretiens individuels — 14 verbatims clés", at: "2026-11-25T11:00:00" },
  { id: "H-14", agent: "flow", type: "planification", title: "FLOW a planifié 6 ateliers", detail: "Calendrier des ateliers du 1er trimestre", at: "2026-11-24T15:40:00" },
];

// ---------------------------------------------------------------- Statistiques

export const STATS = {
  agents: 6,
  missions: 12,
  documents: 148,
  tasks: 36,
  trends: {
    missions: [7, 8, 8, 10, 9, 11, 12],
    documents: [96, 104, 111, 120, 128, 139, 148],
    tasks: [18, 21, 24, 27, 30, 33, 36],
  },
};

export const WEEK_DAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

export const CURRENT_USER = { firstName: "Lucie", role: "Directrice · Alterinno", initials: "L" };
