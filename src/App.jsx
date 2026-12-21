
import React, { useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import {
  ShoppingBag, CreditCard, ArrowLeft, ShieldCheck,
  Package, Truck, User, Phone, Loader2
} from 'lucide-react'

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)

export default function App() {
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  async function handleLogin(e) {
    e.preventDefault()
    setMessage('')
    setSuccess(false)

    if (!fullName.trim() || !phone.trim() || !cardNumber.trim()) {
      setMessage('يرجى ملء جميع الحقول')
      return
    }

    setLoading(true)

    const { error } = await supabase
      .from('registration_requests')
      .insert({
        full_name: fullName.trim(),
        phone: phone.trim(),
        engineer_card_number: cardNumber.trim()
      })

    setLoading(false)

    if (error) {
      setMessage('تعذر إرسال الطلب. يرجى المحاولة مرة أخرى.')
      return
    }

    setSuccess(true)
    setMessage('تم إرسال طلبك بنجاح. طلبك الآن قيد مراجعة الإدارة.')
    setFullName('')
    setPhone('')
    setCardNumber('')
  }

  return (
    <div dir="rtl" className="min-h-screen bg-slate-50 text-slate-800">
      <header className="bg-slate-900 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-cyan-500 p-3">
              <ShoppingBag size={25} />
            </div>
            <div>
              <h1 className="text-xl font-bold">المنصة الإلكترونية</h1>
              <p className="text-xs text-slate-300">بوابتك للتسوق والخدمات</p>
            </div>
          </div>
          <span className="text-sm text-slate-300">مرحباً بك</span>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 md:grid-cols-2">
        <section>
          <span className="inline-block rounded-full bg-cyan-100 px-4 py-2 text-sm font-bold text-cyan-800">
            أهلاً بك في منصتنا
          </span>
          <h2 className="mt-6 text-4xl font-extrabold leading-relaxed text-slate-900">
            كل ما تحتاجه
            <span className="block text-cyan-600">في مكان واحد</span>
          </h2>
          <p className="mt-5 max-w-lg text-lg leading-9 text-slate-500">
            اكتشف المنتجات والخدمات، وتابع طلباتك بسهولة من خلال منصة إلكترونية مصممة لتوفير تجربة بسيطة وآمنة.
          </p>

          <div className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <Package className="mb-3 text-cyan-600" size={27} />
              <p className="font-bold">منتجات متنوعة</p>
              <p className="mt-1 text-xs text-slate-500">اكتشف الكتالوج</p>
            </div>
            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <Truck className="mb-3 text-cyan-600" size={27} />
              <p className="font-bold">متابعة الطلبات</p>
              <p className="mt-1 text-xs text-slate-500">تابع حالة طلبك</p>
            </div>
            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <ShieldCheck className="mb-3 text-cyan-600" size={27} />
              <p className="font-bold">موافقة الإدارة</p>
              <p className="mt-1 text-xs text-slate-500">تسجيل آمن للزبائن</p>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">
          <div className="mb-7 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-600">
              <CreditCard size={32} />
            </div>
            <h3 className="text-2xl font-bold text-slate-900">طلب تسجيل زبون</h3>
            <p className="mt-2 text-sm text-slate-500">
              أدخل بياناتك لإرسال طلب التسجيل إلى الإدارة
            </p>
          </div>

          <form onSubmit={handleLogin}>
            <label className="mb-2 block text-sm font-bold">الاسم الكامل</label>
            <div className="mb-4 flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3">
              <User className="text-slate-400" size={20} />
              <input
                type="text"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                placeholder="أدخل اسمك الكامل"
                className="w-full bg-transparent outline-none"
              />
            </div>

            <label className="mb-2 block text-sm font-bold">رقم الهاتف</label>
            <div className="mb-4 flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3">
              <Phone className="text-slate-400" size={20} />
              <input
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="أدخل رقم الهاتف"
                className="w-full bg-transparent text-left outline-none"
                dir="ltr"
              />
            </div>

            <label className="mb-2 block text-sm font-bold">
              رقم بطاقة المهندس
            </label>
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3">
              <CreditCard className="text-slate-400" size={20} />
              <input
                type="text"
                inputMode="numeric"
                value={cardNumber}
                onChange={e => setCardNumber(e.target.value)}
                placeholder="أدخل رقم البطاقة"
                className="w-full bg-transparent text-left outline-none"
                dir="ltr"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-600 py-4 font-bold text-white transition hover:bg-cyan-700 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={19} />
                  جارٍ إرسال الطلب...
                </>
              ) : (
                <>
                  إرسال طلب التسجيل
                  <ArrowLeft size={19} />
                </>
              )}
            </button>

            {message && (
              <p className={`mt-4 rounded-xl p-3 text-center text-sm ${
                success
                  ? 'bg-green-50 text-green-800'
                  : 'bg-cyan-50 text-cyan-800'
              }`}>
                {message}
              </p>
            )}
          </form>

          <p className="mt-6 text-center text-xs leading-6 text-slate-400">
            سيتم مراجعة بياناتك من الإدارة قبل تفعيل الحساب.
          </p>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
        جميع الحقوق محفوظة © المنصة الإلكترونية
      </footer>
    </div>
  )
}
