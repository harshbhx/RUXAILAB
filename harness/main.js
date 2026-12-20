import { createApp } from 'vue'
import { createI18n } from 'vue-i18n'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import 'vuetify/styles'
import en from '@/app/plugins/locales/en.json'
import App from './App.vue'

const vuetify = createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        dark: false,
        colors: { primary: '#00213F', secondary: '#FF425A', warning: '#F59E0B', success: '#22C55E' },
      },
    },
  },
})
const i18n = createI18n({ legacy: false, locale: 'en', messages: { en } })
createApp(App).use(vuetify).use(i18n).mount('#app')
