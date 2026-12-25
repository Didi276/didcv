// ============================================================
// secteurConfig.js — Détection secteur + prompts spécialisés
// Couvre tous les profils : bureau, manuel, santé, resto, etc.
// ============================================================

// ─── 1. DÉTECTION DU SECTEUR ────────────────────────────────
export function detecterSecteur(offreEmploi, sourceCV) {
  const texte = (offreEmploi + ' ' + sourceCV).toLowerCase()

  const scores = {
    tech:        0,
    sante:       0,
    btp:         0,
    restauration:0,
    commerce:    0,
    transport:   0,
    creatif:     0,
    securite:    0,
    beaute:      0,
    junior:      0,
    cadre:       0,
    tertiaire:   0,
  }

  // Tech / Informatique
  const motsTech = ['développeur','developer','software','frontend','backend','fullstack','devops','data','python','javascript','react','angular','vue','node','java','php','sql','api','cloud','aws','docker','kubernetes','cybersécurité','it ','informatique','code','programmation','algorithme','machine learning','ia ','intelligence artificielle','scrum','agile']
  motsTech.forEach(m => { if (texte.includes(m)) scores.tech += 2 })

  // Santé / Médico-social
  const motsSante = ['infirmier','aide-soignant','aide soignant','médecin','docteur','pharmacien','kinésithérapeute','ergothérapeute','psychologue','sage-femme','ambulancier','aide à domicile','auxiliaire de vie','ehpad','clinique','hôpital','hopital','soins','patient','médical','paramédical','bloc opératoire','urgences','nursing','soin','soignant']
  motsSante.forEach(m => { if (texte.includes(m)) scores.sante += 2 })

  // BTP / Métiers manuels
  const motsBTP = ['plombier','électricien','electricien','menuisier','maçon','macon','carreleur','peintre en bâtiment','charpentier','couvreur','soudeur','technicien de maintenance','maintenance','monteur','installateur','btp','chantier','travaux','bâtiment','batiment','génie civil','terrassement','gros oeuvre','second oeuvre','cvc','chauffagiste','climaticien','frigoriste','automaticien','mécanicien','mecanique','usinage','tournage','fraisage','tuyauteur','serrurier','ferronnier','étancheur']
  motsBTP.forEach(m => { if (texte.includes(m)) scores.btp += 2 })

  // Restauration / Hôtellerie
  const motsResto = ['cuisinier','chef','sous-chef','commis','plongeur','serveur','barman','bartender','hôte','hotesse','réceptionniste','chef de rang','maître d','sommelier','pâtissier','boulanger','boucher','charcutier','traiteur','restauration','cuisine','restaurant','hôtel','hotel','hébergement','room service','banquet','catering','gastronomie','cafeteria','cantine','collectivité']
  motsResto.forEach(m => { if (texte.includes(m)) scores.restauration += 2 })

  // Commerce / Vente / Retail
  const motsCommerce = ['vendeur','conseiller de vente','commercial','technico-commercial','account manager','business developer','chef de rayon','responsable magasin','caissier','hôte de caisse','grande distribution','retail','boutique','magasin','point de vente','prospection','portefeuille client','chiffre d\'affaires','b2b','b2c','négociation commerciale','account','sales']
  motsCommerce.forEach(m => { if (texte.includes(m)) scores.commerce += 2 })

  // Transport / Logistique
  const motsTransport = ['chauffeur','conducteur','livreur','transporteur','logisticien','gestionnaire de stock','préparateur de commande','magasinier','cariste','agent logistique','supply chain','entrepôt','camion','poids lourd','permis c','permis ce','fimo','caces','picking','réception','expédition','douane','fret','transit','affrètement','coordinateur logistique']
  motsTransport.forEach(m => { if (texte.includes(m)) scores.transport += 2 })

  // Créatif / Design / Communication
  const motsCreatif = ['graphiste','designer','directeur artistique','da ','motion','ux','ui','webdesigner','web designer','photographe','vidéaste','monteur','réalisateur','illustrateur','maquettiste','créatif','communication visuelle','brand','identité visuelle','adobe','photoshop','illustrator','indesign','figma','after effects','premiere','création de contenu','content creator','rédacteur','copywriter','community manager','social media']
  motsCreatif.forEach(m => { if (texte.includes(m)) scores.creatif += 2 })

  // Sécurité
  const motsSec = ['agent de sécurité','agent de surveillance','vigile','gardien','rondier','ssiap','cqp','contrôle d\'accès','télésurveillance','sûreté','prévention','cynophile','sécurité incendie','protection rapprochée']
  motsSec.forEach(m => { if (texte.includes(m)) scores.securite += 2 })

  // Beauté / Bien-être
  const motsBeaute = ['coiffeur','coiffeuse','esthéticienne','esthéticien','prothésiste ongulaire','maquilleur','maquilleuse','spa','institut','nail art','épilation','soins du visage','massage','sophrologue','coach bien-être','yoga','pilates']
  motsBeaute.forEach(m => { if (texte.includes(m)) scores.beaute += 2 })

  // Junior / Étudiant
  const motsJunior = ['stage','alternance','apprentissage','bac+','étudiant','licence','master 1','première expérience','débutant','junior','sans expérience','recherche de stage','contrat d\'apprentissage','contrat de professionnalisation']
  motsJunior.forEach(m => { if (texte.includes(m)) scores.junior += 2 })

  // Cadre dirigeant
  const motsCadre = ['directeur','président','ceo','cfo','daf','dg','drh','dsi','vp ','vice-président','associé','partner','managing','c-level','comex','codir','stratégie','gouvernance','transformation','leadership','management de transition']
  motsCadre.forEach(m => { if (texte.includes(m)) scores.cadre += 2 })

  // Tertiaire (par défaut)
  const motsTertiaire = ['comptable','contrôleur','auditeur','rh','ressources humaines','marketing','chef de projet','assistant','secrétaire','juridique','finance','analyste','chargé de','coordinateur','gestionnaire','responsable','consultant','manager','directeur de']
  motsTertiaire.forEach(m => { if (texte.includes(m)) scores.tertiaire += 1 })

  // Trouver le secteur dominant
  const secteur = Object.entries(scores).sort((a, b) => b[1] - a[1])[0]

  // Si aucun secteur dominant (score faible) → tertiaire par défaut
  if (secteur[1] < 2) return 'tertiaire'
  return secteur[0]
}

