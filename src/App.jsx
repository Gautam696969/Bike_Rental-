import { useState, useEffect, useRef, useCallback } from 'react'
import heroImg from './assets/hero.png'
import './App.css'

function useScrollReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale, .stagger-children')
    if (!els.length) return
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            e.target.classList.add('visible')
            obs.unobserve(e.target)
          }
        })
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    )
    els.forEach(el => obs.observe(el))
    return () => obs.disconnect()
  }, [])
}

function useCounter(targetId, end, duration = 2000) {
  const [count, setCount] = useState(0)
  const started = useRef(false)

  useEffect(() => {
    const el = document.getElementById(targetId)
    if (!el) return
    const parent = el.closest('.reveal') || el.parentElement
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true
          const suffix = targetId === 'stat-riders' ? 'K+' : targetId === 'stat-bikes' ? 'K+' : '%'
          const rawEnd = targetId === 'stat-riders' ? 50 : targetId === 'stat-bikes' ? 2 : 99
          let startTime = null
          function animate(now) {
            if (!startTime) startTime = now
            const progress = Math.min((now - startTime) / duration, 1)
            const eased = 1 - Math.pow(1 - progress, 3)
            const current = Math.floor(eased * rawEnd)
            setCount(current + suffix)
            if (progress < 1) requestAnimationFrame(animate)
          }
          requestAnimationFrame(animate)
          obs.unobserve(el)
        }
      },
      { threshold: 0.5 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [targetId, duration])
}

function Navbar({ mobileOpen, setMobileOpen, scrolled }) {
  return (
    <nav className={`navbar${scrolled ? ' scrolled' : ''}`}>
      <div className="container nav-inner">
        <a href="#" className="logo">
          <span className="logo-icon">&#x1F6B2;</span>
          Pedal<span className="logo-highlight">Fast</span>
        </a>
        <ul className="nav-links">
          <li><a href="#bikes" onClick={() => setMobileOpen(false)}>Bikes</a></li>
          <li><a href="#how" onClick={() => setMobileOpen(false)}>How It Works</a></li>
          <li><a href="#pricing" onClick={() => setMobileOpen(false)}>Pricing</a></li>
          <li><a href="#contact" onClick={() => setMobileOpen(false)}>Contact</a></li>
        </ul>
        <a href="#book" className="btn btn-primary nav-cta">Book Now</a>
        <button
          className={`mobile-toggle${mobileOpen ? ' active' : ''}`}
          aria-label="Menu"
          onClick={() => setMobileOpen(p => !p)}
        >
          <span></span><span></span><span></span>
        </button>
      </div>
      <div className={`mobile-menu${mobileOpen ? ' open' : ''}`}>
        <a href="#bikes" onClick={() => setMobileOpen(false)}>Bikes</a>
        <a href="#how" onClick={() => setMobileOpen(false)}>How It Works</a>
        <a href="#pricing" onClick={() => setMobileOpen(false)}>Pricing</a>
        <a href="#contact" onClick={() => setMobileOpen(false)}>Contact</a>
        <a href="#book" className="btn btn-primary" onClick={() => setMobileOpen(false)}>Book Now</a>
      </div>
    </nav>
  )
}

