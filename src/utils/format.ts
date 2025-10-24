import { useCurrency } from '../context/CurrencyContext';
import { convertCurrency, formatCurrencyValue } from './currency';

// Takes a price in AED and converts it to whatever currency the user picked
export function formatCurrency(amountUSD: number): string {
  const { currentCurrency } = useCurrency();
  const convertedAmount = convertCurrency(amountUSD, 'AED', currentCurrency.code);
  return formatCurrencyValue(convertedAmount, currentCurrency.code);
}

// Old version 
// export function formatCurrency(amountUSD: number): string {
//   const { currentCurrency } = useCurrency();
//   // const convertedAmount = convertCurrency(amountUSD, 'USD', currentCurrency.code);
//   return formatCurrencyValue(amountUSD, currentCurrency.code);
//   // return Number(amountUSD)?.toFixed(2);
// }

// Some APIs send prices in weird formats 
// This will fix those edge cases so we don't show 70,000 when it should be 700
export function normalizePrice(value: any): number {
  const numericValue = Number(value);
  if (!isFinite(numericValue) || isNaN(numericValue)) return 0;

  // If the number looks suspiciously large, divide by 100
  // This catches prices that are probably in cents/minor units
  if (numericValue >= 1000000) return numericValue / 100;
  if (numericValue >= 100000) return numericValue / 100;
  if (numericValue >= 10000) return numericValue / 100;

  return numericValue;
}