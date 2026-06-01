<template>
  <div class="main-container">
    <header class="topbar">
      <h2>Run OSQuery Script</h2>
    </header>

    <!-- Advanced Search Section -->
    <section class="advanced-search">
      <div class="search-header">
        <h3>Advanced Search</h3>
        <ActionButton
          v-if="hasActiveFilters"
          label="Clear Filters"
          :disabled="false"
          @trigger="clearFilters()"
          class="clear-btn"
        />
      </div>

      <div class="search-filters">
        <div class="filter-group">
          <label>Search by Title:</label>
          <input 
            v-model="searchTitle" 
            type="text" 
            placeholder="Enter query title..."
            class="search-input"
            @input="applyFilters"
          />
        </div>

        <div class="filter-group">
          <label>Query Type:</label>
          <select v-model="filterType" class="filter-dropdown" @change="applyFilters">
            <option value="">All Types</option>
            <option v-for="type in availableTypes" :key="type" :value="type">
              {{ type }}
            </option>
          </select>
        </div>

        <div class="filter-group">
          <label>Operating System:</label>
          <select v-model="filterOS" class="filter-dropdown" @change="applyFilters">
            <option value="">All OS</option>
            <option v-for="os in availableOS" :key="os" :value="os">
              {{ os }}
            </option>
          </select>
        </div>
      </div>

      <p class="filter-info">
        {{ filteredQueries.length }} query/queries found
      </p>
    </section>

    <section class="query-selector">
      <div class="selector-group">
        <label>Select Query from Database:</label>
        <select v-model="selectedQueryId" @change="loadSelectedQuery" class="query-dropdown">
          <option value="">-- Choose a query --</option>
          <option v-for="query in filteredQueries" :key="query.Id" :value="query.Id">
            {{ query.Title }} ({{ query.Type }}) [{{ query.OS }}]
          </option>
        </select>
        <ActionButton
          v-if="selectedQueryId"
          label="Copy to Textarea"
          :disabled="false"
          @trigger="copyQueryToTextarea()"
        />
      </div>
      <div v-if="selectedQuery" class="query-info">
        <p><strong>{{ selectedQuery.Title }}</strong></p>
        <p v-if="selectedQuery.Description" class="description">{{ selectedQuery.Description }}</p>
        <p class="metadata">
          <span class="badge">Type: {{ selectedQuery.Type }}</span>
          <span class="badge">OS: {{ selectedQuery.OS }}</span>
        </p>
      </div>
    </section>

    <textarea v-model="query"/>

    <section class="actions">
      <ActionButton
        label="Run Query"
        :disabled="isLoading"
        @trigger="runQuery(query)"
      />
      <ActionButton
        v-if="isLoading"
        label="Stop Query"
        :disabled="false"
        @trigger="stopQuery()"
        class="stop-btn"
      />
    </section>

    <section class="activity powershell">
      <div class="ps-header">
        <h3>Results</h3>
        <RefreshButton :disabled="isLoading" @trigger="runQuery(query)" />
      </div>
      <p v-if="isLoading" class="muted">Running PowerShell command...</p>
      <p v-else-if="errorMessage" class="danger">{{ errorMessage }}</p>
      <div class="tabs" v-else>
        <ActionButton v-if="powerShellOutput!='No output yet.'"
        label="Toggle visualization"
        :disabled="isLoading"
        @trigger="toggleOutputType()"
        />
        <!-- {{ outputType }} -->
        <pre class="ps-output" v-if="!outputType">{{ powerShellOutput }}</pre>
        <JsontToTable :data="JSON.parse(powerShellOutput)" v-else-if="outputType=='json' && powerShellOutput!='No output yet.'" />
      </div>
      
    </section>
  </div>
</template>

<script>
import { runOSQuery } from '@/services/querying-functions';
import { stopCommand } from '@/services/client';
import { getQueries, getQueryById } from '@/services/api-service';
import ActionButton from '@/components/buttons/ActionButton.vue';
import RefreshButton from '@/components/buttons/RefreshButton.vue';
import JsontToTable from '../PSComponent/jsontToTable.vue';

