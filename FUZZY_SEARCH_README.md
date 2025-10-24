# Fuzzy Search Implementation - Part Numbers Only

## Overview
This project includes intelligent fuzzy search functionality **exclusively for part number searching**. The fuzzy search is powered by Fuse.js and provides a much more user-friendly experience when searching for auto parts by their part numbers, SKUs, and manufacturer IDs.

**Note**: Fuzzy search is NOT enabled for part name searching - part names use exact matching only.

## Features

### 🔍 Smart Search Toggle
- **Location**: Top of the search filters section
- **Function**: Toggle between exact search and fuzzy search for part numbers only
- **Default**: Enabled (ON)
- **Scope**: Only affects "Search by Part Number" field

### 🎯 Fuzzy Search Capabilities (Part Numbers Only)
- **Part number variations**: Find "ABC-123" even when searching for "ABC123" or "abc 123"
- **Typo tolerance**: Find part numbers with minor typos
- **Format flexibility**: Handles dashes, spaces, underscores in part numbers
- **Case insensitive**: Search works regardless of uppercase/lowercase
- **Multiple part number fields**: Searches across MNF ID, SKU, and manufacturer numbers

### 💡 Smart Suggestions
- **Part Number Suggestions**: Dropdown appears after typing 1+ characters for part numbers
- **Real-time**: Updates as you type
- **Clickable**: Click any suggestion to search immediately
- **Formatted**: Part numbers shown in monospace font for clarity

## How It Works

### Search Types
1. **Part Number Search** (Fuzzy Search Enabled)
   - **Fields**: MNF ID, SKU, Manufacturer Number, Meta Data
   - **Preprocessing**: Removes dashes, spaces, underscores; converts to uppercase
   - **Threshold**: 0.3 (balanced for part number variations)
   - **Weights**: MNF ID (40%), SKU (30%), Processed fields (35%), Name (15%)
   - **Multi-stage**: Exact match first, then fuzzy search

2. **Part Name Search** (Exact Search Only)
   - **Behavior**: Standard exact matching search
   - **No fuzzy search**: Searches for exact terms only
   - **No suggestions**: No dropdown suggestions provided

### Configuration
The fuzzy search is configured in `src/utils/fuzzySearch.ts`:

```typescript
// Part Number search configuration
export const mnfFuzzySearchOptions = {
  threshold: 0.3,        // Balanced for part number variations
  minMatchCharLength: 1, // Start matching from 1 character
  useExtendedSearch: true, // Better part number matching
  keys: [
    { name: 'processedMnfId', weight: 0.35 },    // Preprocessed MNF ID
    { name: 'mnfId', weight: 0.25 },             // Original MNF ID
    { name: 'processedSku', weight: 0.2 },       // Preprocessed SKU
    { name: 'sku', weight: 0.1 },                // Original SKU
    { name: 'metaDataString', weight: 0.05 },    // Meta data
    { name: 'name', weight: 0.05 }               // Product name (low weight)
  ]
}
```

## Installation

1. **Install Fuse.js dependency**:
   ```bash
   npm install fuse.js
   # or
   yarn add fuse.js
   ```

2. **The implementation is already integrated** into:
   - `src/utils/fuzzySearch.ts` - Core fuzzy search utilities
   - `src/context/SearchContext.tsx` - Search state management
   - `src/components/marketplace/SearchFilters.tsx` - UI components

## Usage

### For Users
1. **Enable Smart Search**: Toggle the "Smart Search" switch in the search filters
2. **Type naturally**: Enter search terms with typos or partial matches
3. **Use suggestions**: Click on dropdown suggestions for quick searches
4. **Toggle off**: Disable for exact matching when needed

### For Developers
```typescript
import { fuzzySearchProducts, getSearchSuggestions } from '../utils/fuzzySearch';

// Perform fuzzy search
const results = fuzzySearchProducts(products, 'brake pad');

// Get search suggestions
const suggestions = getSearchSuggestions(products, 'brk', 5);
```

## Benefits

### User Experience
- **Forgiving search**: Works even with typos
- **Faster results**: Find products without exact terminology
- **Smart suggestions**: Discover relevant products while typing
- **Flexible**: Toggle between fuzzy and exact search

### Technical Benefits
- **Client-side**: Fast response times
- **Configurable**: Adjustable thresholds and weights
- **Extensible**: Easy to add new search fields
- **Performant**: Optimized for large product catalogs

## Customization

### Adjust Search Sensitivity
Edit `src/utils/fuzzySearch.ts`:
```typescript
// More strict (fewer matches)
threshold: 0.2,

// More lenient (more matches)
threshold: 0.6,
```

### Add New Search Fields
```typescript
keys: [
  // Add new fields to search
  { name: 'newField', weight: 0.1 }
]
```

### Modify Suggestion Count
```typescript
const suggestions = getSearchSuggestions(products, searchTerm, 10); // Show 10 suggestions
```

## Troubleshooting

### Search Not Working
1. Ensure Fuse.js is installed: `npm list fuse.js`
2. Check that Smart Search toggle is enabled
3. Verify products are loaded in SearchContext

### No Suggestions Appearing
1. Type at least 2 characters
2. Ensure products data is available
3. Check browser console for errors

### Performance Issues
1. Consider reducing the product dataset for fuzzy search
2. Adjust the `threshold` value to be more restrictive
3. Limit the number of suggestions shown

## Future Enhancements

- **Search history**: Remember recent searches
- **Advanced filters**: Combine fuzzy search with category filters
- **Highlighting**: Highlight matching text in results
- **Analytics**: Track search patterns and improve suggestions
- **Voice search**: Add speech-to-text capabilities
