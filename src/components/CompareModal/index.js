import {AiOutlineClose} from 'react-icons/ai'
import CartContext from '../../context/CartContext'
import './index.css'

const CompareModal = props => (
  <CartContext.Consumer>
    {value => {
      const {compareList, removeCompareItem} = value
      const {onClose} = props

      if (compareList.length === 0) return null

      return (
        <div className="compare-modal-overlay">
          <div className="compare-modal-container">
            <div className="compare-header">
              <h2>Compare Products ({compareList.length}/2)</h2>
              <button
                type="button"
                className="close-modal-btn"
                onClick={onClose}
              >
                <AiOutlineClose size={24} />
              </button>
            </div>

            <div className="compare-grid">
              {compareList.map(product => (
                <div key={product.id} className="compare-card">
                  <div className="compare-image-wrapper">
                    <img
                      src={product.imageUrl}
                      alt={product.title}
                      className="compare-image"
                    />
                    <button
                      type="button"
                      className="remove-compare-btn"
                      onClick={() => removeCompareItem(product.id)}
                    >
                      Remove
                    </button>
                  </div>
                  <h3 className="compare-title">{product.title}</h3>
                  <p className="compare-price">Rs {product.price}/-</p>

                  {/* Common Characteristics */}
                  <div className="compare-section-title">Common Features</div>
                  <div className="compare-stats">
                    <div className="stat-row">
                      <span className="stat-label">Brand</span>
                      <span className="stat-value">{product.brand}</span>
                    </div>
                    <div className="stat-row">
                      <span className="stat-label">Rating</span>
                      <span className="stat-value">{product.rating} ★</span>
                    </div>
                    <div className="stat-row">
                      <span className="stat-label">Availability</span>
                      <span className="stat-value">In Stock</span>
                    </div>
                  </div>
                </div>
              ))}

              {compareList.length === 1 && (
                <div className="compare-card empty-slot">
                  <p>Add another product to compare</p>
                </div>
              )}
            </div>

            {/* Uncommon / Differentiators Section */}
            {compareList.length === 2 && (
              <div className="uncommon-features-container">
                <h3>Differences & Highlights</h3>
                <table className="comparison-table">
                  <thead>
                    <tr>
                      <th>Feature</th>
                      <th>{compareList[0].title}</th>
                      <th>{compareList[1].title}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* Simulating Real World Differences Logic */}
                    <tr>
                      <td className="feature-name">Price Value</td>
                      <td>
                        {compareList[0].price < compareList[1].price ? (
                          <span className="green-text">Best Value</span>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td>
                        {compareList[1].price < compareList[0].price ? (
                          <span className="green-text">Best Value</span>
                        ) : (
                          '-'
                        )}
                      </td>
                    </tr>
                    <tr>
                      <td className="feature-name">User Rating</td>
                      <td>
                        {compareList[0].rating >= compareList[1].rating ? (
                          <span className="green-text">Top Rated</span>
                        ) : (
                          'Standard'
                        )}
                      </td>
                      <td>
                        {compareList[1].rating >= compareList[0].rating ? (
                          <span className="green-text">Top Rated</span>
                        ) : (
                          'Standard'
                        )}
                      </td>
                    </tr>
                    <tr>
                      <td className="feature-name">Target Audience</td>
                      <td>Generic</td>
                      <td>Premium</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )
    }}
  </CartContext.Consumer>
)

export default CompareModal
