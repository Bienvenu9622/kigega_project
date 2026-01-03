import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface Currency {
  code: string;
  symbol: string;
  name: string;
}

export const CURRENCIES: Currency[] = [
  { code: 'FBU', symbol: 'FBU', name: 'Franc burundais' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'USD', symbol: '$', name: 'Dollar américain' },
  { code: 'RWF', symbol: 'RWF', name: 'Franc rwandais' },
  { code: 'KES', symbol: 'KES', name: 'Shilling kenyan' },
  { code: 'TZS', symbol: 'TZS', name: 'Shilling tanzanien' },
];

interface CurrencyContextType {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  formatAmount: (amount: number) => string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};

interface CurrencyProviderProps {
  children: ReactNode;
}

export const CurrencyProvider: React.FC<CurrencyProviderProps> = ({ children }) => {
  const [currency, setCurrencyState] = useState<Currency>(CURRENCIES[0]); // FBU par défaut

  useEffect(() => {
    // Charger la devise depuis localStorage
    const savedCurrency = localStorage.getItem('selected_currency');
    if (savedCurrency) {
      try {
        const parsed = JSON.parse(savedCurrency);
        const found = CURRENCIES.find(c => c.code === parsed.code);
        if (found) {
          setCurrencyState(found);
        }
      } catch (e) {
        // Ignorer les erreurs de parsing
      }
    }
  }, []);

  const setCurrency = (newCurrency: Currency) => {
    setCurrencyState(newCurrency);
    localStorage.setItem('selected_currency', JSON.stringify(newCurrency));
  };

  const formatAmount = (amount: number): string => {
    return `${amount.toFixed(2)} ${currency.symbol}`;
  };

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        setCurrency,
        formatAmount,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};

