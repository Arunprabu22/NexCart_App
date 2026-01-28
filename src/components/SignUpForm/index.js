import {Component} from 'react'
import {Link, withRouter} from 'react-router-dom'
import {supabase} from '../../lib/supabaseClient'
import './index.css'

class SignUpForm extends Component {
  state = {
    email: '',
    password: '',
    username: '',
    isPrime: false, // Defaulting to false, feature hidden
    errorMsg: '',
    isSigningUp: false,
  }

  onChangeUsername = event => this.setState({username: event.target.value})

  onChangeEmail = event => this.setState({email: event.target.value})

  onChangePassword = event => this.setState({password: event.target.value})

  // onChangePrime removed

  onSubmitForm = async event => {
    event.preventDefault()
    this.setState({isSigningUp: true, errorMsg: ''})
    const {email, password, username, isPrime} = this.state

    try {
      // 1. Create User in Supabase Auth
      const {data: authData, error: authError} = await supabase.auth.signUp({
        email,
        password,
      })

      if (authError) {
        console.error('Auth Error:', authError)
        throw authError
      }

      // 2. Create User Entry in Database 'users' table
      if (authData.user) {
        // We use upsert to prevent errors if the user already exists partially
        const {error: dbError} = await supabase.from('users').upsert([
          {
            id: authData.user.id, // Connects to Auth
            username,
            email,
            is_prime: isPrime, // Saves Prime choice
            cart: [], // Initialize empty cart
          },
        ])

        if (dbError) {
          console.error('Database Error:', dbError)
          // If the table doesn't exist, this error will happen.
          // We don't block the user from logging in, but we warn them.
          if (dbError.code === '42P01') {
            // eslint-disable-next-line no-alert
            alert(
              "Configuration Error: The 'users' table does not exist in Supabase. Please run the SUPABASE_SETUP.sql script.",
            )
          } else {
            console.warn(
              'Could not create user profile. Ensure RLS policies vary.',
            )
          }
        }
      }

      // eslint-disable-next-line no-alert
      alert('Registration Successful! Please login.')
      const {history} = this.props
      history.replace('/login')
    } catch (error) {
      console.error('Signup Error:', error)
      let displayMsg = error.message
      if (error.message === 'Failed to fetch') {
        displayMsg =
          'Network Error: Could not connect to Supabase. Check your internet connection or project status.'
      } else if (error.message.includes('rate limit')) {
        displayMsg =
          'Too many sign-up attempts. Please use a different email address or disable "Confirm Email" in Supabase.'
      }
      this.setState({errorMsg: displayMsg, isSigningUp: false})
    }
  }

  render() {
    const {username, email, password, errorMsg, isSigningUp} = this.state

    return (
      <div className="login-form-container">
        <img
          src="https://assets.ccbp.in/frontend/react-js/nxt-trendz-login-img.png"
          className="login-image"
          alt="website login"
        />
        <form className="form-container" onSubmit={this.onSubmitForm}>
          <h1
            style={{
              color: '#0b69ff',
              fontFamily: 'Roboto',
              fontWeight: 'bold',
              fontSize: '40px',
              margin: 0,
            }}
          >
            NexCart
          </h1>
          <h1 className="heading">Sign Up</h1>

          <div className="input-container">
            <label className="input-label" htmlFor="username">
              USERNAME
            </label>
            <input
              type="text"
              id="username"
              className="username-input-field"
              value={username}
              onChange={this.onChangeUsername}
              placeholder="Username"
            />
          </div>

          <div className="input-container">
            <label className="input-label" htmlFor="email">
              EMAIL
            </label>
            <input
              type="email"
              id="email"
              className="username-input-field"
              value={email}
              onChange={this.onChangeEmail}
              placeholder="Email"
            />
          </div>

          <div className="input-container">
            <label className="input-label" htmlFor="password">
              PASSWORD
            </label>
            <input
              type="password"
              id="password"
              className="password-input-field"
              value={password}
              onChange={this.onChangePassword}
              placeholder="Password"
            />
          </div>

          {/* Prime Checkbox Removed as requested */}

          <button type="submit" className="login-button" disabled={isSigningUp}>
            {isSigningUp ? 'Registering...' : 'Register'}
          </button>

          {errorMsg && <p className="error-message">*{errorMsg}</p>}

          <p className="signup-link">
            Already have an account? <Link to="/login">Login Now</Link>
          </p>
        </form>
      </div>
    )
  }
}

export default withRouter(SignUpForm)
