import React, { useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import {
  ShoppingBag, CreditCard, ArrowLeft, ShieldCheck,
  Package, Truck, Loader2, CheckCircle2, XCircle
} from 'lucide-react'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

const supabase = createClient(supabaseUrl, supabaseAnonKey)

export default function App() {
  const [cardNumber, setCardNumber] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [approved, setApproved] = useState(false)

  async function handleLogin(e) {
    e.preventDefault()
    setMessage('')
    setApproved(false)

    const cleanCardNumber = cardNumber.trim()

    if (!cleanCardNumber) {
      setMessage('يرجى إدخال رقم بطاقة المهندس')
      return
    }

    if (!supabaseUrl || !supabaseAnonKey) {
      setMessage('إعدادات الاتصال بقاعدة البيانات غير مكتملة. يرجى مراجعة إعدادات Vercel.')
      return
    }

    setLoading(true)

    try {
      const { data, error } = await supabase.functions.invoke('salary-card-login', {
  body: {
    card_number: cleanCardNumber
  }
})

if (error || !data?.success || !data?.access_token) {
  console.error('Customer login error:', error || data?.error)
  setMessage(data?.error || 'تعذر تسجيل الدخول حالياً. يرجى المحاولة مرة أخرى.')
  return
}

setApproved(true)
setMessage('تم تسجيل الدخول والتحقق من اعتماد البطاقة بنجاح.')

      if (error) {
        console.error('Engineer card verification error:', error)
        setMessage('تعذر التحقق من البطاقة حالياً. يرجى المحاولة مرة أخرى.')
        return
      }

      if (data === true) {
        setApproved(true)
        setMessage('تم التحقق من أن بطاقة المهندس معتمدة من الإدارة.')
      } else {
        setMessage('لم يتم العثور على بطاقة معتمدة بهذا الرقم. إذا كان طلبك قيد المراجعة، يرجى الانتظار حتى موافقة الإدارة.')
      }
    } catch (error) {
      console.error('Unexpected login error:', error)
      setMessage('حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.')
    } finally {
      setLoading(false)
    }
  }

  function resetLogin() {
    setCardNumber('')
    setMessage('')
    setApproved(false)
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
              <p className="mt-1 text-xs text-slate-500">التحقق من اعتماد البطاقة</p>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">
          <div className="mb-7 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-600">
              {approved ? <CheckCircle2 size={32} /> : <CreditCard size={32} />}
            </div>
            <h3 className="text-2xl font-bold text-slate-900">
              {approved ? 'تم التحقق من البطاقة' : 'دخول الزبائن'}
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              أدخل رقم بطاقة المهندس للتحقق من موافقة الإدارة
            </p>
          </div>

          {!approved ? (
            <form onSubmit={handleLogin}>
              <label htmlFor="engineer-card" className="mb-2 block text-sm font-bold">
                رقم بطاقة المهندس
              </label>
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 focus-within:border-cyan-500">
                <CreditCard className="shrink-0 text-slate-400" size={20} />
                <input
                  id="engineer-card"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  value={cardNumber}
                  onChange={e => setCardNumber(e.target.value)}
                  placeholder="أدخل رقم البطاقة"
                  className="w-full bg-transparent text-left outline-none"
                  dir="ltr"
                  disabled={loading}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-600 py-4 font-bold text-white transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={19} />
                    جارٍ التحقق...
                  </>
                ) : (
                  <>
                    دخول
                    <ArrowLeft size={19} />
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl bg-green-50 p-4 text-center text-sm leading-7 text-green-800">
                تم التأكد من موافقة الإدارة على هذه البطاقة.
              </div>
              <button
                type="button"
                onClick={resetLogin}
                className="w-full rounded-xl border border-slate-200 py-3 font-bold text-slate-700 transition hover:bg-slate-50"
              >
                العودة إلى شاشة الدخول
              </button>
            </div>
          )}

          {message && (
            <p className={`mt-4 flex items-start justify-center gap-2 rounded-xl p-3 text-center text-sm leading-6 ${
              approved
                ? 'bg-green-50 text-green-800'
                : 'bg-amber-50 text-amber-800'
            }`}>
              {approved
                ? <CheckCircle2 className="mt-1 shrink-0" size={17} />
                : <XCircle className="mt-1 shrink-0" size={17} />}
              <span>{message}</span>
            </p>
          )}

          <p className="mt-6 text-center text-xs leading-6 text-slate-400">
            الدخول متاح للبطاقات التي وافقت عليها الإدارة فقط.
          </p>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
        جميع الحقوق محفوظة © المنصة الإلكترونية
      </footer>
    </div>
  )
}
