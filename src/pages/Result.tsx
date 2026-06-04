import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase, type Client } from '../lib/supabase'
import { buildBoard, formatDrawDate, type Board } from '../lib/lottery'

function Countdown() {
  const [left, setLeft] = useState('')
  useEffect(() => {
    const tick = () => {
      const now = new Date()
      const next = new Date(now)
      next.setHours(24, 0, 0, 0)
      const diff = Math.max(0, next.getTime() - now.getTime())
      const h = String(Math.floor(diff / 3.6e6)).padStart(2, '0')
      const m = String(Math.floor((diff % 3.6e6) / 6e4)).padStart(2, '0')
      const s = String(Math.floor((diff % 6e4) / 1000)).padStart(2, '0')
      setLeft(`${h}:${m}:${s}`)
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])
  return <span className="countdown-clock">{left}</span>
}

function Ball({ d, winner }: { d: string; winner: boolean }) {
  return <span className={`ball ${winner ? 'ball-win' : 'ball-red'}`}>{d}</span>
}

export default function Result() {
  const { mobile } = useParams()
  const navigate = useNavigate()
  const [client, setClient] = useState<Client | null>(null)
  const [board, setBoard] = useState<Board | null>(null)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!mobile) return
    supabase
      .from('clients')
      .select('*')
      .eq('mobile', mobile)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (!data) {
          setNotFound(true)
          return
        }
        setClient(data)
        setBoard(buildBoard(data.draw_date, data.lottery_number))
      })
  }, [mobile])

  if (notFound) {
    return (
      <div className="screen login-screen">
        <div className="card login-card">
          <p className="error">This number is not registered.</p>
          <button className="btn-primary" onClick={() => navigate('/')}>
            GO BACK
          </button>
        </div>
      </div>
    )
  }

  if (!client || !board) {
    return (
      <div className="screen result-screen">
        <p className="loading-text">Loading result…</p>
      </div>
    )
  }

  const initials = client.full_name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 3)

  return (
    <div className="screen result-screen">
      <header className="result-header">
        <div className="rh-left">
          <button className="back-arrow" onClick={() => navigate('/')}>
            ‹
          </button>
          <div>
            <div className="rh-label">REGISTERED TO</div>
            <div className="rh-value">{initials}</div>
          </div>
        </div>
        <h1 className="brand result-brand">
          UAE <span className="brand-accent">LOTTERY</span>
        </h1>
        <div className="rh-right">
          <div className="rh-label">DRAW DATE</div>
          <div className="rh-date">{formatDrawDate(client.draw_date)}</div>
        </div>
      </header>

      <div className="countdown-bar">
        <span>NEXT DRAW COUNTDOWN:</span>
        <Countdown />
      </div>

      <div className="tiers">
        {board.tiers.map((t) => (
          <section key={t.rank} className={`tier ${t.isWinner ? 'tier-win' : ''}`}>
            <div className="tier-banner">
              <span className="tier-label">{t.label}</span>
              <span className="tier-amount">{t.amount}</span>
            </div>
            <div className="balls">
              {t.number.split('').map((d, i) => (
                <Ball key={i} d={d} winner={t.isWinner} />
              ))}
            </div>
            {t.isWinner && <div className="winner-tag">★ WELCOME IN DUBAI ★</div>}
          </section>
        ))}
      </div>

      <div className="grid-card">
        {[board.starter, board.consolation].map((g) => (
          <div key={g.label} className="grid-prize">
            <div className="grid-head">
              <span>{g.label}</span>
              <span>{g.amount}</span>
            </div>
            <div className="grid-numbers">
              {g.numbers.map((n, i) => (
                <span key={i} className="grid-num">
                  {n}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