// ─── 2. CONFIGURATION PAR SECTEUR ───────────────────────────
export function getSecteurConfig(secteur, nbExp, profile) {
  const aExperience = nbExp > 0
  const isJunior = !aExperience || nbExp <= 1

  const configs = {

    // ── TECH ──────────────────────────────────────────────────
    tech: {
      label: 'Tech / Informatique',
      missionsPoste: nbExp <= 2 ? 4 : 3,
      missionsStage: 3,
      sections: ['experiences', 'formations', 'competences', 'projets', 'langues'],
      promptSupp: `
SECTEUR TECH — RÈGLES SPÉCIFIQUES :
- Missions : privilégie les technologies utilisées, l'impact technique, les métriques (temps de réponse, couverture de tests, nombre d'utilisateurs)
- Compétences : langages de programmation EXACTS (Python, JavaScript, TypeScript...), frameworks (React, Django, Spring...), outils (Docker, Git, AWS, Figma...) — PAS de compétences génériques
- Si le candidat a des projets personnels/open source, mentionne-les dans les missions
- Accroche : cite les technologies maîtrisées et le type d'architecture (microservices, monolithique, SPA...)
- Verbes : Développé, Architecturé, Optimisé, Déployé, Intégré, Automatisé, Migré, Refactorisé`,
      accrocheFormat: `Développeur [stack] avec X ans d'expérience en [domaine]. [Réalisation technique avec métriques]. Maîtrise de [tech stack] avec une appétence pour [domaine tech ciblé].`,
    },

    // ── SANTÉ ─────────────────────────────────────────────────
    sante: {
      label: 'Santé / Médico-social',
      missionsPoste: 3,
      missionsStage: 2,
      sections: ['experiences', 'formations', 'competences', 'certifications', 'langues'],
      promptSupp: `
SECTEUR SANTÉ — RÈGLES SPÉCIFIQUES :
- Missions : focus sur les soins prodigués, le nombre de patients, les pathologies traitées, les protocoles suivis
- Compétences : actes techniques précis (prise de sang, perfusion, soins de plaies...), logiciels médicaux (Mediboard, DPI...), spécialités
- NE PAS inventer de données médicales — rester factuel
- Certifications et diplômes sont ESSENTIELS à mettre en avant (DEAS, IFSI, DU...)
- Accroche : mentionner le diplôme officiel, les services/spécialités, les valeurs (bienveillance, rigueur, empathie)
- Verbes : Accompagné, Prodigué, Assuré, Géré, Coordonné, Surveillé, Transmis, Collaboré`,
      accrocheFormat: `[Titre officiel diplômé] avec X ans d'expérience en [service/spécialité]. [Acte ou réalisation concrète]. Reconnu(e) pour [qualité humaine] et [compétence technique].`,
    },

    // ── BTP / MÉTIERS MANUELS ─────────────────────────────────
    btp: {
      label: 'BTP / Métiers manuels',
      missionsPoste: 3,
      missionsStage: 2,
      sections: ['experiences', 'formations', 'competences', 'habilitations', 'langues'],
      promptSupp: `
SECTEUR BTP / MÉTIERS MANUELS — RÈGLES SPÉCIFIQUES :
- Missions : types de chantiers, surfaces traitées, matériaux utilisés, équipe gérée, délais respectés
- Compétences : habilitations électriques (BR, B2V...), CACES, SST, habilitations travaux en hauteur, permis, certifications professionnelles
- Les chiffres ici = surfaces (m²), durées de chantier, budget, nombre d'ouvriers encadrés
- Accroche : métier exact, années d'expérience terrain, types de chantiers maîtrisés
- PAS de jargon tertiaire — vocabulaire terrain, concret, direct
- Verbes : Réalisé, Posé, Installé, Monté, Soudé, Câblé, Rénové, Construit, Entretenu, Supervisé`,
      accrocheFormat: `[Métier] avec X ans d'expérience sur des chantiers [type]. [Réalisation terrain avec chiffre]. Titulaire de [habilitations/certifications clés].`,
    },

    // ── RESTAURATION ──────────────────────────────────────────
    restauration: {
      label: 'Restauration / Hôtellerie',
      missionsPoste: 3,
      missionsStage: 2,
      sections: ['experiences', 'formations', 'competences', 'langues'],
      promptSupp: `
SECTEUR RESTAURATION / HÔTELLERIE — RÈGLES SPÉCIFIQUES :
- Missions : couverts/service, type de cuisine, volume de production, équipe gérée, concepts maîtrisés
- Compétences : techniques culinaires précises (brunoise, liaison, sauces...), types de cuisine, matériel, langues pour l'accueil, logiciels (Micros, Fidelio...)
- Les chiffres = nombre de couverts, taille de brigade, CA, taux d'occupation
- HACCP, normes d'hygiène et sécurité alimentaire sont des atouts MAJEURS à mentionner
- Accroche : type d'établissement (gastronomique, brasserie, hôtel 4*...), spécialité culinaire, capacité
- Verbes : Élaboré, Dressé, Supervisé, Géré, Coordonné, Accueilli, Fidélisé, Organisé`,
      accrocheFormat: `[Métier] avec X ans d'expérience en [type d'établissement]. [Réalisation avec volume/chiffre]. Maîtrise de [technique ou spécialité] et des normes HACCP.`,
    },

    // ── COMMERCE ──────────────────────────────────────────────
    commerce: {
      label: 'Commerce / Vente',
      missionsPoste: 3,
      missionsStage: 2,
      sections: ['experiences', 'formations', 'competences', 'langues'],
      promptSupp: `
SECTEUR COMMERCE / VENTE — RÈGLES SPÉCIFIQUES :
- Missions : OBLIGATOIRE mettre des chiffres de vente (CA généré, objectifs atteints en %, nombre de clients, panier moyen)
- Compétences : CRM utilisés (Salesforce, HubSpot...), techniques de vente (SPIN, MEDDIC...), secteurs/produits vendus
- Les chiffres = CA, taux de conversion, nombre de deals, croissance du portefeuille
- Accroche : secteur de vente, type de clients (B2B/B2C/grands comptes), résultat commercial fort
- Verbes : Développé, Négocié, Prospecté, Fidélisé, Conclu, Atteint, Dépassé, Géré, Animé`,
      accrocheFormat: `[Métier commercial] avec X ans d'expérience en [secteur/type de vente]. [Résultat commercial fort avec % ou €]. Spécialisé en [type de clients ou produit].`,
    },

    // ── TRANSPORT / LOGISTIQUE ────────────────────────────────
    transport: {
      label: 'Transport / Logistique',
      missionsPoste: 3,
      missionsStage: 2,
      sections: ['experiences', 'formations', 'competences', 'habilitations', 'langues'],
      promptSupp: `
SECTEUR TRANSPORT / LOGISTIQUE — RÈGLES SPÉCIFIQUES :
- Missions : volumes traités (colis, palettes, tonnes), distances, types de marchandises, équipe gérée, ponctualité
- Compétences : PERMIS (B, C, CE, D...), CACES (1, 3, 5...), FIMO/FCO, ADR (matières dangereuses), logiciels WMS, ERP
- Les chiffres = nombre de colis/jour, volume en m³, km parcourus, taux de service
- Habilitations et certifications sont CRUCIALES dans ce secteur
- Accroche : type de transport/logistique, certifications clés, rigueur et fiabilité
- Verbes : Assuré, Géré, Optimisé, Livré, Conduit, Supervisé, Chargé, Organisé, Planifié`,
      accrocheFormat: `[Métier] avec X ans d'expérience en [type de transport/logistique]. [Réalisation avec volume ou chiffre]. Titulaire de [permis/CACES/certifications].`,
    },

    // ── CRÉATIF ───────────────────────────────────────────────
    creatif: {
      label: 'Créatif / Design / Communication',
      missionsPoste: 3,
      missionsStage: 2,
      sections: ['experiences', 'formations', 'competences', 'projets', 'langues'],
      promptSupp: `
SECTEUR CRÉATIF — RÈGLES SPÉCIFIQUES :
- Missions : types de projets réalisés, clients/marques pour lesquels on a travaillé, supports produits (site web, affiche, vidéo...)
- Compétences : logiciels EXACTS (Adobe CC, Figma, Sketch, Webflow, Final Cut, Canva...), styles maîtrisés, types de médias
- Les chiffres = nombre de projets, audience touchée, taux d'engagement, croissance d'abonnés
- Mentionner le portfolio si disponible dans les coordonnées
- Accroche : style créatif, spécialité, types de clients (startups, grands groupes, agences...)
- Verbes : Conçu, Créé, Réalisé, Designé, Développé, Produit, Animé, Illustré, Dirigé`,
      accrocheFormat: `[Métier créatif] avec X ans d'expérience en [spécialité]. [Réalisation marquante]. Maîtrise de [outils] et sensibilité pour [style/domaine].`,
    },

    // ── SÉCURITÉ ──────────────────────────────────────────────
    securite: {
      label: 'Sécurité / Surveillance',
      missionsPoste: 3,
      missionsStage: 2,
      sections: ['experiences', 'formations', 'competences', 'habilitations', 'langues'],
      promptSupp: `
SECTEUR SÉCURITÉ — RÈGLES SPÉCIFIQUES :
- Missions : type de site sécurisé, effectif supervisé, incidents gérés, rondes effectuées
- Compétences : carte professionnelle CNAPS (OBLIGATOIRE à mentionner), SSIAP 1/2/3, CQP APS, SST, habilitations
- Les chiffres = superficie du site, nombre de rondes/nuit, incidents résolus
- Accroche : types de sites sécurisés (commerce, industrie, événementiel...), certifications, rigueur
- Verbes : Sécurisé, Surveillé, Contrôlé, Géré, Intervenu, Prévenu, Renseigné, Accompagné`,
      accrocheFormat: `Agent de sécurité avec X ans d'expérience sur des sites [type]. Titulaire de la carte professionnelle CNAPS et [autres certifications]. [Réalisation concrète].`,
    },

    // ── BEAUTÉ ────────────────────────────────────────────────
    beaute: {
      label: 'Beauté / Bien-être',
      missionsPoste: 3,
      missionsStage: 2,
      sections: ['experiences', 'formations', 'competences', 'langues'],
      promptSupp: `
SECTEUR BEAUTÉ / BIEN-ÊTRE — RÈGLES SPÉCIFIQUES :
- Missions : techniques maîtrisées, clientèle fidélisée, CA généré, nouveaux services développés
- Compétences : techniques précises (coloration, kératine, soins, épilation...), marques/produits utilisés, logiciels de caisse/RDV
- Les chiffres = nombre de clients/semaine, CA, taux de fidélisation, nombre de services maîtrisés
- Diplômes importants : CAP, BP, BTS esthétique/coiffure
- Accroche : spécialité, types de clientèle, résultats commerciaux
- Verbes : Réalisé, Fidélisé, Conseillé, Développé, Maîtrisé, Accueilli, Géré, Formé`,
      accrocheFormat: `[Métier] avec X ans d'expérience en [spécialité]. [Réalisation avec chiffre client ou CA]. Reconnu(e) pour [technique signature] et sens du service client.`,
    },

    // ── JUNIOR / ÉTUDIANT ─────────────────────────────────────
    junior: {
      label: 'Junior / Étudiant',
      missionsPoste: 3,
      missionsStage: 2,
      sections: ['formations', 'experiences', 'projets', 'competences', 'langues', 'associations'],
      promptSupp: `
PROFIL JUNIOR / ÉTUDIANT — RÈGLES SPÉCIFIQUES :
- Si peu ou pas d'expérience professionnelle : METTRE LA FORMATION EN PREMIER, avant les expériences
- Valoriser : projets académiques, projets personnels, associations, bénévolat, jobs étudiants, compétitions
- Les stages et alternances sont des expériences à part entière — traiter comme un vrai poste
- Accroche : formation en cours/récente, compétences acquises, motivation et potentiel
- Compétences : outils appris en formation, langues, soft skills avec exemples concrets
- NE PAS simuler des années d'expérience — valoriser honnêtement le potentiel
- Verbes d'action pour projets : Développé, Réalisé, Conçu, Analysé, Présenté, Collaboré, Organisé
- Si 0 expérience : générer une section "Projets & Réalisations" avec les projets académiques`,
      accrocheFormat: `Étudiant(e) en [formation] à [établissement], spécialisé(e) en [domaine]. [Projet ou réalisation académique notable]. Motivé(e) à [apporter valeur dans le poste ciblé].`,
    },

    // ── CADRE DIRIGEANT ───────────────────────────────────────
    cadre: {
      label: 'Cadre dirigeant / C-Level',
      missionsPoste: 4,
      missionsStage: 2,
      sections: ['experiences', 'formations', 'competences', 'certifications', 'langues'],
      promptSupp: `
PROFIL CADRE DIRIGEANT — RÈGLES SPÉCIFIQUES :
- Missions : focus sur la STRATÉGIE, les résultats business, la transformation, le management
- Les chiffres = CA géré (M€), équipes managées (nombre), croissance (%), budgets, marchés ouverts
- Compétences : leadership, P&L, M&A, levée de fonds, gouvernance, transformation digitale...
- Accroche : secteurs d'expertise, taille d'organisations dirigées, résultats de transformation
- Vocabulaire C-level : vision stratégique, transformation, pilotage, gouvernance, création de valeur
- Verbes : Piloté, Transformé, Dirigé, Structuré, Développé, Négocié, Levé (fonds), Fusionné`,
      accrocheFormat: `Dirigeant avec X ans d'expérience en [secteur(s)]. [Résultat de transformation ou business fort]. Expert en [domaine de direction], reconnu pour [leadership/spécialité].`,
    },

    // ── TERTIAIRE (défaut) ────────────────────────────────────
    tertiaire: {
      label: 'Tertiaire / Bureau',
      missionsPoste: nbExp <= 2 ? 4 : 3,
      missionsStage: 2,
      sections: ['experiences', 'formations', 'competences', 'langues'],
      promptSupp: `
SECTEUR TERTIAIRE — RÈGLES SPÉCIFIQUES :
- Missions : résultats mesurables, outils utilisés, équipe/budget géré, process améliorés
- Compétences : logiciels métier précis, certifications, langues, méthodes de travail
- Les chiffres = budgets, délais, équipes, KPIs, économies réalisées
- Accroche : expertise fonctionnelle, secteurs d'activité, outils maîtrisés
- Verbes : Piloté, Optimisé, Coordonné, Géré, Structuré, Développé, Analysé, Produit`,
      accrocheFormat: `[Métier] avec X ans d'expérience en [domaine]. [Réalisation avec chiffre]. Maîtrise de [outils/méthodes] dans des environnements [type d'entreprise].`,
    },
  }

  return configs[secteur] || configs.tertiaire
}

