// Automatic article categorization by keyword matching

const THEMES = [
  {
    id: 'politique',
    label: 'Politique',
    color: '#d32f2f',
    keywords: [
      'politique', 'élection', 'électoral', 'gouvernement', 'parlement', 'assemblée nationale',
      'ministre', 'premier ministre', 'opposition', 'parti', 'alliance', 'loi', 'réforme',
      'député', 'législatif', 'motion', 'censure', 'campagne', 'vote', 'scrutin', 'mandat',
      'présidentiel', 'municipal', 'MSM', 'PTR', 'MMM', 'PMSD', 'travailliste', 'militant',
    ],
  },
  {
    id: 'economie-locale',
    label: 'Économie locale',
    color: '#1565c0',
    keywords: [
      'roupie', 'PIB', 'croissance', 'entreprise', 'emploi', 'chômage', 'commerce',
      'investissement', 'bourse', 'banque', 'SBM', 'MCB', 'MauBank', 'State Bank',
      'revenue', 'budget', 'fiscal', 'taxe', 'TVA', 'impôt', 'duty free', 'textile',
      'sucre', 'tourisme', 'hôtel', 'immobilier', 'construction', 'PME', 'freeport',
      'offshore', 'secteur privé', 'salaire', 'coût de la vie', 'inflation',
    ],
  },
  {
    id: 'economie-mondiale',
    label: 'Économie mondiale',
    color: '#0277bd',
    keywords: [
      'FMI', 'Banque mondiale', 'dollar', 'euro', 'Fed', 'BCE', 'marché international',
      'exportation', 'importation', 'commerce international', 'globalisation', 'récession mondiale',
      'pétrole', 'BRICS', 'OPEP', 'Wall Street', 'bourse mondiale', 'crypto', 'bitcoin',
    ],
  },
  {
    id: 'societe',
    label: 'Société',
    color: '#7b1fa2',
    keywords: [
      'éducation', 'école', 'université', 'étudiant', 'santé', 'hôpital', 'médecin',
      'logement', 'pauvreté', 'population', 'famille', 'consommateur', 'drogue', 'alcool',
      'femme', 'enfant', 'jeune', 'senior', 'pension', 'retraite', 'ONG', 'bénévole',
      'handicap', 'communauté', 'religion', 'diaspora', 'immigration', 'CPE', 'HSC', 'SC',
    ],
  },
  {
    id: 'faits-divers',
    label: 'Faits divers',
    color: '#455a64',
    keywords: [
      'accident', 'police', 'arrestation', 'vol', 'agression', 'incendie', 'meurtre',
      'tribunal', 'procès', 'cour', 'juge', 'avocat', 'enquête', 'ICAC', 'suspect',
      'victime', 'blessé', 'décès', 'noyade', 'collision', 'excès de vitesse',
      'stupéfiant', 'trafic', 'cambriolage', 'détenu', 'prison', 'condamné',
    ],
  },
  {
    id: 'sport',
    label: 'Sport',
    color: '#2e7d32',
    keywords: [
      'football', 'foot', 'JIOI', 'athlétisme', 'badminton', 'club', 'champion',
      'match', 'Jeux olympiques', 'rugby', 'volleyball', 'basketball', 'tennis',
      'natation', 'cyclisme', 'boxe', 'sélection', 'équipe nationale', 'FIFA',
      'coupe du monde', 'ligue', 'stade', 'entraîneur', 'joueur', 'MFA',
    ],
  },
  {
    id: 'culture',
    label: 'Culture',
    color: '#f57f17',
    keywords: [
      'musique', 'séga', 'festival', 'cinéma', 'film', 'artiste', 'exposition',
      'patrimoine', 'créole', 'théâtre', 'danse', 'livre', 'littérature', 'poésie',
      'concert', 'galerie', 'musée', 'Aapravasi Ghat', 'Le Morne', 'UNESCO',
      'tradition', 'carnaval', 'Diwali', 'Cavadee', 'Eid',
    ],
  },
  {
    id: 'tech',
    label: 'Tech & Innovation',
    color: '#00838f',
    keywords: [
      'numérique', 'digital', 'cybersécurité', 'startup', 'fintech', 'intelligence artificielle',
      'IA', 'blockchain', 'application', 'internet', 'fibre optique', 'data center',
      'e-commerce', 'informatique', 'logiciel', 'Mauritius Telecom', 'Emtel', 'MTML',
      'smart city', 'innovation', 'technologie', 'telecom', 'réseau', '5G',
    ],
  },
  {
    id: 'environnement',
    label: 'Environnement',
    color: '#33691e',
    keywords: [
      'cyclone', 'météo', 'plage', 'récif', 'corail', 'pollution', 'énergie',
      'changement climatique', 'Wakashio', 'marée noire', 'biodiversité', 'parc national',
      'déforestation', 'recyclage', 'déchet', 'eau', 'sécheresse', 'inondation',
      'solaire', 'renouvelable', 'émission', 'carbone', 'durable', 'écologie',
    ],
  },
  {
    id: 'international',
    label: 'International',
    color: '#4e342e',
    keywords: [
      'Inde', 'France', 'Chine', 'Afrique', 'ONU', 'Chagos', 'Madagascar', 'Réunion',
      'océan Indien', 'COI', 'SADC', 'Union africaine', 'diplomatie', 'ambassade',
      'consulat', 'visa', 'traité', 'accord bilatéral', 'coopération', 'Agalega',
      'Rodrigues', 'Seychelles', 'Comores', 'Royaume-Uni', 'États-Unis', 'Japon',
    ],
  },
];

/**
 * Categorize an article by matching keywords in title + description.
 * Returns an array of theme IDs (can be multiple).
 */
function categorize(title, description) {
  const text = `${title} ${description}`.toLowerCase();
  const matched = [];

  for (const theme of THEMES) {
    for (const keyword of theme.keywords) {
      if (text.includes(keyword.toLowerCase())) {
        matched.push(theme.id);
        break; // one match per theme is enough
      }
    }
  }

  return matched;
}

module.exports = { categorize, THEMES };
