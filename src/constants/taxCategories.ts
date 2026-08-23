import { TaxCategoryInfo } from '../types';

export const TAX_CATEGORIES_INFO: TaxCategoryInfo[] = [
  {
    id: 'km',
    name: 'Frais Kilométriques & Transport',
    iconName: 'Car',
    description: 'Utilisation de votre véhicule personnel (voiture, moto, scooter) pour vos trajets domicile-travail et déplacements professionnels.',
    deductionRules: [
      'Trajet domicile-travail : jusqu\'à 40 km par trajet (80 km A/R par jour) sans justificatif d\'éloignement particulier. Au-delà de 40 km, il faut justifier de circonstances particulières (emploi du conjoint, coût du logement, etc.).',
      'Le barème officiel de l\'année fiscale 2026 prend en compte la dépréciation du véhicule, le carburant, l\'assurance, l\'entretien et les pneumatiques.',
      'Majoration de 20% si le véhicule utilisé est 100% électrique.',
      'Les frais de péage et de stationnement peuvent s\'ajouter au barème kilométrique avec justificatifs.'
    ],
    tips: 'Notez bien les dates, destinations et motifs de chaque déplacement. Conservez la carte grise à votre nom ou au nom du conjoint.',
    examples: ['Trajets quotidiens domicile-lieu de travail', 'Visites chez les clients ou fournisseurs', 'Déplacements pour formations professionnelles']
  },
  {
    id: 'meals',
    name: 'Frais de Repas',
    iconName: 'Utensils',
    description: 'Surcoût de la restauration hors du domicile pour des raisons professionnelles (absence de cantine ou éloignement du domicile).',
    deductionRules: [
      'Pour l\'année fiscale 2026, la valeur minimale d\'un repas pris à domicile est fixée à 5,35 € (non déductible).',
      'Le plafond de dépense maximale admise est de 20,70 € par repas.',
      'Le montant déductible par repas est égal à : Prix payé - 5,35 € (dans la limite admise).',
      'Exemple : Repas à 12,00 € => Montant déductible = 12,00 € - 5,35 € = 6,65 €.',
      'Si l\'employeur verse une participation aux tickets restaurant, celle-ci doit être déduite.'
    ],
    tips: 'Conservez impérativement tous les tickets de caisse ou factures détaillées des restaurants/boulangeries.',
    examples: ['Déjeuner en restauration lors d\'une journée de travail', 'Repas pris lors d\'un déplacement professionnel']
  },
  {
    id: 'telework',
    name: 'Télétravail & Bureau à domicile',
    iconName: 'Laptop',
    description: 'Dépenses liées au travail à domicile (électricité, internet, chauffage, consommables, aménagement d\'un espace de travail).',
    deductionRules: [
      'Option 1 (Forfait) : 2,70 € par jour de télétravail (dans la limite de 59,40 € par mois ou 580,80 € par an).',
      'Option 2 (Frais réels) : Proportion de votre loyer, électricité, internet et taxe foncière au prorata de la surface du bureau dédié par rapport à la surface totale du logement.',
      'Les allocations forfaitaires versées par l\'employeur pour le télétravail doivent être déduite s\'il y en a.'
    ],
    tips: 'Pour la méthode réelle, conservez les factures d\'énergie et de votre abonnement internet ainsi que votre bail ou taxe foncière.',
    examples: ['Forfait journalier télétravail', 'Prorata loyer/électricité pour bureau dédié', 'Abonnement internet']
  },
  {
    id: 'supplies',
    name: 'Matériel, Équipement & Fournitures',
    iconName: 'Smartphone',
    description: 'Achat d\'outils de travail, matériel informatique, logiciels, téléphone mobile et vêtements spécifiques.',
    deductionRules: [
      'Les biens d\'une valeur unitaire inférieure à 500 € HT (ex: écran, imprimante, téléphone, mobilier) sont 100% déductibles sur l\'année d\'achat.',
      'Les biens d\'une valeur supérieure à 500 € HT (ordinateur très haut de gamme, serveur) doivent être amortis sur leur durée d\'utilisation (ex: 3 ans soit 33% par an).',
      'Les vêtements professionnels spécifiques non portables dans la vie courante (blouses, uniformes, chaussures de sécurité) et leurs frais de blanchissage sont déductibles.'
    ],
    tips: 'La facture doit obligatoirement être au nom du salarié avec une description claire du matériel.',
    examples: ['Ordinateur portable, tablette, smartphone', 'Abonnement téléphonique pro', 'Bureau, chaise ergonomique', 'Logiciels professionnels']
  },
  {
    id: 'training',
    name: 'Formations, Cotisations & Documentation',
    iconName: 'GraduationCap',
    description: 'Frais engagés pour maintenir ou améliorer ses qualifications professionnelles ou adhérer à un organisme professionnel.',
    deductionRules: [
      'Frais de stage de formation ou reconversion professionnelle pris à votre charge.',
      'Cotisations aux syndicats professionnels (si non déjà déduites en crédit d\'impôt).',
      'Cotisations aux Ordres professionnels obligatoires (Ordre des médecins, des experts-comptables, des avocats...).',
      'Abonnements aux revues et ouvrages techniques en lien direct avec votre métier.'
    ],
    tips: 'Demandez des attestations de paiement nominatives aux organismes de formation ou syndicats.',
    examples: ['Inscription à un séminaire / congrès pro', 'Abonnement à une revue juridique ou médicale', 'Cotisation Ordre / Syndicat']
  },
  {
    id: 'travel',
    name: 'Transports, Hébergement & Mission',
    iconName: 'Plane',
    description: 'Déplacements exceptionnels, billets de train/avion, hôtel lors de déplacements professionnels.',
    deductionRules: [
      'Dépenses réelles d\'hébergement (hôtel) lorsque le retour au domicile est impossible.',
      'Titres de transports (train, avion, métro, bus) non remboursés par l\'employeur.',
      'Frais de péage et de parking dans le cadre de missions pro.'
    ],
    tips: 'Conservez tous les billets, reçus et factures d\'hôtel indiquant la date et le motif.',
    examples: ['Nuit d\'hôtel pour séminaire', 'Billet de TGV pour rendez-vous client à Lyon', 'Péage autoroute lors d\'une tournée']
  },
  {
    id: 'other',
    name: 'Autres Frais Professionnels',
    iconName: 'MoreHorizontal',
    description: 'Autres dépenses spécifiques indispensable à l\'exercice de la profession.',
    deductionRules: [
      'Frais de double résidence si vous devez maintenir deux logements pour des raisons strictement professionnelles.',
      'Frais de recherche d\'un nouvel emploi (déplacements pour entretiens, timbres, impressions).'
    ],
    tips: 'Toute dépense doit être directement liée à la conservation ou l\'acquisition d\'un revenu imposable.',
    examples: ['Frais de double résidence', 'Frais de déplacements pour entretiens d\'embauche']
  }
];
