import React, { createContext, useContext, useState } from 'react';
import { PlaceCategory } from '../data/types';

type FilterValue = PlaceCategory | 'All';

interface FilterContextType {
  activeCategory: FilterValue;
  setActiveCategory: (cat: FilterValue) => void;
}

const FilterContext = createContext<FilterContextType>({
  activeCategory: 'All',
  setActiveCategory: () => {},
});

export function FilterProvider({ children }: { children: React.ReactNode }) {
  const [activeCategory, setActiveCategory] = useState<FilterValue>('All');
  return (
    <FilterContext.Provider value={{ activeCategory, setActiveCategory }}>
      {children}
    </FilterContext.Provider>
  );
}

export function useFilter() {
  return useContext(FilterContext);
}
