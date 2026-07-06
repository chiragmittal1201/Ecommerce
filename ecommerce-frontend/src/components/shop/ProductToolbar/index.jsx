import React from 'react';
import { Search, LayoutGrid, List, SlidersHorizontal } from 'lucide-react';
import { Input, Select, Button } from '../../ui';
import { useShopView } from '../../../contexts/ShopViewContext';
import styles from './ProductToolbar.module.scss';

export const ProductToolbar = ({ searchQuery, setSearchQuery, sortOption, setSortOption }) => {
  const { view, setView } = useShopView();

  return (
    <div className={styles.toolbar}>
      {/* Mobile Filter Button */}
      <div className={styles.mobileFilter}>
        <Button variant="outline" size="sm" fullWidth>
          <SlidersHorizontal size={16} /> Filters
        </Button>
      </div>

      <div className={styles.controls}>
        {/* Search */}
        <div className={styles.searchBox}>
          <Input 
            placeholder="Search products..." 
            icon={<Search size={18} />} 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className={styles.actions}>
          {/* Sort Dropdown */}
          <div className={styles.sortBox}>
            <span className={`body-sm color-text-secondary ${styles.sortLabel}`}>Sort by:</span>
            <Select 
              value={sortOption} 
              onChange={(e) => setSortOption(e.target.value)}
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </Select>
          </div>

          {/* View Toggle */}
          <div className={styles.viewToggle}>
            <button 
              className={`${styles.toggleBtn} ${view === 'grid' ? styles.active : ''}`} 
              aria-label="Grid view"
              onClick={() => setView('grid')}
            >
              <LayoutGrid size={20} />
            </button>
            <button 
              className={`${styles.toggleBtn} ${view === 'list' ? styles.active : ''}`} 
              aria-label="List view"
              onClick={() => setView('list')}
            >
              <List size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