export default {
  name: 'MainPage',
  components: {
    ActionButton,
    RefreshButton,
    JsontToTable
  },
  data() {
    return {
      isLoading: false,
      outputType: 'json',
      powerShellOutput: 'No output yet.',
      errorMessage: '',
      query: 'SELECT * FROM processes LIMIT 5;',
      availableQueries: [],
      filteredQueries: [],
      selectedQueryId: '',
      selectedQuery: null,
      queriesLoading: false,
      // Filter states
      searchTitle: '',
      filterType: '',
      filterOS: '',
      availableTypes: [],
      availableOS: [],
      resizeTimeout: null
    };
  },
  computed: {
    hasActiveFilters() {
      return this.searchTitle !== '' || this.filterType !== '' || this.filterOS !== '';
    }
  },
  mounted() {
    this.fetchAvailableQueries();
    window.addEventListener('resize', this.handleWindowResize);
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.handleWindowResize);
    if (this.resizeTimeout) {
      clearTimeout(this.resizeTimeout);
    }
  },
  methods: {
    handleWindowResize() {
      // Debounce resize events to avoid running query too frequently
      if (this.resizeTimeout) {
        clearTimeout(this.resizeTimeout);
      }
      this.resizeTimeout = setTimeout(() => {
        if (!this.isLoading) {
          this.runQuery();
        }
      }, 300);
    },
    async fetchAvailableQueries() {
      this.queriesLoading = true;
      try {
        const response = await getQueries();
        this.availableQueries = response.data || [];
        
        // Extract unique types and OS
        const typesSet = new Set();
        const osSet = new Set();
        
        this.availableQueries.forEach(query => {
          if (query.Type) typesSet.add(query.Type);
          if (query.OS) osSet.add(query.OS);
        });
        
        this.availableTypes = Array.from(typesSet).sort();
        this.availableOS = Array.from(osSet).sort();
        
        // Apply filters on initial load
        this.applyFilters();
      } catch (error) {
        this.errorMessage = `Error loading queries: ${error.message}`;
        console.error('Failed to fetch queries:', error);
      } finally {
        this.queriesLoading = false;
      }
    },
    applyFilters() {
      this.filteredQueries = this.availableQueries.filter(query => {
        // Filter by title (case-insensitive)
        const titleMatch = !this.searchTitle || 
          query.Title.toLowerCase().includes(this.searchTitle.toLowerCase());
        
        // Filter by type
        const typeMatch = !this.filterType || query.Type === this.filterType;
        
        // Filter by OS
        const osMatch = !this.filterOS || query.OS === this.filterOS;
        
        return titleMatch && typeMatch && osMatch;
      });
      
      // Reset selected query if it's not in filtered results
      if (this.selectedQueryId && !this.filteredQueries.find(q => q.Id === parseInt(this.selectedQueryId))) {
        this.selectedQueryId = '';
        this.selectedQuery = null;
      }
    },
    clearFilters() {
      this.searchTitle = '';
      this.filterType = '';
      this.filterOS = '';
      this.selectedQueryId = '';
      this.selectedQuery = null;
      this.applyFilters();
    },
    async loadSelectedQuery() {
      if (!this.selectedQueryId) {
        this.selectedQuery = null;
        return;
      }
      
      try {
        const response = await getQueryById(this.selectedQueryId);
        this.selectedQuery = response.data || null;
      } catch (error) {
        this.errorMessage = `Error loading query details: ${error.message}`;
        console.error('Failed to fetch query:', error);
      }
    },
    copyQueryToTextarea() {
      if (this.selectedQuery && this.selectedQuery.Request) {
        this.query = this.selectedQuery.Request;
        this.errorMessage = '';
      }
    },
    toggleOutputType() {
      if (this.outputType === 'json') {
        this.outputType = '';
      } else {
        this.outputType = 'json';
      }
    },
    runQuery()
    {
      this.isLoading = true;
      this.errorMessage = '';
      runOSQuery(this.query)
        .then(output => {
          console.log(output);
          this.powerShellOutput = output;
        })
        .catch(err => {
          this.errorMessage = `Error: ${err.message}`;
        })
        .finally(() => {
          this.isLoading = false;
        });
    },
    stopQuery()
    {
      stopCommand()
        .then(result => {
          if (result.success) {
            this.isLoading = false;
            this.errorMessage = 'Query stopped by user';
          } else {
            this.errorMessage = result.message;
          }
        })
        .catch(err => {
          this.errorMessage = `Error stopping query: ${err.message}`;
          this.isLoading = false;
        });
    }
  }
};
</script>

