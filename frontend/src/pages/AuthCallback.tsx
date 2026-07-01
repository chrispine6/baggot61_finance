import { useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { api } from '../api/client'

export default function AuthCallback() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const called = useRef(false)

  useEffect(() => {
    if (called.current) return
    called.current = true

    const token = params.get('request_token')
    if (!token) {
      navigate('/')
      return
    }
    api.auth
      .callback(token)
      .then(() => navigate('/'))
      .catch(() => navigate('/'))
  }, [])

  return (
    <div className="flex h-screen items-center justify-center bg-[#000000]">
      <p className="text-gray-400 text-sm">Connecting to Kite…</p>
    </div>
  )
}
