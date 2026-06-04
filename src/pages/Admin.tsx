import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

const EMPTY = ['', '', '', '', '', '']

export default function Admin() {
  const [name, setName] = useState('')
  const [mobile, setMobile] = useState('')
  const [drawDate, setDrawDate] = useState('')
  const [lottery, setLottery] = useState<string[]>(EMPTY)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  function setDigit(i: number, v: string) {
    const d = v.replace(/\D/g, '').slice(-1)
    const next = [...lottery]
    next[i] = d
    setLottery(next)
    if (d && i < 5) {
      const el = document.getElementById(`lot-${i + 1}`) as HTMLInputElement | null
      el?.focus()
    }
  }

  function handleKey(i: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace' && !lottery[i] && i > 0) {
      const el = document.getElementById(`lot-${i - 1}`) as HTMLInputElement | null
      el?.focus()
    }
  }

  async function register() {
    setMsg('')
    setErr('')
    const cleanMobile = mobile.replace(/\D/g, '')
    const lotteryNumber = lottery.join('')

    if (!name.trim()) return setErr('Enter the client full name.')
    if (cleanMobile.length !== 10) return setErr('Mobile number must be 10 digits.')
    if (!drawDate) return setErr('Select a draw date.')
    if (lotteryNumber.length !== 6) return setErr('Assign all 6 lottery digits.')

    setLoading(true)
    const { error } = await supabase.from('clients').insert({
      full_name: name.trim(),
      mobile: cleanMobile,
      draw_date: drawDate,
      lottery_number: lotteryNumber,
    })
    setLoading(false)

    if (error) {
      setErr(
        error.code === '23505'
          ? 'This mobile number is already registered.'
          : 'Could not register: ' + error.message,
      )
      return
    }
    setMsg(`Client "${name.trim()}" registered successfully.`)
    setName('')
    setMobile('')
    setDrawDate('')
    setLottery(EMPTY)
  }

  return (
    <div className="screen admin-screen">
      <div className="card admin-card">
        <div className="admin-top">
          <button className="back" onClick={() => navigate('/')}>
            ← DASHBOARD
          </button>
          <span className="live-badge">ADMIN LIVE</span>
        </div>

        <h1 className="brand admin-brand">
          LUCKY<span className="brand-accent">DAY</span>
        </h1>
        <p className="admin-sub">MANUAL CLIENT ENTRY</p>

        <label className="field-label">CLIENT FULL NAME</label>
        <input
          className="text-input"
          placeholder="Type name here…"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <div className="row">
          <div className="col">
            <label className="field-label">MOBILE NO.</label>
            <input
              className="text-input"
              placeholder="10 Digits"
              inputMode="numeric"
              maxLength={10}
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
            />
          </div>
          <div className="col">
            <label className="field-label">DRAW DATE</label>
            <input
              className="text-input"
              type="date"
              value={drawDate}
              onChange={(e) => setDrawDate(e.target.value)}
            />
          </div>
        </div>

        <label className="field-label center">ASSIGN LOTTERY NUMBER</label>
        <div className="lottery-box">
          {lottery.map((d, i) => (
            <input
              key={i}
              id={`lot-${i}`}
              className="lot-digit"
              inputMode="numeric"
              maxLength={1}
              value={d}
              onChange={(e) => setDigit(i, e.target.value)}
              onKeyDown={(e) => handleKey(i, e)}
            />
          ))}
        </div>

        {err && <p className="error">{err}</p>}
        {msg && <p className="success">{msg}</p>}

        <button className="btn-primary register" onClick={register} disabled={loading}>
          {loading ? 'REGISTERING…' : 'REGISTER CLIENT ⊕'}
        </button>

        <p className="footnote">LOGGED IN AS: ADMINISTRATOR</p>
      </div>
    </div>
  )
}
