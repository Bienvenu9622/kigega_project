import { Country } from '../utils/countries';

// API REST Countries pour récupérer tous les pays
const COUNTRIES_API_URL = 'https://restcountries.com/v3.1/all';

export interface CountryApiData {
  name: {
    common: string;
    official: string;
  };
  cca2: string; // Code pays ISO 2 lettres
  idd: {
    root: string;
    suffixes: string[];
  };
  flag: string; // Emoji du drapeau
}

// Cache pour éviter de multiples appels API
let countriesCache: Country[] | null = null;
let countriesPromise: Promise<Country[]> | null = null;

/**
 * Récupère tous les pays depuis l'API REST Countries
 */
export const fetchAllCountries = async (): Promise<Country[]> => {
  // Retourner le cache si disponible
  if (countriesCache) {
    return countriesCache;
  }

  // Si une requête est déjà en cours, retourner la promesse existante
  if (countriesPromise) {
    return countriesPromise;
  }

  // Créer une nouvelle promesse pour récupérer les pays
  countriesPromise = fetch(COUNTRIES_API_URL)
    .then(async (response) => {
      if (!response.ok) {
        throw new Error('Erreur lors de la récupération des pays');
      }
      const data: CountryApiData[] = await response.json();

      // Convertir les données de l'API en format Country
      const countries: Country[] = data
        .filter((country) => {
          // Filtrer les pays qui ont un code téléphonique
          return country.idd?.root && country.idd.suffixes && country.idd.suffixes.length > 0;
        })
        .map((country) => {
          // Construire le code téléphonique complet
          const phoneCode = country.idd.root + (country.idd.suffixes[0] || '');
          
          // Créer un pattern de validation basique (peut être amélioré)
          // Pattern générique pour la plupart des pays
          const phonePattern = new RegExp(`^\\${phoneCode}[1-9]\\d{6,14}$`);

          // Générer un exemple de numéro
          const example = phoneCode + '123456789'.substring(0, Math.min(9, 12 - phoneCode.length));

          return {
            code: country.cca2,
            name: country.name.common,
            phoneCode: phoneCode,
            flag: country.flag,
            phonePattern: phonePattern,
            example: example
          };
        })
        .sort((a, b) => a.name.localeCompare(b.name)); // Trier par nom

      // Mettre en cache
      countriesCache = countries;
      return countries;
    })
    .catch((error) => {
      console.error('Erreur lors de la récupération des pays:', error);
      // En cas d'erreur, retourner une liste de base avec les pays les plus courants
      return getFallbackCountries();
    })
    .finally(() => {
      // Réinitialiser la promesse après le chargement
      countriesPromise = null;
    });

  return countriesPromise;
};

/**
 * Liste de pays de secours en cas d'erreur API
 */
const getFallbackCountries = (): Country[] => {
  return [
    {
      code: 'BI',
      name: 'Burundi',
      phoneCode: '+257',
      flag: '🇧🇮',
      phonePattern: /^\+257[2-9]\d{7}$/,
      example: '+25712345678'
    },
    {
      code: 'FR',
      name: 'France',
      phoneCode: '+33',
      flag: '🇫🇷',
      phonePattern: /^\+33[1-9]\d{8}$/,
      example: '+33123456789'
    },
    {
      code: 'BE',
      name: 'Belgique',
      phoneCode: '+32',
      flag: '🇧🇪',
      phonePattern: /^\+32[1-9]\d{8}$/,
      example: '+3212345678'
    },
    {
      code: 'CH',
      name: 'Suisse',
      phoneCode: '+41',
      flag: '🇨🇭',
      phonePattern: /^\+41[1-9]\d{8}$/,
      example: '+41123456789'
    },
    {
      code: 'RW',
      name: 'Rwanda',
      phoneCode: '+250',
      flag: '🇷🇼',
      phonePattern: /^\+250[7-9]\d{8}$/,
      example: '+250712345678'
    },
    {
      code: 'CD',
      name: 'RD Congo',
      phoneCode: '+243',
      flag: '🇨🇩',
      phonePattern: /^\+243[1-9]\d{8}$/,
      example: '+243123456789'
    },
    {
      code: 'TZ',
      name: 'Tanzanie',
      phoneCode: '+255',
      flag: '🇹🇿',
      phonePattern: /^\+255[1-9]\d{8}$/,
      example: '+255123456789'
    },
    {
      code: 'KE',
      name: 'Kenya',
      phoneCode: '+254',
      flag: '🇰🇪',
      phonePattern: /^\+254[1-9]\d{8}$/,
      example: '+254123456789'
    },
    {
      code: 'UG',
      name: 'Ouganda',
      phoneCode: '+256',
      flag: '🇺🇬',
      phonePattern: /^\+256[1-9]\d{8}$/,
      example: '+256123456789'
    }
  ];
};

/**
 * Récupère un pays par son code
 */
export const getCountryByCode = async (code: string): Promise<Country | undefined> => {
  const countries = await fetchAllCountries();
  return countries.find(country => country.code === code);
};

/**
 * Récupère le pays par défaut (Burundi)
 */
export const getDefaultCountry = async (): Promise<Country> => {
  const burundi = await getCountryByCode('BI');
  if (burundi) {
    return burundi;
  }
  
  // Si le Burundi n'est pas trouvé, utiliser le premier pays de la liste
  const countries = await fetchAllCountries();
  return countries[0] || getFallbackCountries()[0];
};

/**
 * Formate un numéro de téléphone selon le pays
 */
export const formatPhoneNumber = (phoneNumber: string, country: Country): string => {
  // Supprimer tous les espaces et caractères non numériques sauf +
  let cleaned = phoneNumber.replace(/[^\d+]/g, '');
  
  // Si le numéro commence déjà par le code du pays, le retourner tel quel
  if (cleaned.startsWith(country.phoneCode)) {
    return cleaned;
  }
  
  // Si le numéro commence par 0, le remplacer par le code du pays
  if (cleaned.startsWith('0')) {
    cleaned = country.phoneCode + cleaned.substring(1);
  }
  
  // Si le numéro ne commence pas par +, ajouter le code du pays
  if (!cleaned.startsWith('+')) {
    cleaned = country.phoneCode + cleaned;
  }
  
  return cleaned;
};

/**
 * Valide un numéro de téléphone selon le pays
 */
export const validatePhoneNumber = (phoneNumber: string, country: Country): boolean => {
  const formatted = formatPhoneNumber(phoneNumber, country);
  return country.phonePattern.test(formatted);
};


