import {Component} from 'react'
import {supabase} from '../../lib/supabaseClient'
import CartContext from '../../context/CartContext'

import AllProductsSection from '../AllProductsSection'
import PrimeDealsSection from '../PrimeDealsSection'
import Header from '../Header'
import CompareModal from '../CompareModal'

import './index.css'

class Products extends Component {
  state = {
    isPrimeUser: false,
    isLoading: true,
    showCompareModal: false,
  }

  componentDidMount() {
    this.checkUserStatus()
  }

  checkUserStatus = async () => {
    // 1. Get current authenticated user
    const {
      data: {user},
    } = await supabase.auth.getUser()

    if (!user) {
      this.setState({isPrimeUser: false, isLoading: false})
      return
    }

    try {
      // 2. Fetch the 'is_prime' status specifically from the public.users table
      // This ensures we get the real database value, not just metadata
      const {data, error} = await supabase
        .from('users')
        .select('is_prime')
        .eq('id', user.id)
        .single() // Expecting exactly one row

      if (error) {
        console.error('Error fetching user profile:', error)
        // If error, fall back to non-prime or handle gracefully
        this.setState({isPrimeUser: false, isLoading: false})
      } else if (data) {
        // Set state based on DB value
        this.setState({isPrimeUser: data.is_prime, isLoading: false})
      }
    } catch (e) {
      console.error('Unexpected error fetching profile:', e)
      this.setState({isPrimeUser: false, isLoading: false})
    }
  }

  toggleCompareModal = () => {
    this.setState(prevState => ({
      showCompareModal: !prevState.showCompareModal,
    }))
  }

  renderNonPrimePoster = () => (
    <div className="prime-poster-container">
      <div className="prime-poster-content">
        <h1 className="prime-heading">Join Prime Today!</h1>
        <p className="prime-text">
          Get Exclusive Access to Limited Time Deals & Fast Delivery.
        </p>
        <button type="button" className="prime-upgrade-btn">
          Upgrade Now
        </button>
      </div>
      <img
        src="https://assets.ccbp.in/frontend/react-js/exclusive-deals-banner-img.png"
        alt="prime exclusive"
        className="prime-image"
      />
    </div>
  )

  render() {
    const {isPrimeUser, isLoading, showCompareModal} = this.state

    return (
      <CartContext.Consumer>
        {value => {
          const {compareList} = value
          return (
            <>
              <Header />
              <div className="product-sections">
                {!isLoading &&
                  (isPrimeUser ? (
                    <PrimeDealsSection />
                  ) : (
                    this.renderNonPrimePoster()
                  ))}

                <AllProductsSection />

                {/* COMPARE MODAL & TRIGGER */}
                {showCompareModal && (
                  <CompareModal onClose={this.toggleCompareModal} />
                )}

                {compareList.length > 0 && !showCompareModal && (
                  <div className="compare-floating-bar">
                    <p>{compareList.length} item(s) selected for comparison</p>
                    <button
                      type="button"
                      className="compare-trigger-btn"
                      onClick={this.toggleCompareModal}
                    >
                      Compare Now
                    </button>
                  </div>
                )}
              </div>
            </>
          )
        }}
      </CartContext.Consumer>
    )
  }
}

export default Products
