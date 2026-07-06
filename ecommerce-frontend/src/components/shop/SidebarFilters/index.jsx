import React, { useMemo } from 'react';
import { FilterGroup } from '../FilterGroup';
import { PriceRange } from '../PriceRange';
import { Checkbox } from '../../ui';
import { ProductRating } from '../../product/ProductRating';
import styles from './SidebarFilters.module.scss';

export const SidebarFilters = ({ filters, onFilterChange, products = [] }) => {
  // Dynamically extract available filter options from the dataset
  const { categories, brands, colors, sizes, availabilities } = useMemo(() => {
    const cats = new Set();
    const brnds = new Set();
    const clrs = new Set();
    const szs = new Set();
    const avails = new Set();

    products.forEach(p => {
      if (p.category) cats.add(p.category);
      if (p.brand) brnds.add(p.brand);
      if (p.colors) p.colors.forEach(c => clrs.add(c));
      if (p.sizes) p.sizes.forEach(s => szs.add(s));
      if (p.availability) avails.add(p.availability);
    });

    return {
      categories: Array.from(cats).sort(),
      brands: Array.from(brnds).sort(),
      colors: Array.from(clrs).sort(),
      sizes: Array.from(szs).sort(),
      availabilities: Array.from(avails).sort()
    };
  }, [products]);

  // Standard color map for hex values since backend just gives strings
  const colorMap = {
    'Black': '#000000',
    'White': '#FFFFFF',
    'Brown': '#8B4513',
    'Grey': '#808080',
    'Blue': '#0000FF',
    'Green': '#008000',
    'Red': '#FF0000',
    'Yellow': '#FFFF00',
    'Orange': '#FFA500',
    'Pink': '#FFC0CB',
    'Purple': '#800080'
  };

  const getColorHex = (name) => colorMap[name] || '#CCCCCC';

  const handleCheckbox = (group, value) => {
    const current = filters[group] || [];
    const updated = current.includes(value) 
      ? current.filter(item => item !== value)
      : [...current, value];
    onFilterChange(group, updated);
  };

  const handleRating = (ratingValue) => {
    const current = filters.ratings || [];
    const updated = current.includes(ratingValue)
      ? current.filter(item => item !== ratingValue)
      : [...current, ratingValue];
    onFilterChange('ratings', updated);
  };

  return (
    <aside className={styles.sidebar}>
      {categories.length > 0 && (
        <FilterGroup title="Categories" defaultExpanded={true}>
          {categories.map(cat => (
            <Checkbox 
              key={cat} 
              label={cat} 
              checked={filters.categories?.includes(cat)}
              onChange={() => handleCheckbox('categories', cat)}
            />
          ))}
        </FilterGroup>
      )}

      {brands.length > 0 && (
        <FilterGroup title="Brand" defaultExpanded={false}>
          {brands.map(brand => (
            <Checkbox 
              key={brand} 
              label={brand} 
              checked={filters.brands?.includes(brand)}
              onChange={() => handleCheckbox('brands', brand)}
            />
          ))}
        </FilterGroup>
      )}

      <FilterGroup title="Price" defaultExpanded={true}>
        <PriceRange 
          minPrice={filters.minPrice}
          maxPrice={filters.maxPrice}
          onChange={(min, max) => {
            onFilterChange('minPrice', min);
            onFilterChange('maxPrice', max);
          }}
        />
      </FilterGroup>

      <FilterGroup title="Rating" defaultExpanded={false}>
        {[5, 4, 3].map(rating => (
          <div 
            key={rating} 
            className={styles.ratingRow} 
            style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
            onClick={() => handleRating(rating)}
          >
            <Checkbox 
              checked={filters.ratings?.includes(rating)}
              onChange={() => handleRating(rating)}
              label=""
            />
            <ProductRating rating={rating} /> 
            {rating < 5 && <span className="body-sm">& Up</span>}
          </div>
        ))}
      </FilterGroup>

      {availabilities.length > 0 && (
        <FilterGroup title="Availability" defaultExpanded={false}>
          {availabilities.map(status => (
            <Checkbox 
              key={status}
              label={status} 
              checked={filters.availability?.includes(status)}
              onChange={() => handleCheckbox('availability', status)}
            />
          ))}
        </FilterGroup>
      )}

      {colors.length > 0 && (
        <FilterGroup title="Color" defaultExpanded={false}>
          <div className={styles.colorGrid}>
            {colors.map((color) => {
              const isSelected = filters.colors?.includes(color);
              return (
                <button 
                  key={color}
                  className={styles.colorSwatch}
                  style={{ 
                    backgroundColor: getColorHex(color),
                    border: isSelected ? '2px solid var(--color-primary)' : '1px solid var(--border-color)',
                    transform: isSelected ? 'scale(1.1)' : 'scale(1)'
                  }}
                  aria-label={`Filter by ${color}`}
                  title={color}
                  onClick={() => handleCheckbox('colors', color)}
                />
              );
            })}
          </div>
        </FilterGroup>
      )}

      {sizes.length > 0 && (
        <FilterGroup title="Size" defaultExpanded={false}>
          <div className={styles.sizeGrid}>
            {sizes.map((size) => {
              const isSelected = filters.sizes?.includes(size);
              return (
                <button 
                  key={size}
                  className={styles.sizePill}
                  style={{
                    backgroundColor: isSelected ? 'var(--color-primary)' : 'transparent',
                    color: isSelected ? 'white' : 'inherit',
                    borderColor: isSelected ? 'var(--color-primary)' : 'var(--border-color)'
                  }}
                  aria-label={`Filter by size ${size}`}
                  onClick={() => handleCheckbox('sizes', size)}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </FilterGroup>
      )}
    </aside>
  );
};
