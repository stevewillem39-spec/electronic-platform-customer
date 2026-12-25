import React, { useEffect, useMemo, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import {
  ArrowLeft, BadgeCheck, Check, ChevronLeft, CreditCard, Heart,
  Home, LogOut, Minus, Package, Plus, Search, ShieldCheck,
  ShoppingBag, ShoppingCart, SlidersHorizontal, Sparkles, Truck,
  X, RefreshCw, ClipboardList, MapPin, Phone, UserRound, Trash2, Bell
} from 'lucide-react'

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)

const money = value => new Intl.NumberFormat('ar-IQ').format(Number(value || 0)) + ' د.ع'

function normalizeSearchText(value) {
  return String(value ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

function urlBase64ToUint8Array(value) {
  const padding = '='.repeat((4 - value.length % 4) % 4)
  const base64 = (value + padding).replace(/-/g, '+').replace(/_/g, '/')
  const raw = atob(base64)
  return Uint8Array.from(raw, char => char.charCodeAt(0))
}
const statusLabels = {
  pending: 'بانتظار الموافقة',
  accepted: 'تم قبول الطلب',
  preparing: 'قيد التجهيز',
  ready: 'جاهز للاستلام',
  received: 'تم الاستلام',
  cancelled: 'ملغي'
}

export default function App() {
  const [cardNumber, setCardNumber] = useState('')
  const [token, setToken] = useState('')
  const [page, setPage] = useState('login')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [pushEnabled, setPushEnabled] = useState(false)
  const [pushBusy, setPushBusy] = useState(false)
  const [products, setProducts] = useState([])
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [productGallery, setProductGallery] = useState([])
  const [galleryIndex, setGalleryIndex] = useState(0)
  const [galleryExpanded, setGalleryExpanded] = useState(false)
  const [favorites, setFavorites] = useState(() => {
    try { return JSON.parse(localStorage.getItem('customer-favorites') || '[]') } catch { return [] }
  })
  const [compareIds, setCompareIds] = useState([])
  const [showCompare, setShowCompare] = useState(false)
  useEffect(() => {
    try { localStorage.setItem('customer-favorites', JSON.stringify(favorites)) } catch {}
  }, [favorites])
  const [categories, setCategories] = useState([])
  const [categoryId, setCategoryId] = useState('')
  const [search, setSearch] = useState('')
  const [sortOrder, setSortOrder] = useState('featured')
  const [availableOnly, setAvailableOnly] = useState(false)
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem('customer-cart') || '[]') } catch { return [] }
  })
  useEffect(() => {
    try { localStorage.setItem('customer-cart', JSON.stringify(cart)) } catch {}
  }, [cart])
  const [orders, setOrders] = useState([])
  const [orderFilter, setOrderFilter] = useState('all')
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerAddress, setCustomerAddress] = useState('')
  const [notes, setNotes] = useState('')

  async function withPrimaryProductImages(list) {
    const items = Array.isArray(list) ? list : []
    return items.map(product => {
      const images = Array.isArray(product.product_images) ? product.product_images : []
      return {
        ...product,
        image_url: product.image_url || images[0]?.image_url || null
      }
    })
  }

  useEffect(() => {
    let active = true
    async function loadProductGallery() {
      if (!selectedProduct?.id) {
        setProductGallery([])
        setGalleryIndex(0)
        setGalleryExpanded(false)
        return
      }
      setGalleryIndex(0)
      setGalleryExpanded(false)
      const rows = Array.isArray(selectedProduct.product_images)
        ? [...selectedProduct.product_images]
          .filter(row => row?.image_url)
          .sort((a, b) => Number(Boolean(b.is_primary)) - Number(Boolean(a.is_primary)) || Number(a.sort_order || 0) - Number(b.sort_order || 0))
        : []
      const seen = new Set()
      const combined = rows.filter(row => {
        if (seen.has(row.image_url)) return false
        seen.add(row.image_url)
        return true
      })
      if (selectedProduct.image_url && !seen.has(selectedProduct.image_url)) {
        combined.unshift({ id: 'main-image', image_url: selectedProduct.image_url, color: null, is_primary: true, sort_order: 0 })
      }
      setProductGallery(combined)
    }
    loadProductGallery()
    return () => { active = false }
  }, [selectedProduct?.id])

  function moveGallery(delta) {
    setGalleryIndex(index => {
      const count = productGallery.length
      return count ? (index + delta + count) % count : 0
    })
  }

  useEffect(() => {
    if (!selectedProduct) return
    const onGalleryKey = event => {
      if (event.key === 'Escape') {
        setGalleryExpanded(false)
        setSelectedProduct(null)
      } else if (event.key === 'ArrowRight') {
        setGalleryIndex(index => productGallery.length ? (index + 1) % productGallery.length : 0)
      } else if (event.key === 'ArrowLeft') {
        setGalleryIndex(index => productGallery.length ? (index - 1 + productGallery.length) % productGallery.length : 0)
      }
    }
    window.addEventListener('keydown', onGalleryKey)
    return () => window.removeEventListener('keydown', onGalleryKey)
  }, [selectedProduct?.id, productGallery.length])

  const galleryTouchStart = event => { event.currentTarget.dataset.touchX = String(event.touches[0].clientX) }
  const galleryTouchEnd = event => {
    const start = Number(event.currentTarget.dataset.touchX || 0)
    const delta = event.changedTouches[0].clientX - start
    if (Math.abs(delta) > 45) moveGallery(delta < 0 ? 1 : -1)
  }

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/service-worker.js').catch(() => {})
    }
  }, [])

  async function api(action, payload = {}, accessToken = token) {
    const { data, error } = await supabase.functions.invoke('customer-api', {
      body: { action, ...payload },
      headers: { Authorization: 'Bearer ' + accessToken }
    })
    if (error || !data?.success) {
      throw new Error(data?.error || error?.message || 'تعذر تنفيذ العملية')
    }
    return data
  }

  async function login(event) {
    event.preventDefault()
    setLoading(true)
    setMessage('')
    try {
      const { data, error } = await supabase.functions.invoke('salary-card-login', {
        body: { card_number: cardNumber.trim() }
      })
      if (error || !data?.success || !data?.access_token) {
        throw new Error(data?.error || 'البطاقة غير معتمدة')
      }
      const accessToken = data.access_token
      const [categoryData, productData] = await Promise.all([
        api('categories', {}, accessToken),
        api('products', {}, accessToken)
      ])
      const latestProducts = await withPrimaryProductImages(productData.products || [])
      let adjustedCart = false
      setCart(current => current.flatMap(item => {
        const latest = latestProducts.find(product => product.id === item.id)
        if (!latest || Number(latest.available_stock) < 1) {
          adjustedCart = true
          return []
        }
        const quantity = Math.min(Number(item.quantity) || 1, Number(latest.available_stock))
        if (quantity !== item.quantity || item.selling_price !== latest.selling_price) adjustedCart = true
        return [{ ...latest, quantity }]
      }))
      setToken(accessToken)
      if ('serviceWorker' in navigator && 'Notification' in window) {
        navigator.serviceWorker.ready.then(async registration => {
          const subscription = await registration.pushManager.getSubscription()
          setPushEnabled(Boolean(subscription && Notification.permission === 'granted'))
        }).catch(() => {})
      }
      setCategories(categoryData.categories || [])
      setProducts(latestProducts)
      setPage('shop')
      setMessage(adjustedCart ? 'تم تحديث السلة حسب الأسعار والكميات المتوفرة حالياً.' : '')
    } catch (error) {
      setMessage(error.message || 'تعذر تسجيل الدخول حالياً')
    } finally {
      setLoading(false)
    }
  }

  async function refreshProducts(nextCategory = categoryId) {
    setLoading(true)
    try {
      const data = await api('products', nextCategory ? { category_id: nextCategory } : {})
      setProducts(await withPrimaryProductImages(data.products || []))
      setCategoryId(nextCategory)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  async function showOrders() {
    setLoading(true)
    try {
      const data = await api('orders')
      setOrders(data.orders || [])
      setPage('orders')
      setMessage('')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  function toggleFavorite(product) {
    setFavorites(current => current.includes(product.id) ? current.filter(id => id !== product.id) : [...current, product.id])
  }

  function toggleCompare(product) {
    setCompareIds(current => {
      if (current.includes(product.id)) return current.filter(id => id !== product.id)
      if (current.length >= 3) {
        setMessage('يمكنك مقارنة ثلاثة منتجات كحد أقصى في الوقت نفسه.')
        return current
      }
      return [...current, product.id]
    })
  }

  function addToCart(product) {
    if (Number(product.available_stock) < 1) return
    setCart(current => {
      const found = current.find(item => item.id === product.id)
      if (found) {
        return current.map(item => item.id === product.id
          ? { ...item, quantity: Math.min(item.quantity + 1, Number(product.available_stock)) }
          : item)
      }
      return [...current, { ...product, quantity: 1 }]
    })
  }

  function changeQuantity(id, delta) {
    setCart(current => current.map(item => item.id === id
      ? { ...item, quantity: Math.min(Number(item.available_stock), item.quantity + delta) }
      : item).filter(item => item.quantity > 0))
  }

  async function submitOrder(event) {
    event.preventDefault()
    if (!cart.length) return
    if (!customerName.trim() || !customerPhone.trim() || !customerAddress.trim()) {
      setMessage('يرجى إكمال الاسم ورقم الهاتف وعنوان الاستلام')
      return
    }
    setLoading(true)
    setMessage('')
    try {
      await api('create_order', {
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        customer_address: customerAddress.trim(),
        notes,
        items: cart.map(item => ({ product_id: item.id, quantity: item.quantity }))
      })
      setCart([])
      setNotes('')
      await showOrders()
      setMessage('تم إرسال طلبك بنجاح.')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  function logout() {
    setToken('')
    setPushEnabled(false)
    setCardNumber('')
    setCart([])
    setOrders([])
    setProducts([])
    setCategories([])
    setPage('login')
    setMessage('')
  }

  async function enablePushNotifications() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
      setMessage('هذا المتصفح لا يدعم إشعارات الهاتف.')
      return
    }
    setPushBusy(true)
    setMessage('')
    try {
      let permission = Notification.permission
      if (permission !== 'granted') permission = await Notification.requestPermission()
      if (permission !== 'granted') throw new Error('لم يتم السماح بإشعارات المنصة. فعّلها من إعدادات الموقع في المتصفح.')
      const registration = await navigator.serviceWorker.register('/service-worker.js')
      const { data: keyData, error: keyError } = await supabase.functions.invoke('push-notifications', {
        body: { action: 'public_key' },
        headers: { Authorization: 'Bearer ' + token }
      })
      if (keyError || !keyData?.success || !keyData?.public_key) throw new Error(keyData?.error || 'تعذر تهيئة خدمة الإشعارات.')
      let subscription = await registration.pushManager.getSubscription()
      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(keyData.public_key)
        })
      }
      const { data, error } = await supabase.functions.invoke('push-notifications', {
        body: { action: 'subscribe', subscription: subscription.toJSON() },
        headers: { Authorization: 'Bearer ' + token }
      })
      if (error || !data?.success) throw new Error(data?.error || 'تعذر حفظ اشتراك الإشعارات.')
      setPushEnabled(true)
      setMessage('تم تفعيل إشعارات الطلبات على هذا الجهاز.')
    } catch (error) {
      setMessage(error.message || 'تعذر تفعيل الإشعارات حالياً.')
    } finally {
      setPushBusy(false)
    }
  }

  const visibleProducts = useMemo(() => {
    const filtered = products.filter(product => {
      if (page === 'favorites' && !favorites.includes(product.id)) return false
      if (availableOnly && Number(product.available_stock) < 1) return false
      const terms = normalizeSearchText(search).split(/\s+/).filter(Boolean)
      if (!terms.length) return true
      const specificationText = product.specifications && typeof product.specifications === 'object'
        ? Object.entries(product.specifications).flatMap(([key, value]) => [key, value]).join(' ')
        : ''
      const searchable = normalizeSearchText([
        product.name,
        product.model_number,
        product.sku,
        product.brand,
        product.brand_name,
        product.category_name,
        product.category?.name,
        product.categories?.name,
        Array.isArray(product.colors) ? product.colors.join(' ') : product.colors,
        specificationText
      ].filter(Boolean).join(' '))
      return terms.every(term => searchable.includes(term))
    })
    return [...filtered].sort((a, b) => {
      if (sortOrder === 'price-asc') return Number(a.selling_price || 0) - Number(b.selling_price || 0)
      if (sortOrder === 'price-desc') return Number(b.selling_price || 0) - Number(a.selling_price || 0)
      if (sortOrder === 'name') return String(a.name || '').localeCompare(String(b.name || ''), 'ar')
      if (sortOrder === 'stock') return Number(b.available_stock || 0) - Number(a.available_stock || 0)
      return 0
    })
  }, [products, search, favorites, page, sortOrder, availableOnly])

  const total = cart.reduce((sum, item) => sum + Number(item.selling_price || 0) * item.quantity, 0)
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const filteredOrders = orderFilter === 'all' ? orders : orders.filter(order => order.status === orderFilter)

  const compareProducts = products.filter(product => compareIds.includes(product.id))
  const compareSpecificationKeys = [...new Set(compareProducts.flatMap(product =>
    Object.keys(product.specifications && typeof product.specifications === 'object' ? product.specifications : {})
  ))]

  return (
    <div dir="rtl" className="app-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <header className="topbar">
        <div className="topbar-inner">
          <button className="brand" onClick={() => token && setPage('shop')} aria-label="الرئيسية">
            <span className="brand-mark"><ShoppingBag size={23} /></span>
            <span className="brand-copy">
              <strong>المنصة الإلكترونية</strong>
              <small>بوابتك للتسوق والخدمات</small>
            </span>
          </button>
          <div className="topbar-actions">
            {token && <span className="verified-pill"><ShieldCheck size={15} /> بطاقة معتمدة</span>}
            {token && <button className="icon-button logout-button" onClick={logout}><LogOut size={17} /><span>خروج</span></button>}
          </div>
        </div>
      </header>

      {page === 'login' ? (
        <main className="login-layout">
          <section className="welcome-panel">
            <div className="eyebrow"><Sparkles size={15} /> تجربة تسوق أسهل وأسرع</div>
            <h1>كل احتياجاتك،<br /><span>بخطوة واحدة.</span></h1>
            <p className="welcome-text">تصفح المنتجات، أنشئ طلبك، وتابع كل تحديثاته من مكان واحد وبواجهة صُممت لتكون بسيطة وواضحة.</p>
            <div className="feature-grid">
              <div className="feature-card"><span><Package size={20} /></span><b>منتجات متنوعة</b><small>اكتشف الكتالوج بسهولة</small></div>
              <div className="feature-card"><span><Truck size={20} /></span><b>متابعة الطلبات</b><small>اعرف حالة طلبك أولاً بأول</small></div>
              <div className="feature-card"><span><ShieldCheck size={20} /></span><b>دخول موثوق</b><small>للبطاقات المعتمدة فقط</small></div>
            </div>
            <div className="welcome-foot"><span className="gold-line" /> تسوق بثقة وراحة</div>
          </section>

          <section className="login-card">
            <div className="login-emblem"><CreditCard size={30} /></div>
            <div className="login-heading">
              <span className="sub-label">مرحباً بك من جديد</span>
              <h2>دخول الزبائن</h2>
              <p>أدخل رقم بطاقة المهندس في الخانة الموجودة على البطاقة</p>
            </div>
            <form onSubmit={login} className="login-form">
              <div className="card-preview" aria-label="تصميم توضيحي لحقل رقم البطاقة">
                <div className="preview-top"><span className="preview-monogram">AM</span><span className="preview-orbit" /></div>
                <div className="preview-chip"><i /><i /><i /><i /><i /><i /></div>
                <div className="preview-band">
                  <label htmlFor="card-number">رقم البطاقة</label>
                  <input id="card-number" required value={cardNumber} onChange={event => setCardNumber(event.target.value)} inputMode="numeric" dir="ltr" placeholder="•••• •••• ••••" />
                  <span className="preview-dot" />
                </div>
                <small>تصميم توضيحي — لا يمثل وثيقة اعتماد</small>
              </div>
              <button className="primary-button login-submit" disabled={loading}>
                {loading ? <><span className="spinner" /> جارٍ التحقق...</> : <>الدخول إلى المنصة <ArrowLeft size={18} /></>}
              </button>
            </form>
            {message && <div className="notice"><X size={17} />{message}</div>}
            <div className="security-note"><ShieldCheck size={16} /> الدخول متاح للبطاقات التي وافقت عليها الإدارة فقط.</div>
          </section>
        </main>
      ) : (
        <main className="store-container">
          <section className="store-heading">
            <div>
              <div className="eyebrow"><BadgeCheck size={15} /> تم التحقق من اعتماد بطاقتك</div>
              <h1>{page === 'shop' ? 'اكتشف المنتجات' : page === 'cart' ? 'سلة مشترياتك' : page === 'favorites' ? 'منتجاتك المفضلة' : 'طلباتي'}</h1>
              <p>{page === 'shop' ? 'اختر ما تحتاجه وأضفه إلى سلتك بكل سهولة.' : page === 'cart' ? 'راجع المنتجات وبيانات الاستلام قبل تأكيد الطلب.' : page === 'favorites' ? 'احتفظ بالمنتجات التي أعجبتك للعودة إليها بسهولة.' : 'تابع حالة طلباتك وتفاصيلها في أي وقت.'}</p>
            </div>
            <div className="heading-actions">
              <button className="outline-button" onClick={enablePushNotifications} disabled={pushBusy || pushEnabled}>
                <Bell size={16} /> {pushBusy ? 'جارٍ التفعيل...' : pushEnabled ? 'الإشعارات مفعّلة' : 'تفعيل إشعارات الطلبات'}
              </button>
              <button className="outline-button" onClick={() => refreshProducts('')}><RefreshCw size={16} /> تحديث المنتجات</button>
            </div>
          </section>

          <nav className="desktop-tabs">
            <button className={page === 'shop' ? 'tab active' : 'tab'} onClick={() => setPage('shop')}><Home size={17} /> المنتجات</button>
            <button className={page === 'cart' ? 'tab active' : 'tab'} onClick={() => setPage('cart')}><ShoppingCart size={17} /> السلة <span className="count-badge">{cartCount}</span></button>
            <button className={page === 'favorites' ? 'tab active' : 'tab'} onClick={() => setPage('favorites')}><Heart size={17} /> المفضلة <span className="count-badge">{favorites.length}</span></button>
            <button className={page === 'orders' ? 'tab active' : 'tab'} onClick={showOrders}><ClipboardList size={17} /> طلباتي</button>
          </nav>

          {message && <div className="notice page-notice"><Check size={17} />{message}</div>}

          {(page === 'shop' || page === 'favorites') && (
            <>
              {page === 'shop' && (
                <section className="storefront-home">
                  <div className="storefront-search"><Search size={21}/><input value={search} onChange={event => setSearch(event.target.value)} placeholder="ابحث عن منتج أو ماركة..." aria-label="البحث عن منتج أو ماركة"/><button type="button" onClick={() => setSearch('')} aria-label="مسح البحث"><X size={17}/></button></div>
                  {!search && !categoryId && products.filter(product => product.image_url).length > 0 && (
                    <div className="storefront-banners" aria-label="منتجات مختارة">
                      {products.filter(product => product.image_url).slice(0,3).map((product,index) => <button type="button" className={`storefront-banner storefront-banner-${index+1}`} key={product.id} onClick={() => setSelectedProduct(product)}><img src={product.image_url} alt="" loading="lazy"/><span className="storefront-banner-copy"><small>{['تسوق واكتشف','اختيارات مميزة','متوفر الآن'][index]}</small><b>{product.name}</b><strong>{money(product.selling_price)}</strong></span></button>)}
                    </div>
                  )}
                  {categories.length > 0 && <section className="storefront-categories"><div className="storefront-section-heading"><h2>تسوق حسب الأقسام</h2><span>اكتشف ما يناسبك</span></div><div className="storefront-category-grid">
                    <button type="button" className={!categoryId ? 'storefront-category active' : 'storefront-category'} onClick={() => refreshProducts('')}><span className="storefront-category-icon all"><Package size={25}/></span><b>كل المنتجات</b></button>
                    {categories.slice(0,11).map((category,index) => <button type="button" key={category.id} className={categoryId === category.id ? 'storefront-category active' : 'storefront-category'} onClick={() => refreshProducts(category.id)}><span className={`storefront-category-icon tone-${index%6}`}><Package size={25}/></span><b>{category.name}</b></button>)}
                  </div></section>}
                  <div className="storefront-products-heading"><div><span>مختارة بعناية</span><h2>{categoryId ? categories.find(item => item.id === categoryId)?.name || 'منتجات القسم' : 'تسوق المنتجات'}</h2></div><div className="storefront-product-tools"><select className="catalog-select" value={sortOrder} onChange={event => setSortOrder(event.target.value)} aria-label="ترتيب المنتجات"><option value="featured">الأحدث والأبرز</option><option value="price-asc">السعر: الأقل أولاً</option><option value="price-desc">السعر: الأعلى أولاً</option><option value="name">الاسم أبجدياً</option><option value="stock">الأكثر توفراً</option></select><label className="stock-filter"><input type="checkbox" checked={availableOnly} onChange={event => setAvailableOnly(event.target.checked)}/> متوفر</label></div></div>
                </section>
              )}
              {loading ? <LoadingState /> : visibleProducts.length ? (
                <div className="product-grid">
                  {visibleProducts.map(product => (
                    <article className="product-card" key={product.id} onClick={() => setSelectedProduct(product)} role="button" tabIndex={0} onKeyDown={event => event.key === "Enter" && setSelectedProduct(product)} aria-label={"تفاصيل " + product.name}>
                      <div className="product-image">
                        <button className={favorites.includes(product.id) ? "favorite-button is-favorite" : "favorite-button"} onClick={event => { event.stopPropagation(); toggleFavorite(product) }} aria-label={favorites.includes(product.id) ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}><Heart size={17} fill={favorites.includes(product.id) ? "currentColor" : "none"} /></button>
                        {product.image_url && <img src={product.image_url} alt={product.name} loading="lazy" decoding="async" onError={event => event.currentTarget.parentElement.classList.add('image-failed')} />}
                        <div className={product.image_url ? "image-placeholder fallback-placeholder" : "image-placeholder"}><Package size={45} /><small>الصورة غير متاحة</small></div>
                        <span className={Number(product.available_stock) > 0 ? 'stock-tag' : 'stock-tag unavailable'}>{Number(product.available_stock) > 0 ? 'متوفر' : 'نفد المخزون'}</span>
                        <span className="image-shine" />
                      </div>
                      <div className="product-info">
                        <div className="product-meta">{product.model_number ? 'موديل ' + product.model_number : 'منتج من المنصة'}</div>
                        <h3>{product.name}</h3>
                        <div className="product-bottom">
                          <div><strong>{money(product.selling_price)}</strong><small>السعر النهائي</small></div>
                          <div className="product-card-actions">
                            <button type="button" className={compareIds.includes(product.id) ? 'compare-card-button selected' : 'compare-card-button'} onClick={event => { event.stopPropagation(); toggleCompare(product) }} aria-pressed={compareIds.includes(product.id)}>{compareIds.includes(product.id) ? 'تمت الإضافة' : 'قارن'}</button>
                            <button className="add-button" disabled={Number(product.available_stock) < 1} onClick={event => { event.stopPropagation(); addToCart(product) }} aria-label="أضف إلى السلة"><Plus size={20} /></button>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : <EmptyState title={page === 'favorites' ? "قائمة المفضلة فارغة" : "لم نعثر على منتجات"} detail={page === 'favorites' ? "اضغط على رمز القلب في أي منتج لإضافته هنا." : "جرّب تغيير كلمة البحث أو اختيار تصنيف آخر."} action={page === 'favorites' ? () => setPage('shop') : undefined} actionText={page === 'favorites' ? "تصفح المنتجات" : undefined} />}
            </>
          )}

          {page === 'cart' && (
            <div className="cart-layout">
              <section className="cart-items">
                <div className="section-title"><h2>المنتجات المختارة</h2><span>{cartCount} قطعة</span></div>
                {cart.length ? cart.map(item => (
                  <article className="cart-item" key={item.id}>
                    <div className="cart-thumb">{item.image_url ? <img src={item.image_url} alt={item.name} /> : <Package size={26} />}</div>
                    <div className="cart-item-copy"><b>{item.name}</b><span>{money(item.selling_price)}</span></div>
                    <div className="quantity-control">
                      <button onClick={() => changeQuantity(item.id, -1)} aria-label="تقليل"><Minus size={15} /></button>
                      <b>{item.quantity}</b>
                      <button onClick={() => changeQuantity(item.id, 1)} disabled={item.quantity >= Number(item.available_stock)} aria-label="زيادة"><Plus size={15} /></button>
                    </div>
                    <button className="remove-button" onClick={() => setCart(current => current.filter(row => row.id !== item.id))} aria-label="حذف"><Trash2 size={17} /></button>
                  </article>
                )) : <EmptyState title="سلتك فارغة حالياً" detail="تصفح المنتجات وأضف ما يناسبك إلى السلة." action={() => setPage('shop')} actionText="تصفح المنتجات" />}
              </section>
              <form onSubmit={submitOrder} className="checkout-card">
                <div className="section-title"><h2>بيانات الاستلام</h2><MapPin size={18} /></div>
                <label>الاسم الكامل</label><div className="checkout-input"><UserRound size={17} /><input required value={customerName} onChange={event => setCustomerName(event.target.value)} placeholder="اكتب اسمك الكامل" /></div>
                <label>رقم الهاتف</label><div className="checkout-input"><Phone size={17} /><input required value={customerPhone} onChange={event => setCustomerPhone(event.target.value)} inputMode="tel" placeholder="رقم للتواصل" /></div>
                <label>عنوان الاستلام</label><textarea required value={customerAddress} onChange={event => setCustomerAddress(event.target.value)} placeholder="المحافظة، المنطقة، وأقرب نقطة دالة" rows={3} />
                <label>ملاحظات إضافية <span className="optional-label">اختياري</span></label><textarea value={notes} onChange={event => setNotes(event.target.value)} placeholder="أي تفاصيل ترغب بإضافتها..." rows={2} />
                <div className="total-row"><span>المجموع الكلي</span><strong>{money(total)}</strong></div>
                <button className="primary-button confirm-button" disabled={!cart.length || loading}>{loading ? 'جارٍ إرسال الطلب...' : <>تأكيد إرسال الطلب <ArrowLeft size={18} /></>}</button>
                <p className="checkout-hint"><ShieldCheck size={14} /> لن يتم اعتماد الطلب إلا بعد مراجعته من الإدارة.</p>
              </form>
            </div>
          )}

          {page === 'orders' && (
            loading ? <LoadingState /> : orders.length ? (
              <div className="orders-page">
                <div className="orders-toolbar">
                  <span><b>{orders.length}</b> طلبات مسجلة</span>
                  <button className="outline-button" onClick={showOrders}><RefreshCw size={15} /> تحديث الطلبات</button>
                </div>
                <div className="order-filters" aria-label="تصفية الطلبات">
                  {[['all','الكل'],['pending','بانتظار الموافقة'],['accepted','مقبول'],['preparing','قيد التجهيز'],['ready','جاهز للاستلام'],['received','مستلم'],['cancelled','ملغي']].map(([value,label]) => <button key={value} className={orderFilter === value ? 'order-filter active' : 'order-filter'} onClick={() => setOrderFilter(value)}>{label}<span>{value === 'all' ? orders.length : orders.filter(order => order.status === value).length}</span></button>)}
                </div>
                {filteredOrders.length ? <div className="orders-list">
                  {filteredOrders.map(order => {
                    const cancelled = order.status === 'cancelled'
                    const itemCount = (order.order_items || []).reduce((sum, item) => sum + Number(item.quantity || 0), 0)
                    return (
                      <article className={order.status === 'ready' ? 'order-card order-card-ready' : 'order-card'} key={order.id}>
                        <div className="order-top">
                          <div><span className="order-number">طلب رقم {order.order_number}</span><small>{new Date(order.created_at).toLocaleString('ar-IQ', { dateStyle: 'medium', timeStyle: 'short' })}</small></div>
                          <span className={'order-status status-' + order.status}>{statusLabels[order.status] || order.status}</span>
                        </div>
                        {order.status === 'ready' && <div className="order-ready-banner"><span className="order-ready-icon"><Check size={17} /></span><span><b>طلبك جاهز للاستلام</b><small>يمكنك استلام طلبك الآن. وصلك إشعار عند اكتمال التجهيز.</small></span></div>}
                        {cancelled && (
                          <div className="order-cancelled"><X size={17} /><span><b>تم إلغاء هذا الطلب</b><small>إذا كنت بحاجة للمساعدة، يرجى التواصل مع إدارة المنصة.</small></span></div>
                        )}
                        <div className="order-items-heading"><b>تفاصيل المنتجات</b><span>{itemCount} قطعة</span></div>
                        <div className="order-lines">{(order.order_items || []).map((item, index) => <div className="order-line" key={item.id || index}><span>{item.product_name} <b>× {item.quantity}</b></span><strong>{money(item.subtotal)}</strong></div>)}</div>
                        <div className="order-total"><span>إجمالي الطلب</span><strong>{money(order.total)}</strong></div>
                        <button className="order-detail-button" onClick={() => setSelectedOrder(order)}>عرض تفاصيل الطلب <ArrowLeft size={16} /></button>
                      </article>
                    )
                  })}
                </div> : <EmptyState title="لا توجد طلبات بهذه الحالة" detail="جرّب اختيار حالة أخرى لعرض طلباتك." />}
              </div>
            ) : <EmptyState title="لا توجد طلبات حتى الآن" detail="عندما تؤكد طلبك سيظهر هنا لتتمكن من متابعة حالته." action={() => setPage('shop')} actionText="ابدأ التسوق" />
          )}

          {compareProducts.length > 0 && (
            <div className="compare-tray">
              <div><b>مقارنة المنتجات</b><span>{compareProducts.length} من 3 منتجات</span></div>
              <div className="compare-tray-actions">
                <button type="button" className="compare-clear" onClick={() => { setCompareIds([]); setShowCompare(false) }}>مسح</button>
                <button type="button" className="compare-open" disabled={compareProducts.length < 2} onClick={() => setShowCompare(true)}>قارن الآن</button>
              </div>
            </div>
          )}
          <footer className="store-footer">© المنصة الإلكترونية <span>•</span> تسوق بثقة</footer>
        </main>
      )}


      {selectedProduct && (
        <div className="product-modal-backdrop" onClick={() => setSelectedProduct(null)}>
          <section className="product-modal" role="dialog" aria-modal="true" aria-label="تفاصيل المنتج" onClick={event => event.stopPropagation()}>
            <button className={favorites.includes(selectedProduct.id) ? "product-modal-favorite is-favorite" : "product-modal-favorite"} onClick={() => toggleFavorite(selectedProduct)} aria-label="تبديل المفضلة"><Heart size={19} fill={favorites.includes(selectedProduct.id) ? "currentColor" : "none"} /></button>
            <button className="product-modal-close" onClick={() => setSelectedProduct(null)} aria-label="إغلاق"><X size={19} /></button>
            <div className="product-modal-image product-gallery" onTouchStart={galleryTouchStart} onTouchEnd={galleryTouchEnd}>
              {productGallery.length > 0 ? (
                <>
                  <img src={productGallery[galleryIndex]?.image_url} alt={selectedProduct.name + ' - صورة ' + (galleryIndex + 1)} onClick={() => setGalleryExpanded(true)} onError={event => event.currentTarget.parentElement.classList.add('image-failed')} />
                  {productGallery.length > 1 && <>
                    <button className="gallery-arrow gallery-prev" onClick={() => moveGallery(-1)} aria-label="الصورة السابقة"><ChevronLeft size={20} /></button>
                    <button className="gallery-arrow gallery-next" onClick={() => moveGallery(1)} aria-label="الصورة التالية"><ChevronLeft size={20} /></button>
                    <div className="gallery-dots" aria-label="مؤشر الصور">
                      {productGallery.map((image, index) => <button key={image.id || index} className={index === galleryIndex ? 'gallery-dot active' : 'gallery-dot'} onClick={() => setGalleryIndex(index)} aria-label={'عرض الصورة ' + (index + 1)} />)}
                    </div>
                    <span className="gallery-counter">{galleryIndex + 1} / {productGallery.length}</span>
                  </>}
                  {productGallery[galleryIndex]?.color && <span className="gallery-color">{productGallery[galleryIndex].color}</span>}
                </>
              ) : <div className="product-modal-image-fallback visible"><Package size={58} /><small>صورة المنتج غير متاحة حالياً</small></div>}
            </div>
            {productGallery.length > 1 && (
              <div className="gallery-thumbnails" aria-label="صور المنتج المصغرة">
                {productGallery.map((image, index) => (
                  <button
                    type="button"
                    key={image.id || image.image_url || index}
                    className={index === galleryIndex ? 'gallery-thumbnail active' : 'gallery-thumbnail'}
                    onClick={() => setGalleryIndex(index)}
                    aria-label={`اختيار الصورة ${index + 1}`}
                    aria-pressed={index === galleryIndex}
                  >
                    <img src={image.image_url} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
            <div className="product-modal-content">
              <span className="product-modal-kicker">تفاصيل المنتج</span>
              <h2>{selectedProduct.name}</h2>
              <p className="product-modal-model">{selectedProduct.model_number ? 'الموديل: ' + selectedProduct.model_number : 'منتج من المنصة'}</p>
              <div className="product-modal-price">{money(selectedProduct.selling_price)}</div>
              <div className="product-modal-facts">
                {selectedProduct.sku && <div><span>رمز المنتج</span><b>{selectedProduct.sku}</b></div>}
                <div><span>حالة التوفر</span><b className={Number(selectedProduct.available_stock) > 0 ? 'available-text' : 'unavailable-text'}>{Number(selectedProduct.available_stock) > 0 ? 'متوفر (' + selectedProduct.available_stock + ')' : 'نفد المخزون'}</b></div>
              </div>
              <button className="primary-button product-modal-add" disabled={Number(selectedProduct.available_stock) < 1} onClick={() => { addToCart(selectedProduct); setSelectedProduct(null) }}>
                <ShoppingCart size={18} /> أضف إلى السلة
              </button>
            </div>
          </section>
        </div>
      )}

      {showCompare && compareProducts.length > 1 && (
        <div className="product-modal-backdrop compare-backdrop" onClick={() => setShowCompare(false)}>
          <section className="compare-modal" role="dialog" aria-modal="true" aria-label="مقارنة المنتجات" onClick={event => event.stopPropagation()}>
            <div className="compare-modal-heading">
              <div><span>مقارنة مباشرة</span><h2>اختر الأنسب لك</h2></div>
              <button className="product-modal-close" onClick={() => setShowCompare(false)} aria-label="إغلاق"><X size={19} /></button>
            </div>
            <div className="compare-table-wrap">
              <table className="compare-table">
                <thead><tr>
                  <th>المواصفة</th>
                  {compareProducts.map(product => <th key={product.id}>
                    <div className="compare-product-head">
                      {product.image_url ? <img src={product.image_url} alt={product.name} /> : <span className="compare-image-empty"><Package size={22} /></span>}
                      <b>{product.name}</b>
                      <button type="button" onClick={() => toggleCompare(product)}>إزالة</button>
                    </div>
                  </th>)}
                </tr></thead>
                <tbody>
                  <tr><th>السعر</th>{compareProducts.map(product => <td key={product.id}><strong className="compare-price">{money(product.selling_price)}</strong></td>)}</tr>
                  <tr><th>الموديل</th>{compareProducts.map(product => <td key={product.id}>{product.model_number || '—'}</td>)}</tr>
                  <tr><th>رمز المنتج</th>{compareProducts.map(product => <td key={product.id}>{product.sku || '—'}</td>)}</tr>
                  <tr><th>التوفر</th>{compareProducts.map(product => <td key={product.id}><span className={Number(product.available_stock) > 0 ? 'compare-available' : 'compare-unavailable'}>{Number(product.available_stock) > 0 ? 'متوفر (' + product.available_stock + ')' : 'نفد المخزون'}</span></td>)}</tr>
                  <tr><th>الألوان</th>{compareProducts.map(product => <td key={product.id}>{Array.isArray(product.colors) && product.colors.length ? product.colors.join('، ') : '—'}</td>)}</tr>
                  {compareSpecificationKeys.map(key => <tr key={key}><th>{key}</th>{compareProducts.map(product => {
                    const value = product.specifications && typeof product.specifications === 'object' ? product.specifications[key] : null
                    return <td key={product.id}>{value == null ? '—' : typeof value === 'object' ? JSON.stringify(value) : String(value)}</td>
                  })}</tr>)}
                  <tr><th>الإجراء</th>{compareProducts.map(product => <td key={product.id}><button className="compare-add-cart" disabled={Number(product.available_stock) < 1} onClick={() => { addToCart(product); setShowCompare(false) }}>أضف إلى السلة</button></td>)}</tr>
                </tbody>
              </table>
            </div>
            <p className="compare-note">تُعرض المقارنة اعتماداً على المعلومات المسجلة لهذا المنتج في الكتالوج.</p>
          </section>
        </div>
      )}

      {galleryExpanded && productGallery[galleryIndex] && (
        <div className="gallery-lightbox" onClick={() => setGalleryExpanded(false)}>
          <button className="gallery-lightbox-close" onClick={() => setGalleryExpanded(false)} aria-label="إغلاق"><X size={22} /></button>
          <img src={productGallery[galleryIndex].image_url} alt={selectedProduct?.name || 'صورة المنتج'} onClick={event => event.stopPropagation()} />
          {productGallery.length > 1 && <>
            <button className="gallery-lightbox-arrow gallery-lightbox-prev" onClick={event => { event.stopPropagation(); moveGallery(-1) }} aria-label="الصورة السابقة"><ChevronLeft size={25} /></button>
            <button className="gallery-lightbox-arrow gallery-lightbox-next" onClick={event => { event.stopPropagation(); moveGallery(1) }} aria-label="الصورة التالية"><ChevronLeft size={25} /></button>
          </>}
        </div>
      )}

      {selectedOrder && (
        <div className="product-modal-backdrop order-detail-backdrop" onClick={() => setSelectedOrder(null)}>
          <section className="order-detail-modal order-detail-premium" role="dialog" aria-modal="true" aria-label="تفاصيل الطلب" onClick={event => event.stopPropagation()}>
            <button className="product-modal-close" onClick={() => setSelectedOrder(null)} aria-label="إغلاق"><X size={19} /></button>
            <div className="order-detail-hero">
              <span className="order-detail-hero-icon"><Package size={25} /></span>
              <span className="detail-eyebrow">ملخص طلبك</span>
              <h2>طلب رقم {selectedOrder.order_number}</h2>
              <p><ClipboardList size={14} /> {new Date(selectedOrder.created_at).toLocaleString("ar-IQ", { dateStyle: "full", timeStyle: "short" })}</p>
              <span className={"order-status status-" + selectedOrder.status}>{statusLabels[selectedOrder.status] || selectedOrder.status}</span>
            </div>
            {selectedOrder.status === "ready" && <div className="detail-state-message ready"><Check size={19} /><span><b>طلبك جاهز للاستلام</b><small>يمكنك التوجه لاستلام طلبك. ستصلك إشعارات المنصة عند وجود تحديثات مهمة.</small></span></div>}
            {selectedOrder.status === "received" && <div className="detail-state-message received"><BadgeCheck size={19} /><span><b>تم استلام الطلب</b><small>شكراً لاستخدامك المنصة الإلكترونية.</small></span></div>}
            {selectedOrder.status === "cancelled" && <div className="detail-state-message cancelled"><X size={19} /><span><b>تم إلغاء هذا الطلب</b><small>يرجى التواصل مع إدارة المنصة عند الحاجة للمساعدة.</small></span></div>}
            <div className="detail-section detail-products-section">
              <div className="detail-section-heading"><b>المنتجات المطلوبة</b><span>{(selectedOrder.order_items || []).reduce((sum,item) => sum + Number(item.quantity || 0),0)} قطعة</span></div>
              {(selectedOrder.order_items || []).map((item,index) => <div className="detail-item" key={item.id || index}><div className="detail-item-icon"><Package size={20} /></div><div className="detail-item-name"><b>{item.product_name}</b><small>الكمية: {item.quantity}</small></div><strong>{money(item.subtotal)}</strong></div>)}
              {(!selectedOrder.order_items || !selectedOrder.order_items.length) && <p className="detail-empty">لا تتوفر تفاصيل المنتجات.</p>}
            </div>
            <div className="detail-total-row"><span>الإجمالي الكلي</span><strong>{money(selectedOrder.total)}</strong></div>
            {(selectedOrder.customer_name || selectedOrder.customer_phone || selectedOrder.customer_address || selectedOrder.notes) && <div className="detail-section"><b className="detail-section-title">بيانات الاستلام</b><div className="detail-contact-grid">
              {selectedOrder.customer_name && <div><UserRound size={16} /><span>الاسم</span><b>{selectedOrder.customer_name}</b></div>}
              {selectedOrder.customer_phone && <div><Phone size={16} /><span>الهاتف</span><b dir="ltr">{selectedOrder.customer_phone}</b></div>}
              {selectedOrder.customer_address && <div className="detail-address"><MapPin size={16} /><span>العنوان</span><b>{selectedOrder.customer_address}</b></div>}
              {selectedOrder.notes && <div className="detail-address"><ClipboardList size={16} /><span>ملاحظات</span><b>{selectedOrder.notes}</b></div>}
            </div></div>}
            <button className="detail-close-action" onClick={() => setSelectedOrder(null)}>إغلاق التفاصيل <Check size={17} /></button>
          </section>
        </div>
      )}
      {token && <nav className="mobile-nav">
        <button className={page === 'shop' ? 'mobile-nav-item active' : 'mobile-nav-item'} onClick={() => setPage('shop')}><Home size={20} /><span>الرئيسية</span></button>
        <button className={page === 'cart' ? 'mobile-nav-item active' : 'mobile-nav-item'} onClick={() => setPage('cart')}><ShoppingCart size={20} /><span>السلة</span>{cartCount > 0 && <i>{cartCount}</i>}</button>
        <button className={page === 'favorites' ? 'mobile-nav-item active' : 'mobile-nav-item'} onClick={() => setPage('favorites')}><Heart size={20} /><span>المفضلة</span>{favorites.length > 0 && <i>{favorites.length}</i>}</button>
        <button className={page === 'orders' ? 'mobile-nav-item active' : 'mobile-nav-item'} onClick={showOrders}><ClipboardList size={20} /><span>طلباتي</span></button>
      </nav>}
    </div>
  )
}

function LoadingState() {
  return <div className="empty-state loading-state"><span className="spinner dark-spinner" /><b>جارٍ تحميل البيانات...</b></div>
}

function EmptyState({ title, detail, action, actionText }) {
  return <div className="empty-state"><span className="empty-icon"><ShoppingBag size={27} /></span><b>{title}</b><p>{detail}</p>{action && <button className="outline-button" onClick={action}>{actionText}</button>}</div>
}
