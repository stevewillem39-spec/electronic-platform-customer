import React from 'react'
import ReactDOM from 'react-dom/client'
import './style.css'
import './gallery-premium.css'

function showError(error) {
  document.body.innerHTML = `
    <div dir="rtl" style="padding:20px;color:red;font-family:Arial">
      <h2>حدث خطأ في تشغيل المنصة</h2>
      <pre style="white-space:pre-wrap">${error?.stack || error?.message || error}</pre>
    </div>
  `
}

window.onerror = function (message, source, line, column, error) {
  showError(error || message)
}

window.onunhandledrejection = function (event) {
  showError(event.reason)
}

import('./App.jsx')
  .then(({ default: App }) => {
    ReactDOM.createRoot(document.getElementById('root')).render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    )
  })
  .catch(showError)
