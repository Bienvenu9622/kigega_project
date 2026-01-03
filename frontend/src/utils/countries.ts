export interface Country {
  code: string;
  name: string;
  phoneCode: string;
  flag: string;
  phonePattern: RegExp;
  example: string;
}

export const COUNTRIES: Country[] = [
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
    code: 'CA',
    name: 'Canada',
    phoneCode: '+1',
    flag: '🇨🇦',
    phonePattern: /^\+1[2-9]\d{9}$/,
    example: '+11234567890'
  },
  {
    code: 'US',
    name: 'États-Unis',
    phoneCode: '+1',
    flag: '🇺🇸',
    phonePattern: /^\+1[2-9]\d{9}$/,
    example: '+11234567890'
  },
  {
    code: 'GB',
    name: 'Royaume-Uni',
    phoneCode: '+44',
    flag: '🇬🇧',
    phonePattern: /^\+44[1-9]\d{9,10}$/,
    example: '+441234567890'
  },
  {
    code: 'DE',
    name: 'Allemagne',
    phoneCode: '+49',
    flag: '🇩🇪',
    phonePattern: /^\+49[1-9]\d{9,10}$/,
    example: '+491234567890'
  },
  {
    code: 'IT',
    name: 'Italie',
    phoneCode: '+39',
    flag: '🇮🇹',
    phonePattern: /^\+39[1-9]\d{8,9}$/,
    example: '+39123456789'
  },
  {
    code: 'ES',
    name: 'Espagne',
    phoneCode: '+34',
    flag: '🇪🇸',
    phonePattern: /^\+34[6-9]\d{8}$/,
    example: '+34612345678'
  },
  {
    code: 'PT',
    name: 'Portugal',
    phoneCode: '+351',
    flag: '🇵🇹',
    phonePattern: /^\+351[1-9]\d{8}$/,
    example: '+351123456789'
  },
  {
    code: 'NL',
    name: 'Pays-Bas',
    phoneCode: '+31',
    flag: '🇳🇱',
    phonePattern: /^\+31[1-9]\d{8}$/,
    example: '+31123456789'
  },
  {
    code: 'AT',
    name: 'Autriche',
    phoneCode: '+43',
    flag: '🇦🇹',
    phonePattern: /^\+43[1-9]\d{9,10}$/,
    example: '+431234567890'
  },
  {
    code: 'SE',
    name: 'Suède',
    phoneCode: '+46',
    flag: '🇸🇪',
    phonePattern: /^\+46[1-9]\d{8,9}$/,
    example: '+46123456789'
  },
  {
    code: 'NO',
    name: 'Norvège',
    phoneCode: '+47',
    flag: '🇳🇴',
    phonePattern: /^\+47[2-9]\d{7}$/,
    example: '+4712345678'
  },
  {
    code: 'DK',
    name: 'Danemark',
    phoneCode: '+45',
    flag: '🇩🇰',
    phonePattern: /^\+45[2-9]\d{7}$/,
    example: '+4512345678'
  },
  {
    code: 'PL',
    name: 'Pologne',
    phoneCode: '+48',
    flag: '🇵🇱',
    phonePattern: /^\+48[1-9]\d{8}$/,
    example: '+48123456789'
  },
  {
    code: 'CZ',
    name: 'République tchèque',
    phoneCode: '+420',
    flag: '🇨🇿',
    phonePattern: /^\+420[1-9]\d{8}$/,
    example: '+420123456789'
  },
  {
    code: 'GR',
    name: 'Grèce',
    phoneCode: '+30',
    flag: '🇬🇷',
    phonePattern: /^\+30[1-9]\d{9}$/,
    example: '+301234567890'
  },
  {
    code: 'IE',
    name: 'Irlande',
    phoneCode: '+353',
    flag: '🇮🇪',
    phonePattern: /^\+353[1-9]\d{8}$/,
    example: '+353123456789'
  },
  {
    code: 'FI',
    name: 'Finlande',
    phoneCode: '+358',
    flag: '🇫🇮',
    phonePattern: /^\+358[1-9]\d{8,9}$/,
    example: '+358123456789'
  },
  {
    code: 'BR',
    name: 'Brésil',
    phoneCode: '+55',
    flag: '🇧🇷',
    phonePattern: /^\+55[1-9]\d{10}$/,
    example: '+551234567890'
  },
  {
    code: 'MX',
    name: 'Mexique',
    phoneCode: '+52',
    flag: '🇲🇽',
    phonePattern: /^\+52[1-9]\d{9,10}$/,
    example: '+521234567890'
  },
  {
    code: 'AR',
    name: 'Argentine',
    phoneCode: '+54',
    flag: '🇦🇷',
    phonePattern: /^\+54[1-9]\d{9,10}$/,
    example: '+541234567890'
  },
  {
    code: 'CN',
    name: 'Chine',
    phoneCode: '+86',
    flag: '🇨🇳',
    phonePattern: /^\+86[1-9]\d{9,10}$/,
    example: '+861234567890'
  },
  {
    code: 'JP',
    name: 'Japon',
    phoneCode: '+81',
    flag: '🇯🇵',
    phonePattern: /^\+81[1-9]\d{9,10}$/,
    example: '+811234567890'
  },
  {
    code: 'KR',
    name: 'Corée du Sud',
    phoneCode: '+82',
    flag: '🇰🇷',
    phonePattern: /^\+82[1-9]\d{8,9}$/,
    example: '+82123456789'
  },
  {
    code: 'IN',
    name: 'Inde',
    phoneCode: '+91',
    flag: '🇮🇳',
    phonePattern: /^\+91[6-9]\d{9}$/,
    example: '+911234567890'
  },
  {
    code: 'AU',
    name: 'Australie',
    phoneCode: '+61',
    flag: '🇦🇺',
    phonePattern: /^\+61[2-9]\d{8}$/,
    example: '+61212345678'
  },
  {
    code: 'NZ',
    name: 'Nouvelle-Zélande',
    phoneCode: '+64',
    flag: '🇳🇿',
    phonePattern: /^\+64[2-9]\d{8}$/,
    example: '+64212345678'
  },
  {
    code: 'ZA',
    name: 'Afrique du Sud',
    phoneCode: '+27',
    flag: '🇿🇦',
    phonePattern: /^\+27[1-9]\d{8,9}$/,
    example: '+27123456789'
  },
  {
    code: 'EG',
    name: 'Égypte',
    phoneCode: '+20',
    flag: '🇪🇬',
    phonePattern: /^\+20[1-9]\d{9}$/,
    example: '+201234567890'
  },
  {
    code: 'MA',
    name: 'Maroc',
    phoneCode: '+212',
    flag: '🇲🇦',
    phonePattern: /^\+212[5-9]\d{8}$/,
    example: '+212612345678'
  },
  {
    code: 'TN',
    name: 'Tunisie',
    phoneCode: '+216',
    flag: '🇹🇳',
    phonePattern: /^\+216[1-9]\d{7}$/,
    example: '+21612345678'
  },
  {
    code: 'DZ',
    name: 'Algérie',
    phoneCode: '+213',
    flag: '🇩🇿',
    phonePattern: /^\+213[5-9]\d{8}$/,
    example: '+213612345678'
  },
  {
    code: 'SN',
    name: 'Sénégal',
    phoneCode: '+221',
    flag: '🇸🇳',
    phonePattern: /^\+221[7-9]\d{8}$/,
    example: '+221712345678'
  },
  {
    code: 'CI',
    name: 'Côte d\'Ivoire',
    phoneCode: '+225',
    flag: '🇨🇮',
    phonePattern: /^\+225[0-9]\d{8}$/,
    example: '+225012345678'
  },
  {
    code: 'CM',
    name: 'Cameroun',
    phoneCode: '+237',
    flag: '🇨🇲',
    phonePattern: /^\+237[6-9]\d{8}$/,
    example: '+237612345678'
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
    code: 'RW',
    name: 'Rwanda',
    phoneCode: '+250',
    flag: '🇷🇼',
    phonePattern: /^\+250[7-9]\d{8}$/,
    example: '+250712345678'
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
    code: 'NG',
    name: 'Nigeria',
    phoneCode: '+234',
    flag: '🇳🇬',
    phonePattern: /^\+234[1-9]\d{9}$/,
    example: '+2341234567890'
  },
  {
    code: 'GH',
    name: 'Ghana',
    phoneCode: '+233',
    flag: '🇬🇭',
    phonePattern: /^\+233[2-9]\d{8}$/,
    example: '+233123456789'
  },
  {
    code: 'TG',
    name: 'Togo',
    phoneCode: '+228',
    flag: '🇹🇬',
    phonePattern: /^\+228[9]\d{7}$/,
    example: '+22891234567'
  },
  {
    code: 'BJ',
    name: 'Bénin',
    phoneCode: '+229',
    flag: '🇧🇯',
    phonePattern: /^\+229[6-9]\d{7}$/,
    example: '+22961234567'
  },
  {
    code: 'BF',
    name: 'Burkina Faso',
    phoneCode: '+226',
    flag: '🇧🇫',
    phonePattern: /^\+226[6-9]\d{7}$/,
    example: '+22661234567'
  },
  {
    code: 'ML',
    name: 'Mali',
    phoneCode: '+223',
    flag: '🇲🇱',
    phonePattern: /^\+223[6-9]\d{7}$/,
    example: '+22361234567'
  },
  {
    code: 'NE',
    name: 'Niger',
    phoneCode: '+227',
    flag: '🇳🇪',
    phonePattern: /^\+227[9]\d{7}$/,
    example: '+22791234567'
  },
  {
    code: 'TD',
    name: 'Tchad',
    phoneCode: '+235',
    flag: '🇹🇩',
    phonePattern: /^\+235[6-9]\d{7}$/,
    example: '+23561234567'
  }
];

// Fonction pour trouver un pays par son code
export const getCountryByCode = (code: string): Country | undefined => {
  return COUNTRIES.find(country => country.code === code);
};

// Fonction pour trouver un pays par son code téléphonique
export const getCountryByPhoneCode = (phoneCode: string): Country | undefined => {
  return COUNTRIES.find(country => country.phoneCode === phoneCode);
};

// Fonction pour formater un numéro selon le pays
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

// Fonction pour valider un numéro selon le pays
export const validatePhoneNumber = (phoneNumber: string, country: Country): boolean => {
  const formatted = formatPhoneNumber(phoneNumber, country);
  return country.phonePattern.test(formatted);
};

// Fonction pour obtenir le pays par défaut (Burundi)
export const getDefaultCountry = (): Country => {
  // Par défaut, retourner le Burundi
  const burundi = getCountryByCode('BI');
  if (burundi) {
    return burundi;
  }
  
  // Si le Burundi n'est pas trouvé, retourner le premier pays de la liste
  return COUNTRIES[0];
};

