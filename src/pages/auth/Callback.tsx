import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/authContext'

export function AuthCallback() {
  const { loginWithTokens } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState(false)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const accessToken  = params.get('accessToken')
    const refreshToken = params.get('refreshToken')

    if (accessToken && refreshToken) {
      loginWithTokens(accessToken, refreshToken)
      // Limpa os tokens da URL por segurança
      window.history.replaceState({}, '', '/auth/callback')
      navigate('/')
    } else {
      setError(true)
    }
  }, [])

  if (error) return (
    <div>
      <p>Erro ao autenticar.</p>
      <button onClick={() => navigate('/login')}>Voltar</button>
    </div>
  )

  return <p>Autenticando...</p>
}