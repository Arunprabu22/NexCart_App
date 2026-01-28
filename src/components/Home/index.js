import Cookies from 'js-cookie'
import {Redirect, Link} from 'react-router-dom'
import {FaShippingFast, FaCheckCircle, FaCrown} from 'react-icons/fa'

import Header from '../Header'
import './index.css'

const Home = () => {
  const jwtToken = Cookies.get('jwt_token')
  if (jwtToken === undefined) {
    return <Redirect to="/login" />
  }

  return (
    <>
      <Header />
      <div className="home-container">
        {/* Hero Section */}
        <div className="hero-section">
          <div className="hero-content">
            <div className="hero-text-content">
              <span
                style={{
                  color: 'var(--primary)',
                  fontWeight: 600,
                  letterSpacing: '1px',
                  marginBottom: '10px',
                  display: 'block',
                }}
              >
                THE FUTURE OF SHOPPING
              </span>
              <h1 className="hero-heading">
                Experience the New Era of{' '}
                <span className="text-gradient">Commerce</span>
              </h1>
              <p className="hero-description">
                Discover a world of premium products, exclusive prime deals, and
                lightning-fast delivery. Join NexCart today and elevate your
                lifestyle.
              </p>
              <div className="hero-buttons">
                <Link to="/products">
                  <button type="button" className="shop-now-button">
                    Start Shopping
                  </button>
                </Link>
                <Link to="/smart-bundle">
                  <button type="button" className="prime-button">
                    <FaCrown style={{marginRight: '8px'}} />
                    Join Prime
                  </button>
                </Link>
              </div>
            </div>

            <div className="hero-image-wrapper">
              <img
                src="https://assets.ccbp.in/frontend/react-js/nxt-trendz-home-img.png"
                alt="clothes that get you noticed"
                className="home-desktop-img"
              />
              <img
                src="https://assets.ccbp.in/frontend/react-js/nxt-trendz-home-img.png"
                alt="clothes that get you noticed"
                className="home-mobile-img"
              />
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="features-section">
          <div className="feature-card">
            <div className="feature-icon">
              <FaShippingFast />
            </div>
            <h3>Fast Delivery</h3>
            <p style={{color: 'var(--text-secondary)'}}>
              Get your products delivered within 24 hours with our hyper-local
              network.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <FaCheckCircle />
            </div>
            <h3>Quality Assured</h3>
            <p style={{color: 'var(--text-secondary)'}}>
              Every product is verified for quality and authenticity before
              shipping.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <FaCrown />
            </div>
            <h3>Prime Exclusion</h3>
            <p style={{color: 'var(--text-secondary)'}}>
              Members get special discounts, early access, and free shipping.
            </p>
          </div>
        </div>
      </div>
    </>
  )
}

export default Home
