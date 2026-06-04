import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function Login() {
  const [mobile, setMobile] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function checkResult() {
    setError('')
    const clean = mobile.replace(/\D/g, '')
    if (clean.length !== 10) {
      setError('Please enter a valid 10-digit mobile number.')
      return
    }
    setLoading(true)
    const { data, error: dbError } = await supabase
      .from('clients')
      .select('*')
      .eq('mobile', clean)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()
    setLoading(false)

    if (dbError) {
      setError('Something went wrong. Please try again.')
      return
    }
    if (!data) {
      setError('This number is not registered. Registered users only.')
      return
    }
    navigate(`/result/${clean}`)
  }

  return (
    <div className="screen login-screen">
      <div className="card login-card">
        <div className="login-logo">‖</div>
        <h1 className="brand">
          UAE <span className="brand-accent">LOTTERY</span>
        </h1>
        <p className="login-sub">
          Enter Your Mobile Number to
          <br />
          Check Your Lucky Day Prize
        </p>

        <div className="mobile-field">
          <span className="cc">+91</span>
          <span className="divider" />
          <input
            type="tel"
            inputMode="numeric"
            placeholder="Enter Mobile Number"
            value={mobile}
            maxLength={10}
            onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
            onKeyDown={(e) => e.key === 'Enter' && checkResult()}
          />
        </div>

        {error && <p className="error">{error}</p>}

        <button className="btn-primary" onClick={checkResult} disabled={loading}>
          {loading ? 'CHECKING…' : 'CHECK YOUR RESULT'}
        </button>

        <div className="hr" />
        <p className="footnote">REGISTERED USERS ONLY</p>
      </div>
    </div>
  )
}
