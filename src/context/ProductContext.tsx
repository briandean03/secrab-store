import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import axios from 'axios';
import { Part, SearchFilters } from '../types';
import { filterPartsBySku } from '../utils/api';

interface ProductContextProps {
  products: Part[];
  totalProducts: number;
  totalPages: number;
  loading: boolean;
  error: Error | null;
  setLoading: (loading: boolean) => void;
  fetchProducts: (page: number, perPage: number, category?: number, tag?: string, search?: string) => Promise<void>;
  fetchProductsByMnf: (mnf: string) => Promise<void>;
  // change by: Brian - Added method to fetch all products for fuzzy search
  fetchAllProducts: () => Promise<Part[]>;
}

const ProductContext = createContext<ProductContextProps | undefined>(undefined);

interface ProductProviderProps {
  children: ReactNode;
}

export const ProductProvider: React.FC<ProductProviderProps> = ({ children }) => {
  const [products, setProducts] = useState<Part[]>([]);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [totalProducts, setTotalProducts] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchProducts = useCallback(async (
    page: number = 1,
    perPage: number = 20,
    category?: number,
    tag?: string,
    search?: string
  ) => {
    setLoading(true);
    setError(null);

    try {
      const params: Record<string, any> = {
        page,
        per_page: perPage,
        min_price: 0.01,
        _timestamp: Date.now()
      };

      if (category) {
        params.category = category;
      }

      if (tag) {
        params.tag = tag;
      }

      if (search) {
        params.search = search;
        params.meta_key = 'MNF_ID';
        params.meta_value = search;
        params.meta_compare = 'LIKE';
      }

      const response = await axios.get(`${import.meta.env.VITE_API_URL}/products`, {
        headers: {
          'Authorization': `Basic ${import.meta.env.VITE_WOOCOMMERCE_API_KEY}`,
          'Content-Type': 'application/json'
        },
        params
      });

      const totalItems = parseInt(response.headers['x-wp-total'], 10);
      const totalPages = Math.ceil(totalItems / perPage);

      const productsWithDetails = response.data.map((product: Part) => {
        const parser = new DOMParser();
        const doc = parser.parseFromString(product.short_description || '', 'text/html');

        function getTextContent(label: string) {
          const element = Array.from(doc.querySelectorAll('p.Body b')).find(
            (b) => b?.textContent?.trim() === label
          );
          return element?.nextSibling?.textContent?.trim() || '';
        }

        const year = getTextContent("YEAR:");
        const mnfId = product.meta_data?.find(meta => meta.key === 'MNF_ID')?.value;

        return {
          ...product,
          productDescription: doc.querySelector('p em')?.textContent || '',
          brand: getTextContent("BRAND:"),
          model: getTextContent("MODEL:"),
          engine: getTextContent("ENGINE:"),
          fuelType: getTextContent("FUEL TYPE:"),
          transmission: getTextContent("TRANSMISSION:"),
          startYear: year?.split('-')[0] || '',
          endYear: year?.split('-')[1] || '',
          mnfId: mnfId || ''
        };
      });

      // Apply SKU filtering
      console.log(`Original products count: ${productsWithDetails.length}`);
      console.log('Sample SKUs:', productsWithDetails.slice(0, 3).map((p: Part) => p.sku));
      const filteredProducts = filterPartsBySku(productsWithDetails);
      console.log(`Filtered products count: ${filteredProducts.length}`);
      
      // If no products remain after filtering and we're on page 1 AND no category is selected (homepage), try to fetch more
      if (filteredProducts.length === 0 && page === 1 && productsWithDetails.length > 0 && !category) {
        console.log('No products found after SKU filtering on page 1, trying to fetch more pages...');
        
        // Try to fetch from multiple pages to get valid products
        let allValidProducts: Part[] = [];
        let currentPage = 2; // Start from page 2 since we already processed page 1
        const maxPagesToTry = Math.min(10, totalPages); // Try up to 10 pages since you have many
        
        while (allValidProducts.length < perPage && currentPage <= maxPagesToTry) {
          try {
            console.log(`Fetching page ${currentPage} for valid products...`);
            const pageResponse = await axios.get(`${import.meta.env.VITE_API_URL}/products`, {
              headers: {
                'Authorization': `Basic ${import.meta.env.VITE_WOOCOMMERCE_API_KEY}`,
                'Content-Type': 'application/json'
              },
              params: {
                ...params,
                page: currentPage,
                per_page: perPage
              }
            });
            
            const pageProductsWithDetails = pageResponse.data.map((product: Part) => {
              const parser = new DOMParser();
              const doc = parser.parseFromString(product.short_description || '', 'text/html');

              function getTextContent(label: string) {
                const element = Array.from(doc.querySelectorAll('p.Body b')).find(
                  (b) => b?.textContent?.trim() === label
                );
                return element?.nextSibling?.textContent?.trim() || '';
              }

              const year = getTextContent("YEAR:");
              const mnfId = product.meta_data?.find(meta => meta.key === 'MNF_ID')?.value;

              return {
                ...product,
                productDescription: doc.querySelector('p em')?.textContent || '',
                brand: getTextContent("BRAND:"),
                model: getTextContent("MODEL:"),
                engine: getTextContent("ENGINE:"),
                fuelType: getTextContent("FUEL TYPE:"),
                transmission: getTextContent("TRANSMISSION:"),
                startYear: year?.split('-')[0] || '',
                endYear: year?.split('-')[1] || '',
                mnfId: mnfId || ''
              };
            });
            
            console.log(`Page ${currentPage}: Found ${pageProductsWithDetails.length} products`);
            const pageFilteredProducts = filterPartsBySku(pageProductsWithDetails);
            console.log(`Page ${currentPage}: ${pageFilteredProducts.length} products after SKU filtering`);
            
            allValidProducts = [...allValidProducts, ...pageFilteredProducts];
            currentPage++;
          } catch (pageError) {
            console.error(`Error fetching page ${currentPage}:`, pageError);
            break;
          }
        }
        
        // Use the collected valid products, limited to perPage
        const finalProducts = allValidProducts.slice(0, perPage);
        setProducts(finalProducts);
        console.log(`Final result: Found ${finalProducts.length} valid products after checking ${currentPage - 2} additional pages`);
      } else {
        setProducts(filteredProducts);
      }
      
      setTotalProducts(totalItems); // Keep original total for pagination
      setTotalPages(totalPages); // Keep original pagination
    } catch (err) {
      console.error("Failed to fetch products:", err);
      setError(err instanceof Error ? err : new Error('Failed to fetch products'));
      // Return empty arrays on error to prevent undefined states
      setProducts([]);
      setTotalProducts(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  }, []);

const fetchProductsByMnf = useCallback(async (mnf: string) => {
  setLoading(true);
  setError(null);

  try {
    const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/wp-json/custom-wc/v1/search-product/`, {
      headers: {
        'Authorization': `Basic ${import.meta.env.VITE_WOOCOMMERCE_API_KEY}`,
        'Content-Type': 'application/json'
      },
      params: { query: mnf }
    });

    // Parse product details like in fetchProducts
    const productsWithDetails = response.data.map((product: Part) => {
      const parser = new DOMParser();
      const doc = parser.parseFromString(product.short_description || '', 'text/html');

      function getTextContent(label: string) {
        const element = Array.from(doc.querySelectorAll('p.Body b')).find(
          (b) => b?.textContent?.trim() === label
        );
        return element?.nextSibling?.textContent?.trim() || '';
      }

      const year = getTextContent("YEAR:");
      const mnfId = product.meta_data?.find(meta => meta.key === 'MNF_ID')?.value;

      return {
        ...product,
        productDescription: doc.querySelector('p em')?.textContent || '',
        brand: getTextContent("BRAND:"),
        model: getTextContent("MODEL:"),
        engine: getTextContent("ENGINE:"),
        fuelType: getTextContent("FUEL TYPE:"),
        transmission: getTextContent("TRANSMISSION:"),
        startYear: year?.split('-')[0] || '',
        endYear: year?.split('-')[1] || '',
        mnfId: mnfId || ''
      };
    });

    const priceFilteredProducts = productsWithDetails.filter((p: Part) => Number(p.price) !== 0);
    const skuFilteredProducts = filterPartsBySku(priceFilteredProducts);

    setProducts(skuFilteredProducts);
    setTotalProducts(skuFilteredProducts.length);
    setTotalPages(1);
  } catch (err) {
    console.error("Failed to fetch products by MNF:", err);
    setError(err instanceof Error ? err : new Error('Failed to fetch products by MNF'));
    setProducts([]);
    setTotalProducts(0);
    setTotalPages(0);
  } finally {
    setLoading(false);
  }
}, []);

  // change by: Brian - Added method to fetch all products for comprehensive fuzzy search
  const fetchAllProducts = useCallback(async (): Promise<Part[]> => {
    try {
      let allProducts: Part[] = [];
      let page = 1;
      let hasMorePages = true;
      const perPage = 100; // WooCommerce max is usually 100

      console.log('Starting to fetch all products for fuzzy search...');

      while (hasMorePages) {
        console.log(`Fetching page ${page}...`);
        
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/products`, {
          headers: {
            'Authorization': `Basic ${import.meta.env.VITE_WOOCOMMERCE_API_KEY}`,
            'Content-Type': 'application/json'
          },
          params: {
            per_page: perPage,
            page: page,
            _timestamp: Date.now()
          }
        });

        const products = response.data;
        
        if (products.length === 0) {
          hasMorePages = false;
          break;
        }

        // Parse product details like in fetchProducts
        const productsWithDetails = products.map((product: Part) => {
          const parser = new DOMParser();
          const doc = parser.parseFromString(product.short_description || '', 'text/html');

          function getTextContent(label: string) {
            const element = Array.from(doc.querySelectorAll('p.Body b')).find(
              (b) => b?.textContent?.trim() === label
            );
            return element?.nextSibling?.textContent?.trim() || '';
          }

          const year = getTextContent("YEAR:");
          const mnfId = product.meta_data?.find(meta => meta.key === 'MNF_ID')?.value;

          return {
            ...product,
            productDescription: doc.querySelector('p em')?.textContent || '',
            brand: getTextContent("BRAND:"),
            model: getTextContent("MODEL:"),
            engine: getTextContent("ENGINE:"),
            fuelType: getTextContent("FUEL TYPE:"),
            transmission: getTextContent("TRANSMISSION:"),
            startYear: year?.split('-')[0] || '',
            endYear: year?.split('-')[1] || '',
            mnfId: mnfId || ''
          };
        });

        allProducts = [...allProducts, ...productsWithDetails];
        
        // If we got less than perPage products, we've reached the end
        if (products.length < perPage) {
          hasMorePages = false;
        } else {
          page++;
        }

        // Safety check to prevent infinite loops
        if (page > 50) { // Max 5000 products (50 * 100)
          console.warn('Reached maximum page limit for fetching all products');
          hasMorePages = false;
        }
      }

      console.log(`Fetched ${allProducts.length} total products for fuzzy search`);

      const priceFilteredProducts = allProducts.filter((p: Part) => Number(p.price) !== 0);
      const skuFilteredProducts = filterPartsBySku(priceFilteredProducts);

      console.log(`Returning ${skuFilteredProducts.length} products after filtering out 0 price products and SKU filtering`);
      return skuFilteredProducts;
    } catch (err) {
      console.error("Failed to fetch all products:", err);
      return [];
    }
  }, []);

  useEffect(() => {
    fetchProducts(1, 20).catch(() => {
      console.error('Failed to fetch initial products');
    });
  }, [fetchProducts]);

  const value = {
    products,
    totalPages,
    loading,
    totalProducts,
    error,
    setLoading,
    fetchProducts,
    fetchProductsByMnf,
    fetchAllProducts
  };

  return (
    <ProductContext.Provider value={value}>
      {children}
    </ProductContext.Provider>
  );
};

export const useProductContext = () => {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProductContext must be used within a ProductProvider');
  }
  return context;
};