import React, { useState, useEffect } from 'react';
import { LuSearch } from 'react-icons/lu';
import { useProductContext } from '../../context/ProductContext';
import { useSearchContext } from '../../context/SearchContext';
import { fetchCategories, fetchSubCategories, fetchSubSubCategories } from '../../services/api/categories';
import { triggerSearchComplete } from '../PartRequestPopup';
import { CategoryType, Part } from '../../types';

interface Props {}

export default function SearchFilters({}: Props) {
  const { loading: isLoading, setLoading, fetchProducts, fetchProductsByMnf, totalPages, totalProducts, products, fetchAllProducts } = useProductContext() as any;
  const { searchState, updateSearchState, clearSelections, performFuzzySearch, getPartNumberSuggestions } = useSearchContext();

  // Available options now come from SearchContext
  const [isVinSearch] = useState(false);
  const [localSearchTerm, setLocalSearchTerm] = useState('');
  const [localMnfSearchTerm, setLocalMnfSearchTerm] = useState('');
  const [isLoadingModels] = useState(false);
  const [isLoadingEngines] = useState(false);
  const [isSearchingName, setIsSearchingName] = useState(false);
  const [isSearchingMnf, setIsSearchingMnf] = useState(false);
  const [showMnfSuggestions, setShowMnfSuggestions] = useState(false);
  const [mnfSuggestions, setMnfSuggestions] = useState<string[]>([]);
  const searchTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  // Use values from context
  const { selectedBrand, selectedModel, selectedEngine, searchTerm, mnfSearchTerm, availableBrands, availableModels, availableEngines, itemsPerPage, isFuzzySearchEnabled } = searchState;

  // Initialize local state from context when component mounts or context changes
  useEffect(() => {
    setLocalSearchTerm(searchTerm || '');
    setLocalMnfSearchTerm(mnfSearchTerm || '');
  }, [searchTerm, mnfSearchTerm]);

  // keep product data mirrored in SearchContext
  useEffect(() => {
    updateSearchState({ products: products as Part[], totalPages, totalProducts });
  }, [products, totalPages, totalProducts]);

  // Load subcategories when brand is selected
  // useEffect(() => {
  //   if (isClearingSelections) return;
  //   if (selectedBrand) {
  //     setIsLoadingModels(true);
  //     fetchSubCategories(Number(selectedBrand))
  //       .then((models) => {
  //         updateSearchState({ availableModels: models, availableEngines: [] });
  //       })
  //       .finally(() => {
  //         setIsLoadingModels(false);
  //       });
  //   } else {
  //     updateSearchState({ availableModels: [], availableEngines: [] });
  //   }
  // }, [selectedBrand, isClearingSelections]);

  // Load sub-subcategories when model is selected
  // useEffect(() => {
  //   if (isClearingSelections) return;
  //   if (selectedModel) {
  //     setIsLoadingEngines(true);
  //     fetchSubSubCategories(Number(selectedModel))
  //       .then((engines) => {
  //         updateSearchState({ availableEngines: engines });
  //       })
  //       .finally(() => {
  //         setIsLoadingEngines(false);
  //       });
  //   } else {
  //     updateSearchState({ availableEngines: [] });
  //   }
  // }, [selectedModel, isClearingSelections]);

  // Debug: Log context state changes
  // useEffect(() => {
  //   console.log('SearchFilters: Context state changed:', {
  //     selectedBrand,
  //     selectedModel,
  //     selectedEngine,
  //     searchTerm,
  //     mnfSearchTerm
  //   });
  // }, [selectedBrand, selectedModel, selectedEngine, searchTerm, mnfSearchTerm]);

  // Debug: Log when selections actually change
  // useEffect(() => {
  //   console.log('�� Selections changed:', {
  //     selectedBrand,
  //     selectedModel,
  //     selectedEngine,
  //     searchTerm,
  //     mnfSearchTerm
  //   });
  // }, [selectedBrand, selectedModel, selectedEngine, searchTerm, mnfSearchTerm]);

  // Fetch categories on mount
  useEffect(() => {
    const loadInitialData = async () => {
      console.log("hello_01")
      try {
        const categoriesResult = await fetchCategories();
        updateSearchState({ availableBrands: categoriesResult });
      } catch (error) {
        console.error('Error loading initial data:', error);
      }
    };

    if(availableBrands.length == 0){
      
      loadInitialData();
    }

   console.log("hello_04",availableBrands)
  }, []);

  const handleBrandChange = (brand: string) => {
    console.log("hello_05")
    if (isVinSearch) return;
    
    console.log('handleBrandChange called with:', brand);
    
    // Always reset Model and Engine when any Brand is selected
    // This ensures clean state for new selections
    updateSearchState({ availableModels: [], availableEngines: [] });
    
    // Update context state immediately with new values
    updateSearchState({
      selectedBrand: brand,
      selectedModel: '',
      selectedEngine: '',
      searchTerm: null,
      mnfSearchTerm: null,
      currentPage: 1,
      selectedCategory: Number(brand),
      // Reset product data to avoid showing stale items; fetch will repopulate
      products: [],
      totalPages: 0,
      totalProducts: 0,
      // Reset fuzzy search state when changing categories
      isUsingFuzzyResults: false,
      filteredProducts: []
    });

    // Proactively fetch models for the selected brand to avoid race conditions
    fetchSubCategories(Number(brand)).then((models) => {
      updateSearchState({ availableModels: models, availableEngines: [] });
    });
    
    console.log('Brand selection updated to:', brand);
  };

  const handleModelChange = (model: string) => {
    if (isVinSearch) return;
    
    console.log('handleModelChange called with:', model);
    
    // Always reset Engine when any Model is selected
    // This ensures clean state for new selections
    updateSearchState({ availableEngines: [] });
    
    // Update context state immediately with new values
    updateSearchState({
      selectedModel: model,
      selectedEngine: '',
      searchTerm: null,
      mnfSearchTerm: null,
      currentPage: 1,
      selectedCategory: Number(model),
      // Reset fuzzy search state when changing categories
      isUsingFuzzyResults: false,
      filteredProducts: []
    });

    // Proactively fetch engines for the selected model to avoid race conditions
    fetchSubSubCategories(Number(model)).then((engines) => {
      updateSearchState({ availableEngines: engines });
    });
    
    console.log('Model selection updated to:', model);
  };

  const handleEngineChange = (engine: string) => {
    if (isVinSearch) return;
    
    console.log('handleEngineChange called with:', engine);
    
    // Update context state immediately with new values
    updateSearchState({
      selectedEngine: engine,
      searchTerm: null,
      mnfSearchTerm: null,
      currentPage: 1,
      selectedCategory: Number(engine),
      // Reset fuzzy search state when changing categories
      isUsingFuzzyResults: false,
      filteredProducts: []
    });
    
    console.log('Engine selection updated to:', engine);
  };

  // Handle brand selection and fetch products
  useEffect(() => {
    if (selectedBrand && !mnfSearchTerm && !searchTerm) {
      console.log('Fetching products for brand:', selectedBrand);
      if (Number(selectedBrand) === 27) {
        fetchProducts(1, itemsPerPage);
      } else {
        fetchProducts(1, itemsPerPage, Number(selectedBrand));
      }
    }
  }, [selectedBrand, mnfSearchTerm, searchTerm, fetchProducts, itemsPerPage]);

  // Handle model selection and fetch products
  useEffect(() => {
    if (selectedModel && !mnfSearchTerm && !searchTerm) {
      console.log('Fetching products for model:', selectedModel);
      fetchProducts(1, itemsPerPage, Number(selectedModel));
    }
  }, [selectedModel, mnfSearchTerm, searchTerm, fetchProducts, itemsPerPage]);

  // Handle engine selection and fetch products
  useEffect(() => {
    if (selectedEngine && !mnfSearchTerm && !searchTerm) {
      console.log('Fetching products for engine:', selectedEngine);
      fetchProducts(1, itemsPerPage, Number(selectedEngine));
    }
  }, [selectedEngine, mnfSearchTerm, searchTerm, fetchProducts, itemsPerPage]);

  const handleMnfSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setLocalMnfSearchTerm(value);

    if (!value.trim()) {
      setShowMnfSuggestions(false);
      setMnfSuggestions([]);
    } else {
      // Show part number suggestions for fuzzy search
      if (isFuzzySearchEnabled && value.length >= 1) {
        const newSuggestions = getPartNumberSuggestions(value);
        setMnfSuggestions(newSuggestions);
        setShowMnfSuggestions(newSuggestions.length > 0);
      }
    }
  };

  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setLocalSearchTerm(value);

    if (!value.trim()) {
      // When clearing search, reset fuzzy search state and refetch using current selectedCategory (if any)
      updateSearchState({
        searchTerm: null,
        isUsingFuzzyResults: false,
        filteredProducts: []
      });
      fetchProducts(1, itemsPerPage, searchState.selectedCategory);
    } else {
      // Do not auto-search while typing; only search on button click or Enter
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    }
  };

  const handleSearch = async (term?: string) => {
    const termToUse = (term ?? localSearchTerm) || '';
    if (termToUse.trim()) {
      setIsSearchingName(true);
      setLoading(true);
      
      // Always use regular search for part names (no fuzzy search)
      // Reset fuzzy search state when doing regular search
      updateSearchState({
        searchTerm: termToUse,
        currentPage: 1,
        isUsingFuzzyResults: false,
        filteredProducts: []
      });
      try {
        await fetchProducts(1, itemsPerPage, searchState.selectedCategory, undefined, termToUse);
        triggerSearchComplete();
      } catch (error) {
        console.error('Error during search:', error);
      } finally {
        setLoading(false);
        setIsSearchingName(false);
      }
    }
  };

  const handleMnfSearch = async () => {
    if (localMnfSearchTerm?.trim()) {
      setIsSearchingMnf(true);
      setLoading(true);
      
      // Use fuzzy search if enabled, otherwise use regular search
      if (isFuzzySearchEnabled) {
        try {
          // Fetch all products for fuzzy search if not already stored
          if (searchState.allProducts.length === 0) {
            console.log('Fetching all products for fuzzy search...');
            // Show a message to user that we're loading all products
            setLoading(true);
            const allProducts = await fetchAllProducts();
            console.log(`Loaded ${allProducts.length} products for fuzzy search`);
            updateSearchState({ allProducts: allProducts });
          }
          performFuzzySearch(localMnfSearchTerm, 'mnf');
          triggerSearchComplete();
        } catch (error) {
          console.error('Error during fuzzy search:', error);
        } finally {
          setLoading(false);
          setIsSearchingMnf(false);
        }
      } else {
        clearSelections();
        updateSearchState({
          mnfSearchTerm: localMnfSearchTerm,
          searchTerm: null,
          currentPage: 1,
          selectedCategory: undefined,
          isUsingFuzzyResults: false,
          filteredProducts: []
        });
        try {
          await fetchProductsByMnf(localMnfSearchTerm);
          triggerSearchComplete();
        } catch (error) {
          console.error('Error during search:', error);
        } finally {
          setLoading(false);
          setIsSearchingMnf(false);
        }
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
      const currentValue = (e.currentTarget as HTMLInputElement).value;
      setLocalSearchTerm(currentValue);
      handleSearch(currentValue);
    }
  };
  console.log('product-details_page',selectedBrand, selectedModel, selectedEngine, searchTerm,mnfSearchTerm, availableBrands, availableModels, availableEngines)
  return (
    <div className="bg-[#40E0D0]/5 dark:bg-[#40E0D0]/10 rounded-xl shadow-sm p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Search Filters</h3>
      </div>
      
      <div className='flex flex-row gap-4'>
        <div className='flex-1'>
          <label className="block text-sm font-medium text-gray-700 dark:text-white mb-1">
            Search by Part Number
          </label>
          <div className="flex space-x-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={localMnfSearchTerm || ''}
                onChange={handleMnfSearchInputChange}
                onFocus={() => {
                  if (isFuzzySearchEnabled && localMnfSearchTerm.length >= 1) {
                    setShowMnfSuggestions(mnfSuggestions.length > 0);
                  }
                }}
                onBlur={() => {
                  // Delay hiding suggestions to allow clicking on them
                  setTimeout(() => setShowMnfSuggestions(false), 200);
                }}
                placeholder="Enter part number or sku"
                className="pl-10 pr-4 py-2 w-full rounded-md metallic-input text-gray-700 dark:text-white"
              />
              <LuSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              
              {/* Part Number Suggestions Dropdown */}
              {showMnfSuggestions && mnfSuggestions.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-md shadow-lg max-h-48 overflow-y-auto">
                  {mnfSuggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setLocalMnfSearchTerm(suggestion);
                        setShowMnfSuggestions(false);
                        handleMnfSearch();
                      }}
                      className="w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm font-mono"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              onClick={handleMnfSearch}
              disabled={!localMnfSearchTerm?.trim() || isLoading || isSearchingMnf}
              className="px-3 py-1.5 text-sm bg-[#40E0D0] text-white rounded-md hover:bg-[#20B2AA] disabled:opacity-50 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center min-w-[100px]"
            >
              {isSearchingMnf ? (
                <span className="inline-flex items-center gap-2">
                  <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                  {isFuzzySearchEnabled && searchState.allProducts.length === 0 ? 'Loading...' : 'Searching'}
                </span>
              ) : (
                'Search'
              )}
            </button>
          </div>
        </div>
        <div className='flex-1'>
          <label className="block text-sm font-medium text-gray-700 dark:text-white mb-1">
            Search by part name
          </label>
          <div className="flex space-x-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={localSearchTerm || ''}
                onChange={handleSearchInputChange}
                onKeyDown={handleKeyDown}
                placeholder="Enter part name"
                className="pl-10 pr-4 py-2 w-full rounded-md metallic-input text-gray-700 dark:text-white"
              />
              <LuSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            </div>
            {localSearchTerm && (
              <button
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                onClick={() => {
                  setLocalSearchTerm('');
                  updateSearchState({ 
                    searchTerm: null,
                    isUsingFuzzyResults: false,
                    filteredProducts: []
                  });
                  fetchProducts(1, itemsPerPage, searchState.selectedCategory);
                }}
              >
                <span className="sr-only">Clear search</span>
                ×
              </button>
            )}
            <button
              onClick={() => handleSearch(localSearchTerm)}
              disabled={!localSearchTerm?.trim() || isLoading || isSearchingName}
              className="px-3 py-1.5 text-sm bg-[#40E0D0] text-white rounded-md hover:bg-[#20B2AA] disabled:opacity-50 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center min-w-[72px]"
            >
              {isSearchingName ? (
                <span className="inline-flex items-center gap-2">
                  <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                  Searching
                </span>
              ) : (
                'Search'
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Manual Selection */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Brand
          </label>
          <div className="relative">
            <select
              value={selectedBrand || ''}
              onChange={(e) => handleBrandChange(e.target.value)}
              disabled={isVinSearch || isLoadingModels || availableBrands.length === 0}
              className="w-full rounded-md metallic-input disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="">Select Brand</option>
              {availableBrands.map((brand: CategoryType) => (
                <option key={brand.value} value={String(brand.value)}>
                  {brand.label}
                </option>
              ))}
            </select>
            {isLoadingModels && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#40E0D0]"></div>
              </div>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Model
          </label>
          <div className="relative">
            <select
              key={`model-${selectedBrand || 'none'}`}
              value={selectedModel || ''}
              onChange={(e) => handleModelChange(e.target.value)}
              disabled={!selectedBrand || isVinSearch || isLoadingModels || isLoadingEngines || availableModels.length === 0}
              className="w-full rounded-md metallic-input disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="">Select Model</option>
              {availableModels.map((model: CategoryType) => (
                <option key={model.value} value={String(model.value)}>
                  {model.label}
                </option>
              ))}
            </select>
            {(isLoadingModels || isLoadingEngines) && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#40E0D0]"></div>
              </div>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Engine
          </label>
          <div className="relative">
            <select
              key={`engine-${selectedModel || 'none'}`}
              value={selectedEngine || ''}
              onChange={(e) => handleEngineChange(e.target.value)}
              disabled={!selectedModel || isVinSearch || isLoadingEngines || availableEngines.length === 0}
              className="w-full rounded-md metallic-input disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="">Select Engine</option>
              {availableEngines.map((engine: CategoryType) => {
                return (
                  <option key={engine.value} value={String(engine.value)}>
                    {engine.label}
                  </option>
                );
              })}
            </select>
            {isLoadingEngines && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#40E0D0]"></div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}