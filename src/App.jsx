import { useEffect, useState } from 'react'
import {
  OAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth'
import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { auth, db } from './firebase'
import './App.css'

const kakaoProvider = new OAuthProvider('oidc.kakao')

const products = [
  {
    id: '01', name: 'UTILITY FLIGHT JACKET', category: 'OUTER', price: '₩ 129,000', tone: 'Black',
    image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1000&q=85',
  },
  {
    id: '02', name: 'OVERSIZED WOOL KNIT', category: 'KNIT', price: '₩ 89,000', tone: 'Charcoal',
    image: 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=1000&q=85',
  },
  {
    id: '03', name: 'RELAXED OXFORD SHIRT', category: 'TOP', price: '₩ 69,000', tone: 'White',
    image: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=1000&q=85',
  },
  {
    id: '04', name: 'WIDE COTTON TROUSERS', category: 'BOTTOM', price: '₩ 79,000', tone: 'Grey',
    image: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1000&q=85',
  },
  {
    id: '05', name: 'DAILY HOODIE', category: 'TOP', price: '₩ 75,000', tone: 'Black',
    image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1000&q=85',
  },
  {
    id: '06', name: 'MINIMAL LONG COAT', category: 'OUTER', price: '₩ 169,000', tone: 'Black',
    image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1000&q=85',
  },
]

const inquiryTypes = ['상품 문의', '배송 문의', '교환 / 반품', '기타 문의']

function App() {
  const [user, setUser] = useState(undefined)
  const [loginBusy, setLoginBusy] = useState(false)
  const [saving, setSaving] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [category, setCategory] = useState(inquiryTypes[0])
  const [message, setMessage] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [contactEmail, setContactEmail] = useState('')
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')

  useEffect(() => onAuthStateChanged(auth, setUser), [])

  const openInquiry = () => {
    setError('')
    setFeedback('')
    if (user) setModalOpen(true)
    else login()
  }

  const login = async () => {
    setLoginBusy(true)
    setError('')
    try {
      await signInWithPopup(auth, kakaoProvider)
      setModalOpen(true)
    } catch (e) {
      console.error('Kakao login error:', e)
      if (e.code !== 'auth/popup-closed-by-user') {
        setError(`카카오 로그인에 실패했습니다. 설정을 확인해 주세요. (${e.code || 'unknown'})`)
      }
    } finally {
      setLoginBusy(false)
    }
  }

  const submitInquiry = async (event) => {
    event.preventDefault()
    if (!user) {
      setError('문의하려면 먼저 카카오 로그인이 필요합니다.')
      return
    }
    if (message.trim().length < 5) {
      setError('문의 내용을 5자 이상 입력해 주세요.')
      return
    }
    if (!contactPhone.trim() && !contactEmail.trim()) {
      setError('답변을 받으실 전화번호 또는 이메일을 하나 이상 입력해 주세요.')
      return
    }
    if (contactEmail.trim() && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(contactEmail.trim())) {
      setError('올바른 이메일 주소를 입력해 주세요.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await addDoc(collection(db, 'inquiries'), {
        category,
        message: message.trim(),
        contactPhone: contactPhone.trim(),
        contactEmail: contactEmail.trim(),
        status: '접수',
        userId: user.uid,
        userName: user.displayName || '',
        userEmail: user.email || '',
        userPhoto: user.photoURL || '',
        createdAt: serverTimestamp(),
      })
      setMessage('')
      setContactPhone('')
      setContactEmail('')
      setFeedback('문의가 정상적으로 접수되었습니다. 남겨주신 연락처로 확인 후 답변드리겠습니다.')
      setModalOpen(false)
    } catch (e) {
      console.error('Inquiry save error:', e)
      setError('문의 접수에 실패했습니다. 입력 내용과 인터넷 연결을 확인한 뒤 다시 시도해 주세요. 문제가 계속되면 잠시 후 다시 이용해 주세요.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="site-shell">
      <header className="header">
        <a className="wordmark" href="#top" aria-label="ROVEN home">ROVEN<span>MOVE FORWARD</span></a>
        <nav className="nav" aria-label="주요 메뉴">
          <a href="#collection">COLLECTION</a>
          <a href="#about">ABOUT</a>
          <button className="nav-inquiry" onClick={openInquiry}>CONTACT <span>↗</span></button>
        </nav>
        <button className="mobile-contact" onClick={openInquiry}>문의하기</button>
      </header>

      <main id="top">
        <section className="hero">
          <img className="hero-image" src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=2200&q=90" alt="ROVEN 시즌 룩을 표현한 패션 이미지" />
          <div className="hero-shade" />
          <div className="hero-copy">
            <p className="eyebrow">THE FIRST COLLECTION · 2027</p>
            <h1>MOVE<br />FORWARD.</h1>
            <p className="hero-description">오늘의 나를 가장 나답게.<br />시간이 지나도 오래 입을 수 있는 옷을 만듭니다.</p>
            <a className="light-link" href="#collection">EXPLORE COLLECTION <span>↗</span></a>
          </div>
          <div className="hero-index">01 — 06 <span>ROVEN STUDIO</span></div>
        </section>

        <section className="intro section-wrap" id="about">
          <p className="section-kicker">OUR PHILOSOPHY</p>
          <div className="intro-grid">
            <h2>Minimal,<br />but bold.</h2>
            <div className="intro-text">
              <p>ROVEN은 더 나은 오늘을 향해 나아가는 사람들을 위한 브랜드입니다.</p>
              <p>과한 장식보다 균형 잡힌 실루엣, 유행보다 오래 지속되는 디자인. 일상 속에서 자연스럽게 스며드는 옷으로 당신의 태도를 담습니다.</p>
              <span className="intro-signature">ROVEN — MOVE FORWARD</span>
            </div>
          </div>
          <div className="palette">
            <span><i className="swatch black" />BLACK</span>
            <span><i className="swatch charcoal" />CHARCOAL</span>
            <span><i className="swatch grey" />GREY</span>
            <span><i className="swatch white" />WHITE</span>
          </div>
        </section>

        <section className="collection section-wrap" id="collection">
          <div className="section-heading">
            <div><p className="section-kicker">2027 S/S · FIRST DROP</p><h2>THE COLLECTION</h2></div>
            <p className="section-note">A considered wardrobe for everyday.</p>
          </div>
          <div className="product-grid">
            {products.map((product) => (
              <article className="product-card" key={product.id}>
                <div className="product-image-wrap">
                  <img src={product.image} alt={`${product.name} 스타일 참고 이미지`} loading="lazy" />
                  <span className="product-number">ROVEN / {product.id}</span>
                </div>
                <div className="product-meta"><div><p className="product-category">{product.category} · {product.tone}</p><h3>{product.name}</h3></div><span className="product-price">{product.price}</span></div>
              </article>
            ))}
          </div>
          <p className="coming-note">FIRST COLLECTION — COMING SOON</p>
        </section>

        <section className="campaign">
          <img src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=2000&q=85" alt="미니멀 패션 캠페인 이미지" loading="lazy" />
          <div className="campaign-copy"><p className="section-kicker">ROVEN DAILY</p><h2>Find your<br />own direction.</h2><p>Less noise. More identity.</p></div>
        </section>

        <section className="contact-strip section-wrap">
          <div><p className="section-kicker">NEED HELP?</p><h2>We are here<br />to help you.</h2></div>
          <div className="contact-action"><p>상품과 주문에 관한 문의가 있으신가요?<br />카카오 계정으로 로그인한 뒤 문의를 남겨주세요.</p><button onClick={openInquiry} disabled={loginBusy}>{loginBusy ? '로그인 중...' : '문의하기'} <span>↗</span></button>{error && <p className="inline-error">{error}</p>}{feedback && <p className="success-message">{feedback}</p>}</div>
        </section>
      </main>

      <footer className="footer"><a className="footer-logo" href="#top">ROVEN</a><p>MOVE FORWARD.</p><div><span>© 2027 ROVEN. ALL RIGHTS RESERVED.</span><span>INSTAGRAM · CONTACT</span></div></footer>

      {modalOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setModalOpen(false) }}>
          <section className="inquiry-modal" role="dialog" aria-modal="true" aria-labelledby="inquiry-title">
            <button className="modal-close" onClick={() => setModalOpen(false)} aria-label="닫기">×</button>
            <p className="section-kicker">CUSTOMER SERVICE</p>
            <h2 id="inquiry-title">문의하기</h2>
            <div className="signed-user">{user?.photoURL && <img src={user.photoURL} alt="" />}<span>{user?.displayName || '카카오 회원'}님으로 로그인됨</span><button onClick={() => signOut(auth)}>로그아웃</button></div>
            <form onSubmit={submitInquiry}>
              <label htmlFor="inquiry-category">문의 유형</label>
              <select id="inquiry-category" value={category} onChange={(e) => setCategory(e.target.value)}>{inquiryTypes.map((type) => <option key={type}>{type}</option>)}</select>
              <label htmlFor="inquiry-message">문의 내용</label>
              <textarea id="inquiry-message" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="문의하실 내용을 자세히 작성해 주세요." rows="7" maxLength="2000" required />
              <label htmlFor="inquiry-phone">전화번호</label>
              <input id="inquiry-phone" type="tel" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="예: 010-1234-5678" autoComplete="tel" />
              <label htmlFor="inquiry-email">이메일</label>
              <input id="inquiry-email" type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="예: roven@example.com" autoComplete="email" />
              <div className="form-bottom"><span>{message.length} / 2000</span><button type="submit" disabled={saving}>{saving ? '접수 중...' : '문의 접수하기'} <span>↗</span></button></div>
              {error && <p className="inline-error">{error}</p>}
            </form>
            <p className="privacy-note">문의 처리를 위해 로그인 정보와 작성하신 내용이 저장됩니다.</p>
          </section>
        </div>
      )}
    </div>
  )
}

export default App
