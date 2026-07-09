const fs = require('fs');
const path = require('path');
const BaseDeliveryAdapter = require('./BaseDeliveryAdapter');

class ProviderRegistry {
  constructor() {
    this.adapters = new Map();
    this.metadata = [];
    this.isInitialized = false;
  }

  /**
   * Scans the providers directory and auto-loads adapters.
   */
  async initialize() {
    if (this.isInitialized) return;

    const providersDir = path.join(__dirname, 'providers');
    
    // Create directory if it doesn't exist
    if (!fs.existsSync(providersDir)) {
      fs.mkdirSync(providersDir, { recursive: true });
    }

    const items = fs.readdirSync(providersDir);

    for (const item of items) {
      const itemPath = path.join(providersDir, item);
      const stat = fs.statSync(itemPath);

      if (stat.isDirectory()) {
        const indexPath = path.join(itemPath, 'index.js');
        if (fs.existsSync(indexPath)) {
          try {
            const AdapterClass = require(indexPath);
            
            // Validate the adapter
            if (AdapterClass.prototype instanceof BaseDeliveryAdapter || AdapterClass === BaseDeliveryAdapter) {
              const metadata = AdapterClass.getMetadata();
              
              if (!metadata || !metadata.adapterKey) {
                console.warn(`[DeliveryRegistry] Invalid metadata for provider: ${item}`);
                continue;
              }

              this.adapters.set(metadata.adapterKey, AdapterClass);
              this.metadata.push(metadata);
              
              console.log(`[DeliveryRegistry] Registered provider: ${metadata.adapterKey}`);
            } else {
              console.warn(`[DeliveryRegistry] Provider ${item} does not extend BaseDeliveryAdapter`);
            }
          } catch (error) {
            console.error(`[DeliveryRegistry] Failed to load provider ${item}:`, error);
          }
        }
      }
    }

    this.isInitialized = true;
  }

  /**
   * Get all registered adapter metadata (for admin UI)
   */
  getAllMetadata() {
    return this.metadata;
  }

  /**
   * Get an adapter class by its key
   */
  getAdapterClass(adapterKey) {
    const AdapterClass = this.adapters.get(adapterKey);
    if (!AdapterClass) {
      throw new Error(`Adapter not found for key: ${adapterKey}`);
    }
    return AdapterClass;
  }

  /**
   * Instantiate an adapter
   */
  createAdapterInstance(adapterKey) {
    const AdapterClass = this.getAdapterClass(adapterKey);
    return new AdapterClass();
  }
}

// Export as singleton
module.exports = new ProviderRegistry();
