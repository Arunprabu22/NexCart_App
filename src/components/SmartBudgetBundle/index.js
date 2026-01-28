import {Component} from 'react'
import Loader from 'react-loader-spinner'
import {FaCrown, FaRobot, FaCheck} from 'react-icons/fa'
import ProductCard from '../ProductCard'
import Header from '../Header'
import './index.css'

const apiStatusConstants = {
  initial: 'INITIAL',
  success: 'SUCCESS',
  failure: 'FAILURE',
  inProgress: 'IN_PROGRESS',
}

const categoryOptions = [
  {name: 'Clothing', categoryId: '1'},
  {name: 'Electronics', categoryId: '2'},
  {name: 'Appliances', categoryId: '3'},
  {name: 'Grocery', categoryId: '4'},
  {name: 'Toys', categoryId: '5'},
]

class SmartBudgetBundle extends Component {
  state = {
    budget: '',
    generatedBundle: [],
    bundleTotal: 0,
    apiStatus: apiStatusConstants.initial,
    productsList: [],
    isSimulatedPrime: false,
    selectedCategoryIds: new Set(), // Store selected category IDs
  }

  componentDidMount() {
    this.getAllProducts()
  }

  getAllProducts = async () => {
    this.setState({apiStatus: apiStatusConstants.inProgress})

    let academyToken = ''
    try {
      const loginRes = await fetch('https://apis.ccbp.in/login', {
        method: 'POST',
        body: JSON.stringify({username: 'rahul', password: 'rahul@2021'}),
      })
      const loginData = await loginRes.json()
      if (loginRes.ok) academyToken = loginData.jwt_token
    } catch (e) {
      console.error('Token fetch failed', e)
    }

    // sort_by=PRICE_LOW helps us find the cheapest items to validate budget floor
    const apiUrl = `https://apis.ccbp.in/products?sort_by=PRICE_LOW`
    const options = {
      headers: {Authorization: `Bearer ${academyToken}`},
      method: 'GET',
    }

    const response = await fetch(apiUrl, options)
    if (response.ok) {
      await response.json() // Consuming the promise to avoid unread variable, though in real logic needed.
      // Actually we just call fetchAllCategoriesSeparately immediately below
      // so we don't need the result of *this* generic fetch anymore for the logic that follows
      // The original code had fetchedData unused.

      this.fetchAllCategoriesSeparately(academyToken)
    } else {
      this.setState({apiStatus: apiStatusConstants.failure})
    }
  }

  // ... (rest of code) (NO, I cannot skip rest of code in replace_file_content unless using chunks)
  // I will use multiple chunks.

  fetchAllCategoriesSeparately = async token => {
    // We fetch products for each category to ensure we know which product belongs to which category
    const requests = categoryOptions.map(cat =>
      fetch(`https://apis.ccbp.in/products?category=${cat.categoryId}`, {
        headers: {Authorization: `Bearer ${token}`},
      }),
    )

    try {
      const responses = await Promise.all(requests)
      const results = await Promise.all(responses.map(res => res.json()))

      let allProducts = []
      results.forEach((data, index) => {
        const {categoryId} = categoryOptions[index]
        const products = data.products.map(product => ({
          title: product.title,
          brand: product.brand,
          price: product.price,
          id: product.id,
          imageUrl: product.image_url,
          rating: product.rating,
          categoryId, // Tagging manually
        }))
        allProducts = [...allProducts, ...products]
      })

      // Remove duplicates just in case
      const uniqueProducts = Array.from(
        new Set(allProducts.map(a => a.id)),
      ).map(id => allProducts.find(a => a.id === id))

      this.setState({
        productsList: uniqueProducts,
        apiStatus: apiStatusConstants.success,
      })
    } catch (error) {
      console.error('Failed to fetch categorized products', error)
      this.setState({apiStatus: apiStatusConstants.failure})
    }
  }

  handleCategoryToggle = categoryId => {
    this.setState(prevState => {
      const newSet = new Set(prevState.selectedCategoryIds)
      if (newSet.has(categoryId)) {
        newSet.delete(categoryId)
      } else {
        newSet.add(categoryId)
      }
      return {selectedCategoryIds: newSet}
    })
  }

