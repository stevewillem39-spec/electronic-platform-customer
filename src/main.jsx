
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './style.css'

window.onerror = function (message, source, lineno, colno, error) {
  document.body.innerHTML = `
    <div style="direction:rtl;padding:20px;color:#b91c1c;font-family:Arial">
      <h2>حدث خطأ في تشغيل المنصة</h2>
      <pre style="white-space:pre-wrap">${message}</pre>
      <pre style="white-space:pre-wrap">${error?.stack || ''}</pre>
    </div>
  `
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
