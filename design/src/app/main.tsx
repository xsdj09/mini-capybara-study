import React from 'react'
import ReactDOM from 'react-dom/client'

// Fonts ship with the app, so nothing is requested from other sites.
import '@fontsource/nunito/500.css'
import '@fontsource/nunito/700.css'
import '@fontsource/nunito/800.css'
import '@fontsource/press-start-2p/400.css'

// The theme and Tailwind live in the prototype's stylesheet.
import '../p6BuG9yHo1ThGQTrBPxCFa.prototype/index.css'
import './app.css'
import App from './App'

ReactDOM.createRoot(document.getElementById('root')!).render(<App />)
