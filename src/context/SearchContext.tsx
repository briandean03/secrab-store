import React, { createContext, useContext, useState, ReactNode } from 'react';
import { CategoryType, Part } from '../types';
import { fuzzySearchProductsByMnf, getPartNumberSuggestions } from '../utils/fuzzySearch';

export interface SearchState {
  selectedBrand: string;
  selectedModel: string;
  selectedEngine: string;
  searchTerm: string | null;
  mnfSearchTerm: string | null;
  currentPage: number;
  selectedCategory: number | undefined;
  availableBrands: CategoryType[];
  availableModels: CategoryType[];
  availableEngines: CategoryType[];
  products: Part[];
  totalProducts: number;
  totalPages: number;
  itemsPerPage: number;
  // change by: Brian - Added fuzzy search state management
  isFuzzySearchEnabled: boolean;
  searchSuggestions: string[];
  allProducts: Part[]; // Store all products for client-side fuzzy search
  filteredProducts: Part[]; // Store all filtered results for pagination
  isUsingFuzzyResults: boolean; // Track if currently showing fuzzy search results
}

interface SearchContextProps {
  searchState: SearchState;
  updateSearchState: (updates: Partial<SearchState>) => void;
  clearSearchState: () => void;
  restoreSearchState: (state: SearchState) => void;
  clearSelections: () => void;
  performFuzzySearch: (searchTerm: string, searchType: 'mnf') => void;
  getPartNumberSuggestions: (searchTerm: string) => string[];
  goToPage: (page: number) => void;
}

const defaultSearchState: SearchState = {
  selectedBrand: '',
  selectedModel: '',
  selectedEngine: '',
  searchTerm: null,
  mnfSearchTerm: null,
  currentPage: 1,
  selectedCategory: undefined,
  availableBrands: [],
  availableModels: [],
  availableEngines: [],
  products: [],
  totalProducts: 0,
  totalPages: 0,
  itemsPerPage: 20,
  isFuzzySearchEnabled: true, // Always enabled since toggle was removed
  searchSuggestions: [],
  allProducts: [],
  filteredProducts: [],
  isUsingFuzzyResults: false,
};

const SearchContext = createContext<SearchContextProps | undefined>(undefined);

interface SearchProviderProps {
  children: ReactNode;
}

export const SearchProvider: React.FC<SearchProviderProps> = ({ children }) => {
  const [searchState, setSearchState] = useState<SearchState>(defaultSearchState);

  const updateSearchState = (updates: Partial<SearchState>) => {
    console.log('SearchContext: updateSearchState called with:', updates);
    console.log('SearchContext: current state before update:', searchState);
    
    setSearchState(prev => {
      const newState = { ...prev, ...updates };
      console.log('SearchContext: new state after update:', newState);
      return newState;
    });
  };

  const clearSearchState = () => {
    setSearchState(defaultSearchState);
  };

  const restoreSearchState = (state: SearchState) => {
    setSearchState(state);
  };

  const clearSelections = () => {
    setSearchState(prev => ({
      ...prev,
      selectedBrand: '',
      selectedModel: '',
      selectedEngine: '',
      selectedCategory: undefined,
      availableModels: [],
      availableEngines: [],
      // Reset fuzzy search state when clearing selections
      isUsingFuzzyResults: false,
      filteredProducts: []
    }));
  };

  // change by: Brian - Added fuzzy search functionality for part numbers
  const performFuzzySearch = (searchTerm: string, searchType: 'mnf') => {
    if (!searchState.isFuzzySearchEnabled || searchType !== 'mnf') {
      return;
    }

    const productsToSearch = searchState.allProducts.length > 0 ? searchState.allProducts : searchState.products;
    
    const filteredProducts = fuzzySearchProductsByMnf(productsToSearch, searchTerm);
    
    // Calculate pagination for filtered results
    const totalPages = Math.ceil(filteredProducts.length / searchState.itemsPerPage);
    const startIndex = 0; // Start with first page
    const endIndex = Math.min(searchState.itemsPerPage, filteredProducts.length);
    const currentPageProducts = filteredProducts.slice(startIndex, endIndex);

    setSearchState(prev => ({
      ...prev,
      products: currentPageProducts,
      filteredProducts: filteredProducts, // Store all filtered results
      totalProducts: filteredProducts.length,
      totalPages: totalPages,
      currentPage: 1,
      mnfSearchTerm: searchTerm,
      isUsingFuzzyResults: true
    }));
  };



  const getPartNumberSuggestionsFunc = (searchTerm: string): string[] => {
    if (!searchState.isFuzzySearchEnabled) {
      return [];
    }
    
    const productsToSearch = searchState.allProducts.length > 0 ? searchState.allProducts : searchState.products;
    return getPartNumberSuggestions(productsToSearch, searchTerm);
  };

  // change by: Brian - Added smart pagination for fuzzy search results
  const goToPage = (page: number) => {
    if (searchState.isUsingFuzzyResults && searchState.filteredProducts.length > 0) {
      // Handle pagination for fuzzy search results
      const startIndex = (page - 1) * searchState.itemsPerPage;
      const endIndex = Math.min(startIndex + searchState.itemsPerPage, searchState.filteredProducts.length);
      const currentPageProducts = searchState.filteredProducts.slice(startIndex, endIndex);
      
      setSearchState(prev => ({
        ...prev,
        products: currentPageProducts,
        currentPage: page
      }));
    } else {
      // Handle regular pagination - just update the page number
      // The actual fetching should be handled by the component using this context
      setSearchState(prev => ({
        ...prev,
        currentPage: page
      }));
    }
  };

  const value = {
    searchState,
    updateSearchState,
    clearSearchState,
    restoreSearchState,
    clearSelections,
    performFuzzySearch,
    getPartNumberSuggestions: getPartNumberSuggestionsFunc,
    goToPage,
  };

  return (
    <SearchContext.Provider value={value}>
      {children}
    </SearchContext.Provider>
  );
};

export const useSearchContext = () => {
  const context = useContext(SearchContext);
  if (!context) {
    throw new Error('useSearchContext must be used within a SearchProvider');
  }
  return context;
};
