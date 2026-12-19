const SERVER_ERROR = 'Erreur serveur — veuillez réessayer plus tard.';

const DUPLICATE_MESSAGES = {
  email: 'Cet email est déjà utilisé',
  phone: 'Ce numéro est déjà utilisé',
};

const FIELD_LABELS = {
  firstName: 'Prénom',
  lastName: 'Nom',
  email: 'Email',
  phone: 'Téléphone',
  password: 'Mot de passe',
  role: 'Rôle',
  title: 'Titre',
  message: 'Message',
  description: 'Description',
  type: 'Type',
  category: 'Catégorie',
  priority: 'Priorité',
  status: 'Statut',
  service: 'Service',
  name: 'Nom',
  address: 'Adresse',
  city: 'Ville',
  lat: 'Latitude',
  lng: 'Longitude',
  expiresAt: "Date d'expiration",
};

/** French text for one Mongoose field error (Mongoose's own messages are in English). */
const fieldMessage = e => {
  const field = e.path.split('.').pop();
  const label = FIELD_LABELS[field] || field;
  switch (e.kind) {
    case 'required':  return `${label} : champ obligatoire`;
    case 'minlength': return `${label} : ${e.properties.minlength} caractères minimum`;
    case 'maxlength': return `${label} : ${e.properties.maxlength} caractères maximum`;
    default:          return `${label} : valeur invalide`;
  }
};

const errorHandler = (err, req, res, next) => {
  console.error(err.stack);
  if (res.headersSent) return next(err);

  // MongoDB duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0];
    return res.status(409).json({ message: DUPLICATE_MESSAGES[field] || 'Cet élément existe déjà' });
  }

  if (err.name === 'ValidationError') {
    // A sub-document (e.g. location) is listed next to its own fields: keep the fields only
    const messages = Object.values(err.errors)
      .filter(e => e.name !== 'ValidationError')
      .map(fieldMessage);
    return res.status(400).json({ message: [...new Set(messages)].join(', ') || 'Données invalides' });
  }

  // Malformed id in the URL or the body
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Identifiant ou valeur invalide' });
  }

  // Request refused by Express itself (malformed JSON, body too large…)
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ message: 'Requête invalide' });
  }

  // Unexpected: the details stay in the server log, never in the response
  res.status(500).json({ message: SERVER_ERROR });
};

module.exports = errorHandler;
