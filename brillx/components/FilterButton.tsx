import React, { useState, useEffect } from 'react';

interface FilterButtonsProps {
  filters: string[];
  onFilterChange?: (filter: string) => void;
  defaultActiveIndex?: number;
  styles?: {
    filterButtons?: string;
    filterBtn?: string;
    active?: string;
  };
}

const FilterButtons: React.FC<FilterButtonsProps> = ({
  filters,
  onFilterChange,
  defaultActiveIndex = -1,
  styles = {},
}) => {
  const [activeFilter, setActiveFilter] = useState<string | null>(null);

  useEffect(() => {
    if (
      defaultActiveIndex >= 0 &&
      defaultActiveIndex < filters.length
    ) {
      const defaultFilter = filters[defaultActiveIndex];
      setActiveFilter(defaultFilter);
      if (onFilterChange) {
        onFilterChange(defaultFilter);
      }
      console.log(`Default active filter: ${defaultFilter}`);
    }
  }, [defaultActiveIndex, filters, onFilterChange]);

  const handleClick = (filter: string) => {
    setActiveFilter(filter);
    console.log(`Filtering by: ${filter}`);
    if (onFilterChange) {
      onFilterChange(filter);
    }
  };

  return (
    <div className={styles.filterButtons || 'filter-buttons'}>
      {filters.map((filter, index) => (
        <button
          key={filter}
          className={`${styles.filterBtn || 'filter-btn'} ${activeFilter === filter ? (styles.active || 'active') : ''}`}
          onClick={() => handleClick(filter)}
        >
          {filter}
        </button>
      ))}
    </div>
  );
};

export default FilterButtons;
