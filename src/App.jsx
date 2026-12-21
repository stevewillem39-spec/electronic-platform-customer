
import React, { useState } from 'react'
import { ShoppingBag, CreditCard, Search, ArrowLeft, ShieldCheck, Package, Truck } from 'lucide-react'

export default function App() {
  const [cardNumber, setCardNumber] = useState('')
  const [message, setMessage] = useState('')

  function handleLogin(e) {
    e.preventDefault()
    if (!cardNumber.trim()) {
      setMessage('يرجى إدخال رقم بطاقة المهندس')
      return
    }
    setMessage('تم استلام الرقم. سيتم تفعيل التحقق من البطاقة بعد ربط النظام.')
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
              <p className="font-bold">دخول مخصص</p>
              <p className="mt-1 text-xs text-slate-500">للزبائن المسجلين</p>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">
          <div className="mb-7 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-600">
              <CreditCard size={32} />
            </div>
            <h3 className="text-2xl font-bold text-slate-900">دخول الزبائن</h3>
            <p className="mt-2 text-sm text-slate-500">
              أدخل رقم بطاقة المهندس للمتابعة
            </p>
          </div>

          <form onSubmit={handleLogin}>
            <label className="mb-2 block text-sm font-bold">
              رقم بطاقة المهندس
            </label>
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 focus-within:border-cyan-500">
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
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-600 py-4 font-bold text-white transition hover:bg-cyan-700"
            >
              متابعة
              <ArrowLeft size={19} />
            </button>

            {message && (
              <p className="mt-4 rounded-xl bg-cyan-50 p-3 text-center text-sm text-cyan-800">
                {message}
              </p>
            )}
          </form>

          <p className="mt-6 text-center text-xs leading-6 text-slate-400">
            سيتم تفعيل التحقق الآمن من البطاقة عند ربط خدمة الدخول.
          </p>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
        جميع الحقوق محفوظة © المنصة الإلكترونية
      </footer>
    </div>
  )
}