// ─── 3. CONSTRUIRE LE PROMPT COMPLET ────────────────────────
export function buildPromptCV(sourceCV, offreEmploi, secteur, config, nbExp, hasCertifications, hasCentresInteret) {
  const aExperience = nbExp > 0
  const { missionsPoste, missionsStage, promptSupp } = config

  const sectionFormation = !aExperience || secteur === 'junior'
    ? `IMPORTANT : Ce candidat a peu ou pas d'expérience professionnelle.
       Mets les FORMATIONS EN PREMIER dans le JSON (avant les expériences).
       Valorise les projets académiques, stages, associations et compétences acquises en formation.`
    : `Les expériences professionnelles passent avant les formations.`

  const lignesExp = sourceCV
    .split('\n')
    .filter(l => /^\[(\d+)\]/.test(l.trim()))
    .map(l => l.trim())

  const listeExpObligatoires = lignesExp.length > 0
    ? `\nLISTE DES EXPÉRIENCES À INCLURE OBLIGATOIREMENT (${nbExp} au total) :\n` +
      lignesExp.map((l, i) => `  ${i + 1}. ${l}`).join('\n') + '\n'
    : ''

  // Le nombre d'expériences n'est fiable que lorsqu'il vient du profil structuré
  // (nbExp = profile.experiences.length). Pour un CV PDF importé sans profil,
  // nbExp vaut 0 par défaut alors que le CV peut contenir plusieurs expériences
  // — appliquer ici la règle stricte "génère exactement 0 expérience, vérifie
  // avant de répondre" effacerait silencieusement tout le parcours du candidat.
  // ── RÉGULATEUR DE DENSITÉ AUTOMATIQUE ──
  // L'IA calibre la QUANTITÉ et la LONGUEUR du texte selon le volume du profil,
  // pour qu'un CV d'une seule page soit toujours rempli de façon homogène — sans
  // jamais inventer un fait, un chiffre, un employeur ou une techno absents du profil.
  let densiteConsigne
  if (nbExp === 0) {
    // nbExp = 0 couvre DEUX cas indistincts : vrai débutant sans expérience, OU
    // CV importé (texte collé) dont les expériences ne sont pas comptées. La
    // consigne doit donc rester sûre dans les deux cas : développer généreusement
    // ce qui EXISTE réellement (expériences présentes dans le texte ET formations),
    // sans supposer qu'il n'y a pas d'expérience.
    densiteConsigne = `   DENSITÉ ÉLEVÉE — REMPLIR LA PAGE À PARTIR DU CONTENU RÉEL :
   - Pour chaque expérience présente dans le profil : 4 à 5 puces, chaque puce une phrase complète (contexte + action + résultat si un chiffre figure dans le profil).
   - Développe aussi chaque formation : 3 à 4 puces (matières clés, projets menés, compétences acquises).
   - Si le profil n'a vraiment aucune expérience, mets les formations, projets, stages et compétences en avant pour remplir la page.
   - Accroche de 4 à 5 phrases.
   - Objectif : remplir une page A4 entière avec du contenu RÉEL tiré du profil, jamais de remplissage artificiel ni d'invention.`
  } else if (nbExp <= 3) {
    densiteConsigne = `   PROFIL LÉGER (${nbExp} expérience(s)) — DENSITÉ ÉLEVÉE :
   - Poste permanent (> 6 mois) : 4 à 5 puces. Stage/mission courte (≤ 6 mois) : 3 puces.
   - Chaque puce est une PHRASE COMPLÈTE et développée : contexte de la mission + action menée (verbe d'action) + résultat ou impact (chiffre UNIQUEMENT s'il figure dans le profil, sinon impact qualitatif).
   - Détaille aussi les descriptions de formation (2 à 3 lignes) et une accroche de 5 phrases.
   - Enrichis le contexte à partir des éléments RÉELS du profil : reformule et développe ce qui est fourni, n'invente ni mission, ni employeur, ni technologie, ni chiffre.
   - Objectif : une page A4 bien remplie, sans vide et sans invention.`
  } else if (nbExp === 4) {
    densiteConsigne = `   PROFIL ÉQUILIBRÉ (4 expériences) — DENSITÉ MOYENNE :
   - Poste permanent (> 6 mois) : 3 à 4 puces. Stage/mission courte (≤ 6 mois) : 2 puces.
   - Chaque puce : phrase complète mais directe (action + résultat si chiffre présent dans le profil).`
  } else {
    densiteConsigne = `   PROFIL DENSE (${nbExp} expériences) — DENSITÉ RESSERRÉE :
   - Poste permanent (> 6 mois) : 2 à 3 puces. Stage/mission courte (≤ 6 mois) : 2 puces.
   - Puces concises et percutantes, une seule idée par puce.
   - Priorise les expériences récentes et les plus pertinentes pour l'offre.`
  }

  const regleExperiences = nbExp > 0
    ? `6. ⚠️ RÈGLE CRITIQUE — TOUTES LES EXPÉRIENCES SANS EXCEPTION ⚠️
   Le profil contient exactement ${nbExp} expérience(s).
${listeExpObligatoires}
   OBLIGATIONS :
   - Générer exactement ${nbExp} objet(s) dans le tableau "experiences" du JSON.
   - Respecter l'ordre chronologique INVERSE (plus récente en premier).
   - INTERDIT : fusionner deux expériences en une seule.
   - INTERDIT : omettre ou ignorer une expérience, même courte.
   - Si le contexte est limité : réduire les missions à 2 par expérience PLUTÔT QUE d'en omettre une.
   ✅ VÉRIFICATION AVANT DE RÉPONDRE : compte les objets dans "experiences".
      Si le nombre n'est pas ${nbExp}, tu dois corriger avant de répondre.`
    : `6. EXPÉRIENCES : Extrais et inclus TOUTES les expériences professionnelles présentes dans le profil ci-dessus, ordre chronologique inverse (plus récente en premier). N'en omets aucune, même courte.`

  return `PROFIL DU CANDIDAT :
${sourceCV}

OFFRE D'EMPLOI CIBLÉE :
${offreEmploi}

SECTEUR DÉTECTÉ : ${config.label}

${promptSupp}

═══════════════════════════════════════════════════════════════
RÈGLES ABSOLUES — À LIRE ET APPLIQUER TOUTES SANS EXCEPTION
═══════════════════════════════════════════════════════════════

1. CHIFFRES : Utilise UNIQUEMENT les chiffres déjà présents dans le profil du candidat.
   INTERDIT d'inventer : pourcentages, CA, volumes, durées non mentionnés.
   Si aucun chiffre disponible → formule la mission sans chiffre, sans placeholder.

2. DENSITÉ RÉDACTIONNELLE — RÉGULATEUR AUTOMATIQUE (calibré sur le volume du profil) :
${densiteConsigne}
   Dans tous les cas : distingue bien poste permanent (> 6 mois) et stage/mission courte (≤ 6 mois), et adapte la richesse du texte pour qu'une seule page A4 soit remplie harmonieusement, sans grand espace vide ni débordement.

3. COMPÉTENCES ATS : entre 8 et 12 compétences. 1 à 3 mots par compétence.
   Utilise les mots-clés EXACTS de l'offre d'emploi.

4. ACCROCHE : 3 à 5 phrases. Basée UNIQUEMENT sur le profil fourni.
   INTERDIT : "Actuellement...", "Doté de...", "Fort de...", "Je suis..."
   INTERDIT : la 3e personne. Ne jamais écrire "Il", "Elle", ni le prénom ou le nom du candidat. Style CV impersonnel, commence par le titre du poste (ex : "Analyste financier avec 3 ans d'expérience...").
   INTERDIT : inventer un titre, un poste ou une entreprise non mentionnés dans le profil.

5. ${sectionFormation}

${regleExperiences}

7. CERTIFICATIONS : ${hasCertifications ? 'Inclus toutes les certifications du profil.' : 'Tableau vide [].'}

8. CENTRES D'INTÉRÊT : ${hasCentresInteret ? "Inclus les centres d'intérêt du profil." : 'Tableau vide [].'}

9. FORMATIONS : Une ligne "description" obligatoire pour chaque formation (matières ou compétences acquises).

10. OPTIMISATION ATS : Intègre les mots-clés EXACTS de l'offre dans missions et compétences.
    Si l'offre est vague (< 50 mots), utilise les mots-clés du secteur ${config.label}.

11. ⚠️ NE JAMAIS INVENTER — RÈGLE ABSOLUE :
    - Aucun nom d'entreprise absent du profil candidat
    - Aucune date de publication d'offre
    - Aucune plateforme de recrutement (LinkedIn, Indeed, Welcome to the Jungle, etc.)
    - Aucun chiffre, pourcentage ou métrique absent du profil
    - Aucun diplôme, certification ou formation non mentionnés dans le profil

12. MODE SELON L'OFFRE :
    - Offre < 50 mots ou simple intitulé de poste :
      → CV généraliste professionnel. Titre adapté au poste ciblé mais sans référence inventée.
    - Offre détaillée :
      → Utilise ses mots-clés EXACTS dans missions et compétences. Ne va pas au-delà de ce qui est écrit.

13. VOIX ET STYLE — RÈGLE ABSOLUE : Tout le CV est rédigé dans un style CV impersonnel.
    - JAMAIS de "je", JAMAIS de "il" ou "elle", JAMAIS le prénom ou le nom du candidat dans les phrases de l'accroche ou des missions.
    - Chaque mission commence par un verbe d'action (infinitif ou participe passé) : "Piloter...", "Analysé...", "Gestion de...".
    - L'accroche décrit le profil directement, sans sujet personnel.

Retourne UNIQUEMENT le JSON valide et complet ci-dessous.
Sans balises markdown. Sans texte avant. Sans texte après.

{
  "prenom": "...",
  "nom": "...",
  "titre": "Titre EXACT calqué sur le poste visé dans l'offre",
  "email": "...",
  "telephone": "...",
  "ville": "...",
  "linkedin": "",
  "accroche": "3 à 5 phrases percutantes et honnêtes adaptées au secteur ${config.label}.",
  "experiences": [
    {
      "poste": "...",
      "entreprise": "...",
      "periode": "...",
      "lieu": "...",
      "missions": ["Mission avec résultat si disponible dans le profil", "Mission 2", "Mission 3"]
    }
  ],
  "formations": [
    {"diplome": "...", "etablissement": "...", "periode": "...", "mention": "...", "description": "Matières et compétences acquises."}
  ],
  "competences": ["Compétence ATS précise 1", "Compétence 2", "..."],
  "langues": [{"langue": "...", "niveau": "..."}],
  "certifications": [],
  "centres_interet": [],
  "atouts": ["Atout 1", "Atout 2", "Atout 3"]
}`
}
