<template>
  <div class="table-container">
    <div class="table-controls">
      <div class="zoom-controls">
        <button @click="zoomOut" class="zoom-btn">−</button>
        <span class="zoom-level">{{ zoomLevel }}%</span>
        <button @click="zoomIn" class="zoom-btn">+</button>
        <button @click="resetZoom" class="zoom-btn reset-btn">Reset</button>
      </div>
    </div>
    
    <div class="table-wrapper" :style="{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top left' }">
      <table class="data-table">
        <thead>
          <tr>
            <th v-for="(value, key) in data[0]" :key="key">{{ key }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in data" :key="index" class="data-row">
            <td v-for="(value, key) in data[0]" :key="key" class="data-cell">
              <span class="cell-content">{{ item[key] }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script>
export default {
  name: "VueJsonToHtmlTable",
  props: {
    data: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      zoomLevel: 100
    };
  },
  methods: {
    zoomIn() {
      if (this.zoomLevel < 200) {
        this.zoomLevel += 10;
      }
    },
    zoomOut() {
      if (this.zoomLevel > 50) {
        this.zoomLevel -= 10;
      }
    },
    resetZoom() {
      this.zoomLevel = 100;
    }
  }
};
</script>

<style scoped>
.table-container {
  width: 100%;
  padding: 20px;
  background-color: #f5f5f5;
  border-radius: 8px;
}

.table-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  background-color: #fff;
  padding: 12px 16px;
  border-radius: 6px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.zoom-controls {
  display: flex;
  align-items: center;
  gap: 10px;
}

.zoom-btn {
  padding: 6px 12px;
  background-color: #007bff;
  color: black;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  font-weight: bold;
  transition: background-color 0.2s;
}

.zoom-btn:hover {
  background-color: #0056b3;
}

.zoom-btn:active {
  transform: scale(0.95);
}

.zoom-btn.reset-btn {
  background-color: #6c757d;
  margin-left: 8px;
}

.zoom-btn.reset-btn:hover {
  background-color: #545b62;
}

.zoom-level {
  min-width: 50px;
  text-align: center;
  font-weight: bold;
  color: #333;
}

.table-wrapper {
  overflow-x: auto;
  background-color: black;
  border-radius: 6px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 16px;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  font-size: 13px;
}

.data-table thead {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: black;
  position: sticky;
  top: 0;
}

.data-table th {
  padding: 12px 16px;
  text-align: left;
  font-weight: 600;
  border: 1px solid #ddd;
  white-space: nowrap;
  text-transform: capitalize;
}

.data-table tbody {
  background-color: #fff;
}

.data-row {
  transition: background-color 0.2s;
  border-bottom: 1px solid #eee;
}

.data-row:hover {
  background-color: #f9f9f9;
}

.data-row:nth-child(even) {
  background-color: #fafafa;
}

.data-row:nth-child(even):hover {
  background-color: #f0f0f0;
}

.data-cell {
  padding: 10px 16px;
  border: 1px solid #ddd;
  word-break: break-word;
  max-width: 400px;
}

.cell-content {
  display: inline-block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 100%;
  color:black
}

.data-cell:hover .cell-content {
  white-space: normal;
  overflow: visible;
}

/* Responsive design */
@media (max-width: 768px) {
  .table-container {
    padding: 10px;
  }

  .data-table th,
  .data-cell {
    padding: 8px 12px;
    font-size: 12px;
  }

  .zoom-btn {
    padding: 4px 8px;
    font-size: 12px;
  }
}
</style>