// free signals: https://194-242-56-10.sslip.io/m/gh
import { createApp } from 'vue';
import App from './App.vue';
import SettingsView from './SettingsView.vue';
import './styles.css';

// Одно собрание, два окна: оверлей и обычное окно настроек различаются параметром адреса.
const isSettings = new URLSearchParams(window.location.search).get('view') === 'settings';

createApp(isSettings ? SettingsView : App).mount('#app');