  // --- NEW LOGIC: Category-Based Allocation ---
  generateBundle = () => {
    const {
      budget,
      productsList,
      isSimulatedPrime,
      selectedCategoryIds,
    } = this.state
    const budgetAmount = parseInt(budget, 10)

    if (!budgetAmount || budgetAmount <= 0) {
      // eslint-disable-next-line no-alert
      alert('Please enter a valid budget!')
      return
    }

    if (selectedCategoryIds.size === 0) {
      // eslint-disable-next-line no-alert
      alert('Please select at least one category of interest.')
      return
    }

    // 1. Group Products by Selected Categories
    const relevantProducts = productsList.filter(p =>
      selectedCategoryIds.has(p.categoryId),
    )
    const grouped = {}
    selectedCategoryIds.forEach(id => {
      grouped[id] = relevantProducts
        .filter(p => p.categoryId === id)
        .sort((a, b) => a.price - b.price) // Sort by Price ASC
    })

    // 2. Check Feasibility (Can we afford the cheapest item from EACH selected category?)
    let minTotal = 0
    const cheapestBundle = []

    selectedCategoryIds.forEach(id => {
      const items = grouped[id]
      if (items.length > 0) {
        const cheapest = items[0]
        let {price} = cheapest
        if (isSimulatedPrime) price = Math.round(price * 0.9)
        minTotal += price
        cheapestBundle.push({...cheapest, finalPrice: price})
      }
    })

    if (cheapestBundle.length < selectedCategoryIds.size) {
      // eslint-disable-next-line no-alert
      alert('One or more selected categories have no products available.')
      return
    }

    if (minTotal > budgetAmount) {
      // eslint-disable-next-line no-alert
      alert(
        `Budget too low! You need at least ₹${minTotal} to buy one item from each selected category.`,
      )
      return
    }

    // 3. Optimization: Upgrade items to higher rated ones if budget permits
    // Current state: We have the cheapest items.
    // Logic: Try to upgrade one by one.
    const currentBundle = [...cheapestBundle]
    let currentTotal = minTotal

    // Sort categories by some priority? Let's just iterate.
    // For each category, try to find the "Best Rated" item that fits in the remaining budget.

    const finalBundle = currentBundle.map(item => {
      const categoryItems = grouped[item.categoryId]
      // Sort this category by Rating DESC, then Price ASC
      const sortedByQuality = categoryItems.sort((a, b) => {
        if (b.rating === a.rating) return a.price - b.price
        return b.rating - a.rating
      })

      // Try to pick the highest rated one that fits
      // Remaining budget if we remove the current item
      const budgetForSlot = budgetAmount - (currentTotal - item.finalPrice)

      const foundCandidate = sortedByQuality.find(candidate => {
        let {price} = candidate
        if (isSimulatedPrime) price = Math.round(price * 0.9)
        return price <= budgetForSlot
      })

      if (foundCandidate) {
        let {price} = foundCandidate
        if (isSimulatedPrime) price = Math.round(price * 0.9)
        currentTotal = currentTotal - item.finalPrice + price
        return {...foundCandidate, finalPrice: price}
      }
      return item // Should not happen given logic, but safe fallback
    })

    this.setState({
      generatedBundle: finalBundle,
      bundleTotal: currentTotal,
    })
  }

  togglePrime = () => {
    this.setState(prevState => ({
      isSimulatedPrime: !prevState.isSimulatedPrime,
      generatedBundle: [], // Clear bundle on prime toggle
      bundleTotal: 0,
    }))
  }

  renderLoadingView = () => (
    <div className="loader-container">
      <Loader type="ThreeDots" color="#4F46E5" height="50" width="50" />
    </div>
  )

  renderFailureView = () => (
    <div className="error-view">
      <h1>Oops! Could not load data.</h1>
    </div>
  )

  renderBundleView = () => {
    const {
      generatedBundle,
      bundleTotal,
      budget,
      isSimulatedPrime,
      selectedCategoryIds,
    } = this.state

    return (
      <div className="bundle-container">
        <div className="budget-input-section card">
          <div className="ai-badge">
            <FaRobot /> AI Powered
          </div>
          <h1 className="bundle-heading">Smart Budget Optimizer</h1>
          <p className="bundle-description">
            Select the categories you need, set your budget, and we&apos;ll find
            the
            <b> highest rated quality products</b> that fit perfectly.
          </p>

          <div className="prime-toggle-container">
            <label className="switch" aria-label="Toggle Prime Simulation">
              <input
                type="checkbox"
                checked={isSimulatedPrime}
                onChange={this.togglePrime}
              />
              <span className="slider round" />
            </label>
            <span className="prime-label">
              {isSimulatedPrime ? (
                <>
                  <FaCrown className="prime-icon" /> Prime Pricing
                </>
              ) : (
                'Simulate Prime'
              )}
            </span>
          </div>

          {/* Category Selection UI */}
          <div className="category-selection-area">
            <h3 className="category-select-title">What do you need today?</h3>
            <div className="category-pills-container">
              {categoryOptions.map(cat => {
                const isSelected = selectedCategoryIds.has(cat.categoryId)
                return (
                  <button
                    key={cat.categoryId}
                    type="button"
                    className={`category-pill ${isSelected ? 'selected' : ''}`}
                    onClick={() => this.handleCategoryToggle(cat.categoryId)}
                  >
                    {isSelected && <FaCheck className="pill-check" />}
                    {cat.name}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="input-wrapper">
            <input
              type="number"
              className="budget-input"
              placeholder="Total Budget (e.g. 50000)"
              value={budget}
              onChange={e => this.setState({budget: e.target.value})}
            />
            <button
              className="generate-btn btn-primary"
              type="button"
              onClick={this.generateBundle}
            >
              Optimize Cart
            </button>
          </div>
        </div>

        {generatedBundle.length > 0 && (
          <div className="bundle-results">
            <div className="results-header">
              <h2>Your Optimized Cart</h2>
              <div className="price-badge">
                Total: ₹{bundleTotal}{' '}
                <span className="saved-badge">
                  (Remaining: ₹{parseInt(budget, 10) - bundleTotal})
                </span>
                {isSimulatedPrime && (
                  <div className="discount-tag">10% Prime Discount Applied</div>
                )}
              </div>
            </div>

            <ul className="products-list">
              {generatedBundle.map(product => (
                <ProductCard productData={product} key={product.id} />
              ))}
            </ul>
          </div>
        )}
      </div>
    )
  }

  render() {
    const {apiStatus} = this.state
    return (
      <>
        <Header />
        <div className="smart-bundle-page">
          {apiStatus === apiStatusConstants.inProgress &&
            this.renderLoadingView()}
          {apiStatus === apiStatusConstants.failure && this.renderFailureView()}
          {apiStatus === apiStatusConstants.success && this.renderBundleView()}
        </div>
      </>
    )
  }
}

export default SmartBudgetBundle
