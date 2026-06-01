<template>
  <div id="app">
    <aside class="sidebar" :class="{ collapsed: !sidebarOpen }">
      <h1 class="brand">Blueteamzer</h1>
      <p class="subtitle">Blue team tools</p>

      <nav class="menu">
        <SidebarMenuButton
          v-for="item in menuItems"
          :key="item"
          :label="item"
          :active="activeItem === item"
          @select="activeItem = item"
        />
      </nav>
    </aside>

    <main class="content" :class="{ expanded: !sidebarOpen }">
      <div class="header-bar">
        <button class="toggle-sidebar-btn" @click="sidebarOpen = !sidebarOpen" title="Toggle sidebar">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
      </div>
      <component :is="currentComponent" />
    </main>
  </div>
</template>

<script>
import MainPage from './components/pages/MainPage.vue';
import SidebarMenuButton from './components/buttons/SidebarMenuButton.vue';

export default {
  name: 'App',
  components: {
    MainPage,
    SidebarMenuButton
  },
  data() {
    return {
      activeItem: 'Dashboard',
      menuItems: [
        'Dashboard',
      ],
      componentMap: {
        Dashboard: 'MainPage',
      },
      sidebarOpen: true
    };
  },
  computed: {
    currentComponent() {
      return this.componentMap[this.activeItem];
    }
  }
};
</script>

<style>
* {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  padding: 0;
  height: 100%;
  background: #0d1324;
}

#app {
  display: grid;
  grid-template-columns: 260px 1fr;
  min-height: 100vh;
  width: 100%;
  font-family: Arial, sans-serif;
  background: #0d1324;
  color: #eaf0ff;
  transition: grid-template-columns 0.3s ease;
}

.sidebar {
  padding: 24px 20px;
  background: #111a30;
  border-right: 1px solid #1d2b4b;
  transition: all 0.3s ease;
  overflow: hidden;
}

.sidebar.collapsed {
  width: 0;
  padding: 0;
  border-right: none;
  overflow: hidden;
}

.brand {
  margin: 0;
  font-size: 1.6rem;
  white-space: nowrap;
}

.subtitle {
  margin: 6px 0 24px;
  color: #9fb2dc;
  font-size: 0.92rem;
  white-space: nowrap;
}

.menu {
  display: grid;
  gap: 8px;
}

.content {
  padding: 24px;
  transition: all 0.3s ease;
}

.content.expanded {
  grid-column: 1 / -1;
}

.header-bar {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

.toggle-sidebar-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  padding: 0;
  background-color: #1d2b4b;
  border: 1px solid #2d3b5b;
  border-radius: 6px;
  color: #eaf0ff;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 18px;
}

.toggle-sidebar-btn:hover {
  background-color: #2d3b5b;
  border-color: #3d4b6b;
}

.toggle-sidebar-btn:active {
  transform: scale(0.95);
}
</style>