<style scoped>
/* Main Container */
.main-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: 100%;
  width: 100%;
  overflow: hidden;
}

/* Advanced Search Section */
.advanced-search {
  padding: 16px;
  border-radius: 12px;
  background: #1a2847;
  border: 1px solid #233662;
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex-shrink: 0;
}

.search-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  flex-wrap: wrap;
  gap: 10px;
}

.search-header h3 {
  margin: 0;
  font-size: clamp(1rem, 3vw, 1.1rem);
  color: #d7e4ff;
}

.clear-btn {
  font-size: clamp(0.8rem, 2vw, 0.9rem);
}

.search-filters {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
  margin-bottom: 8px;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.filter-group label {
  font-weight: 600;
  color: #b9c9eb;
  font-size: clamp(0.85rem, 2vw, 0.95rem);
}

.search-input,
.filter-dropdown {
  padding: 8px 12px;
  background: #141f3a;
  border: 1px solid #233662;
  border-radius: 6px;
  color: #d7e4ff;
  font-size: clamp(0.85rem, 2vw, 0.95rem);
  cursor: pointer;
  font-family: inherit;
}

.search-input::placeholder {
  color: #7a8fb5;
}

.search-input:focus,
.filter-dropdown:focus {
  outline: none;
  border-color: #7eb3d4;
  box-shadow: 0 0 0 3px rgba(126, 179, 212, 0.1);
}

.filter-info {
  margin: 0;
  color: #9cb0d8;
  font-size: clamp(0.8rem, 1.5vw, 0.9rem);
  padding: 6px 0;
  border-top: 1px solid #233662;
  padding-top: 10px;
}

/* Container Styles */
.topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0;
  flex-wrap: wrap;
  gap: 10px;
  flex-shrink: 0;
}

.topbar h2 {
  margin: 0;
  font-size: clamp(1.2rem, 5vw, 1.8rem);
}

/* Query Selector Styles */
.query-selector {
  margin-bottom: 20px;
  padding: 16px;
  border-radius: 12px;
  background: #1a2847;
  border: 1px solid #233662;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.selector-group {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
  width: 100%;
}

.selector-group label {
  font-weight: 600;
  color: #b9c9eb;
  white-space: nowrap;
  min-width: max-content;
}

.query-dropdown {
  flex: 1;
  min-width: 150px;
  padding: 8px 12px;
  background: #141f3a;
  border: 1px solid #233662;
  border-radius: 6px;
  color: #d7e4ff;
  font-size: clamp(0.85rem, 2vw, 0.95rem);
  cursor: pointer;
}

.query-dropdown:hover {
  border-color: #4a7c9e;
}

.query-dropdown:focus {
  outline: none;
  border-color: #7eb3d4;
  box-shadow: 0 0 0 3px rgba(126, 179, 212, 0.1);
}

.query-info {
  padding-top: 12px;
  border-top: 1px solid #233662;
  color: #c7d5f4;
  word-break: break-word;
}

.query-info p {
  margin: 4px 0;
  font-size: clamp(0.85rem, 2vw, 0.95rem);
}

