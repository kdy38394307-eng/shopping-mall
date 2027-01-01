import { useEffect, useState } from 'react'
import { OAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth'
import { auth } from './firebase'
import './App.css'

const kakao = new OAuthProvider('oidc.kakao')

function App() {
  const [user, setUser] = useState(undefined) // undefined: 로그인 확인 중
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => onAuthStateChanged(auth, setUser), [])

  const login = async () => {
    setBusy(true)
    setError('')
    try {
      await signInWithPopup(auth, kakao)
    } catch (e) {
      console.error(e.code, e.message)
      if (e.code !== 'auth/popup-closed-by-user') {
        setError(`로그인하지 못했어요. 다시 시도해 주세요. (${e.code})`)
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="login">
      <section className="tag">
        <span className="hole" aria-hidden="true" />
        <p className="brand">shopping mall</p>

        {user === undefined ? (
          <p>불러오는 중이에요</p>
        ) : user ? (
          <>
            {user.photoURL && <img className="avatar" src={user.photoURL} alt="" />}
            <h1>{user.displayName ?? '회원'}님, 반가워요</h1>
            <button className="sub" onClick={() => signOut(auth)}>로그아웃</button>
          </>
        ) : (
          <>
            <h1>오늘의 장바구니를<br />채워볼까요?</h1>
            <p>카카오 계정으로 바로 시작할 수 있어요.</p>
            <button className="kakao" onClick={login} disabled={busy}>
              {busy ? '로그인 중' : '카카오로 로그인'}
            </button>
            {error && <p className="error" role="alert">{error}</p>}
          </>
        )}
      </section>
    </main>
  )
}

export default App