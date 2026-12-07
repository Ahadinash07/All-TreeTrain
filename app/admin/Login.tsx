'use client'
import { useState } from 'react'

export default function Login() {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) })
    if (res.ok) window.location.reload()
    else setError((await res.json().catch(() => null))?.error || 'Login failed')
  }

  return (
    <main className="min-h-screen bg-[#060E09] flex items-center justify-center p-5">
      <form onSubmit={submit} className="bg-white w-full max-w-sm p-8">
        <h1 className="text-2xl font-black text-[#060E09] mb-6 font-heading">Website Admin</h1>
        <label htmlFor="password" className="block text-xs font-bold uppercase tracking-wider mb-2">Password</label>
        <input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full border border-gray-300 px-4 py-3 mb-4 focus:outline-none focus:border-[#F28C28]" />
        {error && <p role="alert" className="text-red-600 text-sm mb-4">{error}</p>}
        <button className="btn-orange w-full">LOG IN</button>
      </form>
    </main>
  )
}