.query-info strong {
  color: #8ef0be;
}

.metadata {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 8px;
}

.badge {
  display: inline-block;
  padding: 4px 10px;
  background: #233662;
  border: 1px solid #2d4a7f;
  border-radius: 4px;
  font-size: clamp(0.75rem, 1.5vw, 0.85rem);
  color: #9fb3db;
  white-space: nowrap;
}

.description {
  font-size: clamp(0.8rem, 1.5vw, 0.9rem);
  color: #9cb0d8;
  font-style: italic;
}

/* Textarea Styles */
textarea {
  width: 100%;
  height: 150px;
  padding: 12px;
  margin-bottom: 16px;
  background: #141f3a;
  color: #d7e4ff;
  border: 1px solid #233662;
  border-radius: 8px;
  font-family: 'Courier New', monospace;
  font-size: clamp(0.85rem, 2vw, 0.95rem);
  resize: vertical;
  min-height: 100px;
}

textarea:focus {
  outline: none;
  border-color: #7eb3d4;
  box-shadow: 0 0 0 3px rgba(126, 179, 212, 0.1);
}

/* Action Buttons */
.actions {
  margin: 16px 0;
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  flex-shrink: 0;
}

/* Activity/Results Section */
.activity {
  margin-top: 16px;
  padding: 16px;
  border-radius: 12px;
  background: #141f3a;
  border: 1px solid #233662;
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 200px;
  overflow: hidden;
}

.activity h3 {
  margin: 0 0 10px;
  font-size: clamp(1rem, 3vw, 1.2rem);
}

.ps-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 12px;
}

.ps-output {
  white-space: pre-wrap;
  margin: 0;
  color: #d7e4ff;
  font-size: clamp(0.75rem, 1.5vw, 0.85rem);
  font-family: 'Courier New', monospace;
  overflow-y: auto;
  flex: 1;
  padding: 8px;
  background: #0a0f1d;
  border-radius: 6px;
}

.tabs {
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 1;
  overflow: hidden;
}

/* Utility Classes */
.muted {
  margin: 8px 0 0;
  color: #9cb0d8;
  font-size: clamp(0.8rem, 1.5vw, 0.9rem);
}

.danger {
  color: #ff9696;
  font-size: clamp(0.85rem, 2vw, 0.95rem);
}

.stop-btn {
  background-color: #d64545 !important;
  animation: pulse-danger 1.5s infinite;
}

.stop-btn:hover {
  background-color: #c43232 !important;
}

@keyframes pulse-danger {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}

/* Media Queries for Responsive Design */
@media (min-width: 768px) {
  .search-filters {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1200px) {
  .search-filters {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .advanced-search {
    padding: 12px;
  }

  .search-filters {
    grid-template-columns: 1fr;
  }

  .query-selector {
    padding: 12px;
  }

  .selector-group {
    flex-direction: column;
    align-items: stretch;
  }

  .selector-group label {
    min-width: 100%;
  }

  .query-dropdown {
    min-width: 100%;
  }

  textarea {
    height: 120px;
  }

  .actions {
    flex-direction: column;
  }

  .activity {
    min-height: 150px;
  }

  .ps-header {
    flex-direction: column;
    align-items: stretch;
  }
}

@media (max-width: 480px) {
  .advanced-search {
    padding: 10px;
  }

  .search-header {
    flex-direction: column;
    align-items: stretch;
  }

  .search-filters {
    grid-template-columns: 1fr;
  }

  .topbar h2 {
    font-size: 1.2rem;
  }

  .query-selector {
    padding: 10px;
    margin-bottom: 15px;
  }

  textarea {
    height: 100px;
    padding: 10px;
    font-size: 0.85rem;
  }

  .actions {
    gap: 8px;
  }

  .activity {
    padding: 12px;
    min-height: 120px;
  }

  .ps-output {
    font-size: 0.75rem;
    padding: 6px;
  }
}
</style>