function Particles() {
  return (
    <div className="particles" aria-hidden="true">
      {[...Array(20)].map((_, i) => (
        <div
          key={i}
          className="particle"
          style={{
            left: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 8}s`,
            animationDuration: `${6 + Math.random() * 8}s`,
            width: `${4 + Math.random() * 8}px`,
            height: `${4 + Math.random() * 8}px`,
            opacity: 0.15 + Math.random() * 0.2,
          }}
        />
      ))}
    </div>
  )
}

function CounterStat({ id, label, end, suffix }) {
  useCounter(id, end)
  const [display, setDisplay] = useState('0')
  const started = useRef(false)

  useEffect(() => {
    const el = document.getElementById(id)
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true
          const duration = 2000
          const rawEnd = end
          let startTime = null
          function animate(now) {
            if (!startTime) startTime = now
            const progress = Math.min((now - startTime) / duration, 1)
            const eased = 1 - Math.pow(1 - progress, 3)
            const current = Math.floor(eased * rawEnd)
            setDisplay(current + suffix)
            if (progress < 1) requestAnimationFrame(animate)
          }
          requestAnimationFrame(animate)
          obs.unobserve(el)
        }
      },
      { threshold: 0.5 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [id, end, suffix])

  return (
    <div className="stat">
      <span className="stat-num" id={id}>{display}</span>
      <span className="stat-label">{label}</span>
    </div>
  )
}

function App() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const heroRef = useRef(null)

  useScrollReveal()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onMove = (e) => {
      if (!heroRef.current) return
      const rect = heroRef.current.getBoundingClientRect()
      const x = ((e.clientX - rect.left) / rect.width - 0.5) * 20
      const y = ((e.clientY - rect.top) / rect.height - 0.5) * 20
      setMousePos({ x, y })
    }
    const hero = heroRef.current
    if (hero) hero.addEventListener('mousemove', onMove)
    return () => { if (hero) hero.removeEventListener('mousemove', onMove) }
  }, [])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  return (
    <>
      <Navbar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} scrolled={scrolled} />

      <section className="hero" ref={heroRef}>
        <Particles />
        <div className="container hero-inner">
          <div className="hero-content">
            <span className="section-label reveal" style={{transitionDelay:'0s'}}>Ride the city, your way</span>
            <h1 className="hero-title reveal" style={{transitionDelay:'0.1s'}}>
              Your Ride,<br />Anytime, <span className="text-accent">Anywhere</span>
            </h1>
            <p className="hero-desc reveal" style={{transitionDelay:'0.2s'}}>
              Affordable, convenient, and eco-friendly bike rentals for city explorers, commuters, and adventure seekers.
            </p>
            <div className="hero-cta reveal" style={{transitionDelay:'0.3s'}}>
              <a href="#book" className="btn btn-primary btn-lg btn-glow">
                Find Your Bike &rarr;
              </a>
              <a href="#how" className="btn btn-outline btn-lg">How It Works</a>
            </div>
            <div className="hero-stats reveal" style={{transitionDelay:'0.4s'}}>
              <CounterStat id="stat-riders" end={50} suffix="K+" label="Happy Riders" />
              <CounterStat id="stat-bikes" end={2} suffix="K+" label="Bikes Available" />
              <CounterStat id="stat-satisfaction" end={99} suffix="%" label="Satisfaction" />
            </div>
          </div>
          <div className="hero-visual reveal-right" style={{transitionDelay:'0.2s'}}>
            <div className="hero-img-wrapper" style={{ transform: `perspective(1000px) rotateY(${mousePos.x * 0.5}deg) rotateX(${-mousePos.y * 0.5}deg)` }}>
              <div className="hero-img-shine"></div>
              <img src={heroImg} alt="Bike rental" className="hero-img" />
            </div>
            <div className="floating-card card-1">
              <span className="card-icon">&#x1F3C3;</span>
              <span>2,000+ rides daily</span>
            </div>
            <div className="floating-card card-2">
              <span className="card-icon">&#x2B50;</span>
              <span>4.9 average rating</span>
            </div>
            <div className="floating-card card-3">
              <span className="card-icon">&#x1F6B2;</span>
              <span>Free helmet with every rental</span>
            </div>
          </div>
        </div>
        <div className="hero-scroll-indicator">
          <span>Scroll</span>
          <div className="scroll-dot"></div>
        </div>
      </section>

      <section id="features" className="section features">
        <div className="container">
          <div className="section-header reveal">
            <span className="section-label">Why Choose Us</span>
            <h2 className="section-title">Built for Every Ride</h2>
            <p className="section-desc">
              From quick commutes to weekend adventures, we have everything you need.
            </p>
          </div>
          <div className="features-grid stagger-children reveal">
            <div className="feature-card">
              <div className="feature-icon">
                <span className="icon-ring">&#x1F504;</span>
              </div>
              <h3>Well-Maintained Fleet</h3>
              <p>Every bike is serviced daily and inspected for safety and performance.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <span className="icon-ring">&#x1F4B0;</span>
              </div>
              <h3>Affordable Pricing</h3>
              <p>Hourly, daily, and weekly plans starting as low as $5/hour.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <span className="icon-ring">&#x1F30D;</span>
              </div>
              <h3>100+ Locations</h3>
              <p>Pick up and drop off at any of our stations across the city.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <span className="icon-ring">&#x1F4F1;</span>
              </div>
              <h3>Easy App Booking</h3>
              <p>Unlock, ride, and park — all from your phone in seconds.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <span className="icon-ring">&#x1F6E1;&#xFE0F;</span>
              </div>
              <h3>Helmets Included</h3>
              <p>Safety first. Every rental comes with a free helmet and lock.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <span className="icon-ring">&#x1F331;</span>
              </div>
              <h3>Eco-Friendly</h3>
              <p>Zero emissions. Join the green revolution with every ride.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="bikes" className="section bikes">
        <div className="container">
          <div className="section-header reveal">
            <span className="section-label">Our Fleet</span>
            <h2 className="section-title">Choose Your Bike</h2>
            <p className="section-desc">
              From city cruisers to mountain trailblazers — find the perfect ride.
            </p>
          </div>
          <div className="bikes-grid stagger-children reveal">
            <div className="bike-card">
              <div className="bike-img">
                <span>&#x1F6B4;</span>
              </div>
              <div className="bike-badge">Most Popular</div>
              <div className="bike-card-glow"></div>
              <h3>City Cruiser</h3>
              <p>Comfortable ride for city streets with a basket and bell.</p>
              <div className="bike-specs">
                <span>7-speed</span>
                <span>Comfort seat</span>
                <span>Basket included</span>
              </div>
              <div className="bike-price">From <strong>$5</strong> / hr</div>
              <a href="#book" className="btn btn-primary">Rent Now</a>
            </div>
            <div className="bike-card featured">
              <div className="bike-img">
                <span>&#x1F6B5;</span>
              </div>
              <div className="bike-badge">Best Value</div>
              <div className="bike-card-glow"></div>
              <h3>Electric Bike</h3>
              <p>Effortless riding with pedal-assist up to 28 km/h.</p>
              <div className="bike-specs">
                <span>Battery 60km</span>
                <span>3 power modes</span>
                <span>LCD display</span>
              </div>
              <div className="bike-price">From <strong>$15</strong> / hr</div>
              <a href="#book" className="btn btn-primary">Rent Now</a>
            </div>
            <div className="bike-card">
              <div className="bike-img">
                <span>&#x26BD;</span>
              </div>
              <div className="bike-badge">Adventure</div>
              <div className="bike-card-glow"></div>
              <h3>Mountain Bike</h3>
              <p>Full suspension for off-road trails and rugged terrain.</p>
              <div className="bike-specs">
                <span>21-speed</span>
                <span>Disc brakes</span>
                <span>Suspension fork</span>
              </div>
              <div className="bike-price">From <strong>$12</strong> / hr</div>
              <a href="#book" className="btn btn-primary">Rent Now</a>
            </div>
          </div>
        </div>
      </section>

      <section id="how" className="section how">
        <div className="container">
          <div className="section-header reveal">
            <span className="section-label">Simple Process</span>
            <h2 className="section-title">How It Works</h2>
            <p className="section-desc">
              Three easy steps to get you on the road.
            </p>
          </div>
          <div className="steps">
            <div className="step reveal" style={{transitionDelay:'0s'}}>
              <div className="step-num">
                <span>1</span>
              </div>
              <div className="step-graphic">
                <span className="step-icon">&#x1F4F1;</span>
                <div className="step-pulse"></div>
              </div>
              <h3>Find a Bike</h3>
              <p>Open the app and find available bikes near your location.</p>
            </div>
            <div className="step-connector reveal" style={{transitionDelay:'0.15s'}}>
              <div className="connector-line">
                <div className="connector-dot"></div>
              </div>
            </div>
            <div className="step reveal" style={{transitionDelay:'0.3s'}}>
              <div className="step-num">
                <span>2</span>
              </div>
              <div className="step-graphic">
                <span className="step-icon">&#x1F510;</span>
                <div className="step-pulse"></div>
              </div>
              <h3>Unlock &amp; Ride</h3>
              <p>Scan the QR code to unlock and start your adventure.</p>
            </div>
            <div className="step-connector reveal" style={{transitionDelay:'0.45s'}}>
              <div className="connector-line">
                <div className="connector-dot"></div>
              </div>
            </div>
            <div className="step reveal" style={{transitionDelay:'0.6s'}}>
              <div className="step-num">
                <span>3</span>
              </div>
              <div className="step-graphic">
                <span className="step-icon">&#x1F3E1;</span>
                <div className="step-pulse"></div>
              </div>
              <h3>Park &amp; Return</h3>
              <p>Leave the bike at any station and tap to end your ride.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="pricing" className="section pricing">
        <div className="container">
          <div className="section-header reveal">
            <span className="section-label">Plans</span>
            <h2 className="section-title">Simple Pricing</h2>
            <p className="section-desc">
              No hidden fees. Pay as you go or save with a plan.
            </p>
          </div>
          <div className="pricing-grid stagger-children reveal">
            <div className="price-card">
              <h3>Hourly</h3>
              <div className="price-amount">
                <span className="price-currency">$</span>
                <span className="price-num">5</span>
                <span className="price-period">/hr</span>
              </div>
              <ul className="price-features">
                <li>City Cruiser access</li>
                <li>Free helmet &amp; lock</li>
                <li>Pay per ride</li>
                <li>24/7 support</li>
              </ul>
              <a href="#book" className="btn btn-outline price-btn">Get Started</a>
            </div>
            <div className="price-card featured">
              <div className="price-badge">
                <span>Most Popular</span>
              </div>
              <h3>Daily Pass</h3>
              <div className="price-amount">
                <span className="price-currency">$</span>
                <span className="price-num">15</span>
                <span className="price-period">/day</span>
              </div>
              <ul className="price-features">
                <li>Unlimited rides</li>
                <li>All bike types</li>
                <li>Free helmet &amp; lock</li>
                <li>Priority support</li>
                <li>Free 30min pause</li>
              </ul>
              <a href="#book" className="btn btn-primary price-btn">Get Started</a>
            </div>
            <div className="price-card">
              <h3>Monthly</h3>
              <div className="price-amount">
                <span className="price-currency">$</span>
                <span className="price-num">45</span>
                <span className="price-period">/mo</span>
              </div>
              <ul className="price-features">
                <li>Unlimited rides</li>
                <li>All bike types</li>
                <li>Free helmet &amp; lock</li>
                <li>VIP support</li>
                <li>Free 60min pause</li>
                <li>10% off e-bikes</li>
              </ul>
              <a href="#book" className="btn btn-outline price-btn">Get Started</a>
            </div>
          </div>
        </div>
      </section>

      <section className="section testimonials">
        <div className="container">
          <div className="section-header reveal">
            <span className="section-label">Testimonials</span>
            <h2 className="section-title">Loved by Riders</h2>
            <p className="section-desc">
              See what our community has to say.
            </p>
          </div>
          <div className="testimonials-grid stagger-children reveal">
            <div className="testimonial-card">
              <div className="stars">
                <span>&#x2B50;</span><span>&#x2B50;</span><span>&#x2B50;</span><span>&#x2B50;</span><span>&#x2B50;</span>
              </div>
              <p className="testimonial-text">
                &ldquo;Perfect for my daily commute. The e-bike gets me to work in half the time!&rdquo;
              </p>
              <div className="testimonial-author">
                <div className="author-avatar">SP</div>
                <div>
                  <strong>Sarah P.</strong>
                  <span>Daily Commuter</span>
                </div>
              </div>
            </div>
            <div className="testimonial-card">
              <div className="stars">
                <span>&#x2B50;</span><span>&#x2B50;</span><span>&#x2B50;</span><span>&#x2B50;</span><span>&#x2B50;</span>
              </div>
              <p className="testimonial-text">
                &ldquo;Rented a mountain bike for the weekend. Great condition and smooth booking process.&rdquo;
              </p>
              <div className="testimonial-author">
                <div className="author-avatar">MR</div>
                <div>
                  <strong>Mike R.</strong>
                  <span>Weekend Adventurer</span>
                </div>
              </div>
            </div>
            <div className="testimonial-card">
              <div className="stars">
                <span>&#x2B50;</span><span>&#x2B50;</span><span>&#x2B50;</span><span>&#x2B50;</span><span>&#x2B50;</span>
              </div>
              <p className="testimonial-text">
                &ldquo;As a tourist, this was the best way to explore the city. So many convenient stations!&rdquo;
              </p>
              <div className="testimonial-author">
                <div className="author-avatar">EL</div>
                <div>
                  <strong>Emma L.</strong>
                  <span>Traveler</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="book" className="section cta">
        <div className="container">
          <div className="cta-box reveal-scale">
            <div className="cta-bg-orb cta-orb-1"></div>
            <div className="cta-bg-orb cta-orb-2"></div>
            <div className="cta-bg-orb cta-orb-3"></div>
            <h2 className="cta-title">Ready to Ride?</h2>
            <p className="cta-desc">
              Download the app and get 30 minutes free on your first ride.
            </p>
            <div className="cta-buttons">
              <a href="#" className="btn btn-cta">
                <span className="btn-cta-icon">&#x1F4F1;</span>
                Download for iOS
              </a>
              <a href="#" className="btn btn-cta btn-cta-dark">
                <span className="btn-cta-icon">&#x1F4F1;</span>
                Download for Android
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="container footer-inner">
          <div className="footer-brand reveal" style={{transitionDelay:'0s'}}>
            <a href="#" className="logo">
              <span className="logo-icon">&#x1F6B2;</span>
              Pedal<span className="logo-highlight">Fast</span>
            </a>
            <p>Making city travel sustainable, affordable, and fun for everyone.</p>
            <div className="footer-social">
              <a href="#" aria-label="Facebook" className="social-link">f</a>
              <a href="#" aria-label="Twitter" className="social-link">t</a>
              <a href="#" aria-label="Instagram" className="social-link">i</a>
            </div>
          </div>
          <div className="footer-links">
            <div className="footer-col reveal" style={{transitionDelay:'0.1s'}}>
              <h4>Company</h4>
              <a href="#">About Us</a>
              <a href="#">Careers</a>
              <a href="#">Press</a>
              <a href="#">Blog</a>
            </div>
            <div className="footer-col reveal" style={{transitionDelay:'0.2s'}}>
              <h4>Support</h4>
              <a href="#">Help Center</a>
              <a href="#">Safety</a>
              <a href="#">Terms of Service</a>
              <a href="#">Privacy Policy</a>
            </div>
            <div className="footer-col reveal" style={{transitionDelay:'0.3s'}}>
              <h4>Locations</h4>
              <a href="#">New York</a>
              <a href="#">San Francisco</a>
              <a href="#">Chicago</a>
              <a href="#">Austin</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <div className="container">
            <p>&copy; 2026 PedalFast. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </>
  )
}

export default App
