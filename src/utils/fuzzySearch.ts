// change by: Brian - Complete fuzzy search implementation for part numbers only
import Fuse, { FuseResult, IFuseOptions, Expression } from 'fuse.js';
import { Part } from '../types';

// Fuzzy search is only used for part numbers - removed part name fuzzy search configuration

// Configuration for MNF/Part Number search (optimized for part numbers)
export const mnfFuzzySearchOptions = {
  includeScore: true,
  includeMatches: true,
  threshold: 0.4, // More lenient for part number variations
  location: 0,
  distance: 100,
  maxPatternLength: 50, // Longer for part numbers
  minMatchCharLength: 1,
  // Use exact substring matching for better part number results
  useExtendedSearch: true,
  keys: [
    {
      name: 'mnfId',
      weight: 0.4
    },
    {
      name: 'sku',
      weight: 0.3
    },
    {
      name: 'manufacturerNumber',
      weight: 0.2
    },
    {
      name: 'name',
      weight: 0.05 // Secondary search in product name
    },
    {
      name: 'productDescription',
      weight: 0.05 // Tertiary search in description
    }
  ]
};

// Removed fuzzy search for product names - only keeping part number fuzzy search

/**
 * Preprocesses part numbers for better matching
 * Creates multiple variations to improve search success
 */
const preprocessPartNumber = (partNumber: string): string[] => {
  if (!partNumber) return [''];

  const cleaned = partNumber.trim();
  const noSeparators = cleaned.replace(/[-_\s]/g, '');

  // Using a Set to automatically handle uniqueness
  const variations = new Set<string>();

  // Add base variations
  variations.add(cleaned);
  variations.add(cleaned.toUpperCase());
  variations.add(cleaned.toLowerCase());

  // Add variations without separators if they are different
  if (noSeparators !== cleaned) {
    variations.add(noSeparators);
    variations.add(noSeparators.toUpperCase());
    variations.add(noSeparators.toLowerCase());
  }

  return Array.from(variations);
};

/**
 * Extracts MNF_ID from meta_data array
 */
const extractMnfId = (product: Part): string => {
  if (product.mnfId) return product.mnfId;
  
  // Look for MNF_ID in meta_data
  const mnfMeta = product.meta_data?.find(meta => 
    meta.key === 'MNF_ID' || meta.key === 'mnf_id' || meta.key === 'MNF ID'
  );
  
  return mnfMeta?.value || '';
};

/**
 * Performs fuzzy search on products by MNF ID / Part Number
 */
export const fuzzySearchProductsByMnf = (products: Part[], searchTerm: string): Part[] => {
  if (!searchTerm.trim()) {
    return products;
  }

  console.log(`Fuzzy search: Searching for "${searchTerm}" in ${products.length} products`);

  const options: IFuseOptions<Part> = {
    ...mnfFuzzySearchOptions,
    threshold: 0.3,
    useExtendedSearch: true,
    keys: [
      { name: 'mnfId', weight: 0.5 },
      { name: 'sku', weight: 0.4 },
      { name: 'name', weight: 0.1 },
    ],
  };

  const productsWithMnfId = products.map(p => ({ ...p, mnfId: extractMnfId(p) }));

  const fuse = new Fuse(productsWithMnfId, options);

  const searchVariations = preprocessPartNumber(searchTerm);
  let results: FuseResult<Part>[] = [];

  // 1. Try for an exact match first
  const exactOrClauses: Expression[] = [];
  searchVariations.forEach(term => {
    exactOrClauses.push({ mnfId: `=${term}` });
    exactOrClauses.push({ sku: `=${term}` });
  });
  results = fuse.search({ $or: exactOrClauses });

  // 2. If no exact match, perform a fuzzy search
  if (results.length === 0) {
    console.log("No exact match found, trying fuzzy search.");
    const fuzzyOrClauses: Expression[] = [];
    searchVariations.forEach(term => {
      fuzzyOrClauses.push({ mnfId: term });
      fuzzyOrClauses.push({ sku: term });
      fuzzyOrClauses.push({ name: term });
    });
    results = fuse.search({ $or: fuzzyOrClauses });
  }

  const uniqueResults = new Map<number, FuseResult<Part>>();
  results.forEach(result => {
    const existing = uniqueResults.get(result.item.id);
    if (!existing || (result.score ?? 1) < (existing.score ?? 1)) {
      uniqueResults.set(result.item.id, result);
    }
  });

  const finalResults = Array.from(uniqueResults.values());

  // Custom sort to prioritize exact matches, ignoring case and whitespace
  finalResults.sort((a, b) => {
    const cleanedSearchTerm = searchTerm.trim().toLowerCase();
    const aIsExact = (a.item.sku?.trim().toLowerCase() === cleanedSearchTerm) || 
                     (a.item.mnfId?.trim().toLowerCase() === cleanedSearchTerm);
    const bIsExact = (b.item.sku?.trim().toLowerCase() === cleanedSearchTerm) || 
                     (b.item.mnfId?.trim().toLowerCase() === cleanedSearchTerm);

    if (aIsExact && !bIsExact) return -1; // a comes first
    if (!aIsExact && bIsExact) return 1;  // b comes first

    // If both are exact or both are not, sort by score
    return (a.score ?? 1) - (b.score ?? 1);
  });

  console.log(`Fuzzy search: Found ${finalResults.length} unique results`);

  return finalResults.map(result => result.item);
};

/**
 * Performs fuzzy search on categories (brands, models, engines)
 */
export const fuzzySearchCategories = (categories: any[], searchTerm: string) => {
  if (!searchTerm.trim()) {
    return categories;
  }

  const fuse = new Fuse(categories, {
    includeScore: true,
    threshold: 0.3,
    keys: ['label', 'name']
  });

  const results = fuse.search(searchTerm);
  return results.map(result => result.item);
};

/**
 * Highlights matching text in search results
 */
export const highlightMatches = (text: string, matches: any[]): string => {
  if (!matches || matches.length === 0) {
    return text;
  }

  let highlightedText = text;
  const sortedMatches = matches.sort((a: any, b: any) => b.indices[0][0] - a.indices[0][0]);

  sortedMatches.forEach(match => {
    match.indices.forEach(([start, end]: [number, number]) => {
      const before = highlightedText.slice(0, start);
      const highlighted = highlightedText.slice(start, end + 1);
      const after = highlightedText.slice(end + 1);
      highlightedText = `${before}<mark class="bg-yellow-200 dark:bg-yellow-600">${highlighted}</mark>${after}`;
    });
  });

  return highlightedText;
};

/**
 * Gets part number suggestions based on partial input
 */
export const getPartNumberSuggestions = (products: Part[], searchTerm: string, limit: number = 5): string[] => {
  if (!searchTerm.trim() || searchTerm.length < 1) {
    return [];
  }

  const options: IFuseOptions<Part> = {
    threshold: 0.3,
    keys: ['mnfId', 'sku'],
  };

  const productsWithMnfId = products.map(p => ({ ...p, mnfId: extractMnfId(p) }));
  const fuse = new Fuse(productsWithMnfId, options);

  const results = fuse.search(searchTerm);

  const suggestions = new Set<string>();
  results.slice(0, limit * 2).forEach(result => {
    const item = result.item;
    if (item.mnfId) suggestions.add(item.mnfId);
    if (item.sku) suggestions.add(item.sku);
  });

  return Array.from(suggestions).slice(0, limit);
};
