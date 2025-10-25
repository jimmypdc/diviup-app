"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  HeartHandshake,
  PiggyBank,
  ShieldCheck,
  Users,
  Receipt,
  CalendarClock,
  Smartphone,
  FileSpreadsheet,
  Mail,
  Sparkles,
  ArrowRight,
  CheckCircle2, 
} from "lucide-react";

// Tailwind-only, self-contained homepage component you can drop into app/page.tsx or any route.
// No external UI kit required (shadcn optional). Empathetic copy for divorced/separated parents.

export default function CoparentHome() {
  const [yearly, setYearly] = useState(true);

  const price = (m: number, y: number) => (yearly ? y : m);

  const features = [
    {
      icon: <Receipt className="size-6" aria-hidden />,
      title: "Track every shared cost",
      desc: "School fees, activities, medical bills—log them in seconds and attach receipts.",
    },
    {
      icon: <CalendarClock className="size-6" aria-hidden />,
      title: "Smart due dates",
      desc: "Gentle reminders and fair-split math so nothing turns into an argument.",
    },
    {
      icon: <ShieldCheck className="size-6" aria-hidden />,
      title: "Clear, court-friendly records",
      desc: "Export clean PDFs/CSVs with timestamps and attachments for your files.",
    },
    {
      icon: <Users className="size-6" aria-hidden />,
      title: "Two households, one ledger",
      desc: "Both parents see the same truth in real time—no more he‑said, she‑said.",
    },
    {
      icon: <PiggyBank className="size-6" aria-hidden />,
      title: "Fair by default",
      desc: "Split by percent or amount, with automatic reimbursements and balances.",
    },
    {
      icon: <Smartphone className="size-6" aria-hidden />,
      title: "Fast on the go",
      desc: "Snap a photo of a receipt, add it, and move on with your day.",
    },
  ];

  const planHighlights = [
    "Unlimited expenses & categories",
    "Two-parent sharing included",
    "Receipt uploads & notes",
    "Automated reminders",
    "PDF/CSV exports",
    "Priority support",
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-slate-50 to-slate-100 text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-40 backdrop-blur bg-white/60 border-b border-slate-200/60">
        <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="size-9 grid place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-blue-500 text-white shadow-sm">
              <HeartHandshake className="size-5" aria-hidden />
            </div>
            <span className="font-semibold text-lg tracking-tight">Diviup</span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm text-slate-700">
            <a href="#features" className="hover:text-slate-900">Features</a>
            <a href="#pricing" className="hover:text-slate-900">Pricing</a>
            <a href="#faq" className="hover:text-slate-900">FAQ</a>
            <a href="#contact" className="hover:text-slate-900">Contact</a>
          </nav>
          <div className="flex items-center gap-3">
            <a href="/signin" className="px-4 py-2 text-sm font-medium rounded-xl border border-slate-300 hover:bg-white">Sign in</a>
            <a
              href="/create-account?callbackUrl=/app"
              className="px-4 py-2 text-sm font-semibold rounded-xl bg-slate-900 text-white hover:bg-slate-800"
            >
              Get started
            </a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 h-[32rem] w-[32rem] rounded-full bg-gradient-to-br from-indigo-400/20 to-blue-400/20 blur-3xl" />
        </div>
        <div className="mx-auto max-w-7xl px-6 pt-16 pb-10 grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-4xl md:text-5xl font-bold leading-tight tracking-tight"
            >
              Coparenting expenses, without the stress.
            </motion.h1>
            <p className="mt-5 text-lg text-slate-700 max-w-xl">
              Diviup keeps every shared cost organized and fair—so you can focus on your kids,
              not the math. One app, two households, zero drama.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <a
                href="/create-account?callbackUrl=/app&plan=starter"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 text-white px-5 py-3 font-semibold shadow-sm hover:bg-indigo-500"
              >
                Start free trial <ArrowRight className="size-4" />
              </a>
              <a
                href="#features"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold hover:bg-slate-50"
              >
                See how it works <Sparkles className="size-4" />
              </a>
              <p className="text-sm text-slate-600">No credit card required.</p>
            </div>

            {/* Social proof */}
            <div className="mt-10 flex items-center gap-6 text-sm text-slate-600">
              <div className="flex items-center gap-2"><CheckCircle2 className="size-4" /> Court‑friendly exports</div>
              <div className="flex items-center gap-2"><CheckCircle2 className="size-4" /> Private & secure</div>
              <div className="flex items-center gap-2"><CheckCircle2 className="size-4" /> Built for real life</div>
            </div>
          </div>

          {/* Showcase card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="relative"
          >
            <div className="mx-auto w-full max-w-xl rounded-2xl border border-slate-200 bg-white/70 backdrop-blur shadow-xl p-5">
              <div className="flex items-center justify-between">
                <div className="font-semibold">Shared Ledger</div>
                <FileSpreadsheet className="size-5 text-slate-500" aria-hidden />
              </div>
              <div className="mt-4 divide-y divide-slate-100">
                {[
                  { cat: "Soccer fees", who: "You paid", split: "50/50", due: "$75 due to You" },
                  { cat: "Pediatrics visit", who: "Other parent paid", split: "70/30", due: "$46 due to You" },
                  { cat: "School supplies", who: "You paid", split: "50/50", due: "$18 due from Them" },
                ].map((row, i) => (
                  <div key={i} className="py-3 flex items-center justify-between">
                    <div>
                      <div className="font-medium">{row.cat}</div>
                      <div className="text-xs text-slate-500">{row.who} · Split {row.split}</div>
                    </div>
                    <div className="text-sm font-semibold">{row.due}</div>
                  </div>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <button className="w-full rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50">
                  Add expense
                </button>
                <button className="w-full rounded-xl bg-slate-900 text-white px-4 py-2 text-sm font-semibold hover:bg-slate-800">
                  Export report
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Problem → Solution strip */}
      <section className="bg-white border-y border-slate-200">
        <div className="mx-auto max-w-7xl px-6 py-12 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <h2 className="text-2xl md:text-3xl font-semibold">Money talks don’t have to be hard.</h2>
            <p className="mt-4 text-slate-700">
              Diviup nudges the process along with clear splits, gentle reminders, and
              a single source of truth. You’ll spend fewer messages negotiating—and more time parenting.
            </p>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-slate-700">
            <li className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <Receipt className="mt-1 size-5 text-indigo-600" aria-hidden />
              Keep receipts tidy with notes & photos
            </li>
            <li className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <PiggyBank className="mt-1 size-5 text-indigo-600" aria-hidden />
              Split fairly by % or fixed amount
            </li>
            <li className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <CalendarClock className="mt-1 size-5 text-indigo-600" aria-hidden />
              Due dates & friendly reminders
            </li>
            <li className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <ShieldCheck className="mt-1 size-5 text-indigo-600" aria-hidden />
              Court‑friendly PDF/CSV exports
            </li>
          </ul>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-6 py-16">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold">Everything you need to keep it calm & fair</h2>
          <p className="mt-3 text-slate-700">Simple where it should be, detailed when you need it.</p>
        </div>
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <div key={i} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="size-10 grid place-items-center rounded-xl bg-indigo-50 text-indigo-700">
                {f.icon}
              </div>
              <h3 className="mt-4 font-semibold text-lg">{f.title}</h3>
              <p className="mt-1 text-slate-600 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonial */}
      <section className="bg-gradient-to-br from-indigo-600 to-blue-600 text-white">
        <div className="mx-auto max-w-7xl px-6 py-16 grid lg:grid-cols-3 gap-8 items-center">
          <div className="lg:col-span-2">
            <h2 className="text-3xl font-bold">“Diviup saved us hours of awkward texting.”</h2>
            <p className="mt-3 text-white/90">
              “We used to argue about who owed what. Now we just add it to Diviup and it works it out.
              The monthly PDF export was clutch for our records.”
            </p>
            <div className="mt-6 flex items-center gap-3 text-white/90">
              <div className="size-9 rounded-full bg-white/20" />
              <div>
                <div className="font-semibold">Alex & Jordan</div>
                <div className="text-sm">Coparents in Florida</div>
              </div>
            </div>
          </div>
          <div className="rounded-2xl bg-white/10 p-6 backdrop-blur border border-white/20">
            <h3 className="font-semibold">Why parents choose us</h3>
            <ul className="mt-4 space-y-2 text-white/90 text-sm">
              <li className="flex items-center gap-2"><CheckCircle2 className="size-4" /> Crystal‑clear accountability</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="size-4" /> Designed for civility</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="size-4" /> Built‑in fairness</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="size-4" /> Private & secure</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="mx-auto max-w-7xl px-6 py-16">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold">Simple pricing for two households</h2>
          <p className="mt-3 text-slate-700">One subscription covers both parents. Cancel anytime.</p>
        </div>

        <div className="mt-8 flex items-center justify-center gap-3">
          <span className={`text-sm ${yearly ? "text-slate-500" : "text-slate-900 font-semibold"}`}>Monthly</span>
          <button
            aria-label="Toggle monthly or yearly pricing"
            onClick={() => setYearly(!yearly)}
            className="relative inline-flex h-8 w-14 items-center rounded-full border border-slate-300 bg-white"
          >
            <span
              className={`inline-block h-7 w-7 rounded-full bg-slate-900 transition-transform ${yearly ? "translate-x-6" : "translate-x-1"}`}
            />
          </button>
          <span className={`text-sm ${yearly ? "text-slate-900 font-semibold" : "text-slate-500"}`}>Yearly <span className="text-indigo-600">(2 months free)</span></span>
        </div>

        <div className="mt-10 grid md:grid-cols-2 gap-6">
          {/* Starter */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-semibold">Starter</h3>
                <p className="text-slate-600 text-sm">Everything to get calm & organized</p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold">${price(9, 7)}</div>
                <div className="text-xs text-slate-500">per month {yearly && "(billed yearly)"}</div>
              </div>
            </div>
            <ul className="mt-4 space-y-2 text-sm text-slate-700">
              {planHighlights.map((h, i) => (
                <li key={i} className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 size-4 text-indigo-600" /> {h}</li>
              ))}
            </ul>
            <a href="/create-account?plan=starter&callbackUrl=/billing/welcome" className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 text-white px-4 py-2 font-semibold hover:bg-slate-800">
              Choose Starter
            </a>
          </div>

          {/* Plus */}
          <div className="rounded-2xl border-2 border-indigo-300 bg-white p-6 shadow-md ring-2 ring-indigo-100">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-semibold">Plus</h3>
                <p className="text-slate-600 text-sm">For busy schedules & legal peace of mind</p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold">${price(14, 11)}</div>
                <div className="text-xs text-slate-500">per month {yearly && "(billed yearly)"}</div>
              </div>
            </div>
            <ul className="mt-4 space-y-2 text-sm text-slate-700">
              {[
                ...planHighlights,
                "Advanced reminder schedules",
                "Category-level split rules",
                "Multiple children profiles",
                "Priority PDF branding",
              ].map((h, i) => (
                <li key={i} className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 size-4 text-indigo-600" /> {h}</li>
              ))}
            </ul>
            <a href="/create-account?plan=plus&callbackUrl=/billing/welcome" className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 text-white px-4 py-2 font-semibold hover:bg-indigo-500">
              Choose Plus <Sparkles className="size-4" />
            </a>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="cta" className="relative">
        <div className="absolute inset-0 -z-10">
          <div className="absolute -bottom-24 right-1/3 h-[28rem] w-[28rem] rounded-full bg-gradient-to-tr from-blue-400/20 to-indigo-400/20 blur-3xl" />
        </div>
        <div className="mx-auto max-w-5xl px-6 py-16 text-center rounded-3xl">
          <h2 className="text-3xl font-bold">Ready to make money talks easier?</h2>
          <p className="mt-3 text-slate-700">Start your free trial and invite the other parent in minutes.</p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <a href="/create-account?callbackUrl=/app" className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 text-white px-5 py-3 font-semibold hover:bg-slate-800">
              Create my account
            </a>
            <a href="#contact" className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold hover:bg-slate-50">
              Ask a question <Mail className="size-4" />
            </a>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-5xl px-6 py-16">
        <h2 className="text-3xl font-bold text-center">Questions, answered</h2>
        <div className="mt-8 grid md:grid-cols-2 gap-6">
          {[
            {
              q: "Is Diviup only for divorced parents?",
              a: "It works great for any two caregivers sharing expenses—divorced, separated, or never married.",
            },
            {
              q: "Can both parents see everything?",
              a: "You control what you share, but the ledger is designed for transparency so both sides see the same numbers.",
            },
            {
              q: "What if our split isn’t 50/50?",
              a: "Set your default split by percentage or amount, and override it per expense when needed.",
            },
            {
              q: "Can I export for court or mediation?",
              a: "Yes. Create clean, time‑stamped PDF/CSV reports with attachments and notes.",
            },
          ].map((item, i) => (
            <div key={i} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="font-semibold">{item.q}</h3>
              <p className="mt-2 text-slate-700 text-sm">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="bg-white border-t border-slate-200">
        <div className="mx-auto max-w-7xl px-6 py-10 grid md:grid-cols-2 gap-6 items-center">
          <div>
            <h3 className="text-2xl font-semibold">We’re here to help</h3>
            <p className="mt-2 text-slate-700">Have a sensitive question? Send a note and we’ll respond with care.</p>
          </div>
          <form className="grid sm:grid-cols-3 gap-3">
            <input className="sm:col-span-1 rounded-xl border border-slate-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Your email" type="email" />
            <input className="sm:col-span-2 rounded-xl border border-slate-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="What can we help with?" />
            <button className="sm:col-span-3 rounded-xl bg-indigo-600 text-white px-4 py-2 font-semibold hover:bg-indigo-500">Send</button>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200">
        <div className="mx-auto max-w-7xl px-6 py-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-6 text-sm text-slate-600">
          <div>
            <div className="flex items-center gap-2">
              <div className="size-8 grid place-items-center rounded-lg bg-gradient-to-br from-indigo-500 to-blue-500 text-white"><HeartHandshake className="size-4" /></div>
              <span className="font-semibold text-slate-900">Diviup</span>
            </div>
            <p className="mt-3">A calmer way to share kid‑related expenses.</p>
          </div>
          <div>
            <div className="font-semibold text-slate-900">Product</div>
            <ul className="mt-2 space-y-1">
              <li><a className="hover:text-slate-900" href="#features">Features</a></li>
              <li><a className="hover:text-slate-900" href="#pricing">Pricing</a></li>
              <li><a className="hover:text-slate-900" href="#faq">FAQ</a></li>
            </ul>
          </div>
          <div>
            <div className="font-semibold text-slate-900">Company</div>
            <ul className="mt-2 space-y-1">
              <li><a className="hover:text-slate-900" href="#contact">Contact</a></li>
              <li><a className="hover:text-slate-900" href="#">Privacy</a></li>
              <li><a className="hover:text-slate-900" href="#">Terms</a></li>
            </ul>
          </div>
          <div>
            <div className="font-semibold text-slate-900">Get the app</div>
            <p className="mt-2">iOS & Android coming soon.</p>
          </div>
        </div>
        <div className="border-t border-slate-200 py-6 text-center text-xs text-slate-500">© {new Date().getFullYear()} Diviup. All rights reserved.</div>
      </footer>
    </div>
  );
}
