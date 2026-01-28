import {Component} from 'react'
import {BsSearch, BsFillMicFill} from 'react-icons/bs'
import './index.css'

class FiltersGroup extends Component {
  state = {isListening: false}

  onEnterSearchInput = event => {
    const {enterSearchInput} = this.props
    if (event.key === 'Enter') {
      enterSearchInput()
    }
  }

  onChangeSearchInput = event => {
    const {changeSearchInput} = this.props
    changeSearchInput(event.target.value)
  }

  renderSearchInput = () => {
    const {searchInput} = this.props
    const {isListening} = this.state
    return (
      <div className="search-input-container">
        <input
          value={searchInput}
          type="search"
          className="search-input"
          placeholder="Search by Voice..."
          onChange={this.onChangeSearchInput}
          onKeyDown={this.onEnterSearchInput}
        />
        <div className="search-icons-group">
          <BsFillMicFill
            className={`search-icon mic-icon ${isListening ? 'listening' : ''}`}
            onClick={this.startVoiceSearch}
            title="Search by Voice"
          />
          <BsSearch className="search-icon" />
        </div>
      </div>
    )
  }

  startVoiceSearch = () => {
    // Check browser support
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      // eslint-disable-next-line no-alert
      alert('Voice search is not supported in this browser. Please use Chrome.')
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang = 'en-US'
    recognition.interimResults = false
    recognition.maxAlternatives = 1

    recognition.onstart = () => {
      this.setState({isListening: true})
    }

    recognition.onresult = event => {
      let {transcript} = event.results[0][0]
      const {changeSearchInput, enterSearchInput} = this.props

      // CLEANUP LOGIC:
      // 1. Remove trailing punctuation (dot, comma)
      transcript = transcript.replace(/[.,!?;]+$/, '').trim()

      // 2. Simple heuristic for singularization (e.g. "Watches" -> "Watch") for broader matching
      // If the user said a plural word, we want to try searching for the singular root too if logic permitted,
      // but typically search engines handle substrings.
      // The user specifically asked: "if speak takes watches. then it contain watch substring n product names should display"
      // Our API does substring matching on the title. "Watch" matches "Smart Watch". "Watches" might not.
      // So let's naïvely strip trailing 'es' or 's' if it seems like a plural, OR just rely on the fact that
      // the user wants the transcript to be "Watch" even if they said "Watches".

      // Let's implement a cleaner:
      if (transcript.toLowerCase().endsWith('es')) {
        transcript = transcript.slice(0, -2)
      } else if (
        transcript.toLowerCase().endsWith('s') &&
        !transcript.toLowerCase().endsWith('ss')
      ) {
        transcript = transcript.slice(0, -1)
      }

      console.log('Processed Voice Input:', transcript)

      // Update text
      changeSearchInput(transcript)
      // Auto-trigger search after a short delay to let state update
      setTimeout(() => {
        enterSearchInput()
      }, 500)
    }

    recognition.onend = () => {
      this.setState({isListening: false})
    }

    recognition.onerror = event => {
      console.error('Speech recognition error', event.error)
      this.setState({isListening: false})
    }

    recognition.start()
  }

  renderRatingsFiltersList = () => {
    const {ratingsList} = this.props
    return ratingsList.map(rating => {
      const {changeRating, activeRatingId} = this.props
      const onClickRatingItem = () => changeRating(rating.ratingId)
      const ratingClassName =
        activeRatingId === rating.ratingId ? `and-up active-rating` : `and-up`
      return (
        <li
          className="rating-item"
          key={rating.ratingId}
          onClick={onClickRatingItem}
        >
          <img
            src={rating.imageUrl}
            alt={`rating ${rating.ratingId}`}
            className="rating-image"
          />
          <p className={ratingClassName}>& up</p>
        </li>
      )
    })
  }

  renderRatingsFilters = () => (
    <div>
      <h1 className="rating-heading">Rating</h1>
      <ul className="ratings-list">{this.renderRatingsFiltersList()}</ul>
    </div>
  )

  renderCategoriesList = () => {
    const {categoryOptions} = this.props
    return categoryOptions.map(category => {
      const {changeCategory, activeCategoryId} = this.props
      const onClickCategoryItem = () => changeCategory(category.categoryId)
      const isActive = category.categoryId === activeCategoryId
      const categoryClassName = isActive
        ? `category-name active-category-name`
        : `category-name`
      return (
        <li
          className="category-item"
          key={category.categoryId}
          onClick={onClickCategoryItem}
        >
          <p className={categoryClassName}>{category.name}</p>
        </li>
      )
    })
  }

  renderProductCategories = () => (
    <>
      <h1 className="category-heading">Category</h1>
      <ul className="categories-list">{this.renderCategoriesList()}</ul>
    </>
  )

  renderPriceFilters = () => {
    const {minPrice, maxPrice, changeMinPrice, changeMaxPrice} = this.props
    return (
      <div className="price-filter-container">
        <h1 className="rating-heading">Price Range</h1>
        <div className="price-inputs-container">
          <input
            type="number"
            className="price-input"
            placeholder="Min"
            value={minPrice}
            onChange={e => changeMinPrice(e.target.value)}
          />
          <span className="price-separator">-</span>
          <input
            type="number"
            className="price-input"
            placeholder="Max"
            value={maxPrice}
            onChange={e => changeMaxPrice(e.target.value)}
          />
        </div>
      </div>
    )
  }

  render() {
    const {clearFilters} = this.props

    return (
      <div className="filters-group-container">
        {this.renderSearchInput()}
        {this.renderProductCategories()}
        {this.renderPriceFilters()}
        {this.renderRatingsFilters()}
        <button
          type="button"
          className="clear-filters-btn"
          onClick={clearFilters}
        >
          Clear Filters
        </button>
      </div>
    )
  }
}

export default FiltersGroup
