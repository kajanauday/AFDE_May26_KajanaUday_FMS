import React, { useState, useEffect } from 'react'
import axios from 'axios'

function App() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loggedInUser, setLoggedInUser] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [selectedFeedback, setSelectedFeedback] = useState('')
  const [formData, setFormData] = useState({
    participantName: '',
    programName: '',
    rating: '',
    comments: ''
  })
  const [errors, setErrors] = useState({})
  const [pendingRequests, setPendingRequests] = useState([])
  const [completedFeedbacks, setCompletedFeedbacks] = useState([])
  const [editingFeedback, setEditingFeedback] = useState(null)
  const [activeRequest, setActiveRequest] = useState(null)

  const apiBase = '/api'

  const programOptions = ['Training Program', 'Workshop', 'Product Review', 'Customer Onboarding', 'Employee Engagement']

  useEffect(() => {
    if (loggedInUser === 'user') {
      fetchPendingRequests()
      fetchCompletedFeedbacks()
    }
    if (loggedInUser === 'admin') {
      fetchCompletedFeedbacks()
    }
  }, [loggedInUser])

  const fetchPendingRequests = () => {
    axios.get(`${apiBase}/requests?status=pending`)
      .then(response => {
        setPendingRequests(response.data)
      })
      .catch(error => {
        console.error('Error fetching pending requests:', error)
      })
  }

  const fetchCompletedFeedbacks = () => {
    axios.get(`${apiBase}/feedback`)
      .then(response => {
        setCompletedFeedbacks(response.data)
      })
      .catch(error => {
        console.error('Error fetching completed feedbacks:', error)
      })
  }

  const handleLogin = () => {
    if (username === 'user' && password === 'user') {
      setLoggedInUser('user')
      setFormData({ participantName: username, programName: '', rating: '', comments: '' })
    } else if (username === 'admin' && password === 'admin') {
      setLoggedInUser('admin')
    } else {
      alert('Invalid credentials')
    }
  }

  const handleRequestClick = (request) => {
    setActiveRequest(request)
    setSelectedFeedback(request.program_name)
    setFormData({ participantName: request.participant_name, programName: request.program_name, rating: '', comments: '' })
    setShowForm(true)
  }

  const handleAdminFeedbackClick = (feedback) => {
    setEditingFeedback(feedback)
    setFormData({
      participantName: feedback.participant_name,
      programName: feedback.program_name,
      rating: feedback.rating.toString(),
      comments: feedback.comments || ''
    })
    setErrors({})
  }

  const handleFormChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
  }

  const mapFormDataToApi = (data) => ({
    participant_name: data.participantName,
    program_name: data.programName,
    rating: Number(data.rating),
    comments: data.comments || ''
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    const newErrors = {}
    if (!formData.participantName) newErrors.participantName = 'Participant Name is required'
    if (!formData.programName) newErrors.programName = 'Program Name is required'
    if (!formData.rating) newErrors.rating = 'Rating is required'
    setErrors(newErrors)
    if (Object.keys(newErrors).length === 0) {
      const payload = mapFormDataToApi(formData)
      axios.post(`${apiBase}/feedback`, payload)
        .then(() => {
          if (activeRequest) {
            return axios.post(`${apiBase}/requests/${activeRequest.request_id}/complete`)
          }
          return null
        })
        .then(() => {
          setShowForm(false)
          setActiveRequest(null)
          setFormData({ participantName: loggedInUser, programName: '', rating: '', comments: '' })
          fetchPendingRequests()
          fetchCompletedFeedbacks()
        })
        .catch(error => {
          console.error('Error submitting feedback:', error)
          alert('Error submitting feedback')
        })
    }
  }

  const handleUpdateSubmit = (e) => {
    e.preventDefault()
    const newErrors = {}
    if (!formData.participantName) newErrors.participantName = 'Participant Name is required'
    if (!formData.programName) newErrors.programName = 'Program Name is required'
    if (!formData.rating) newErrors.rating = 'Rating is required'
    setErrors(newErrors)
    if (Object.keys(newErrors).length === 0 && editingFeedback) {
      const payload = mapFormDataToApi(formData)
      axios.put(`${apiBase}/feedback/${editingFeedback.feedback_id}`, payload)
        .then(() => {
          setEditingFeedback(null)
          fetchCompletedFeedbacks()
        })
        .catch(error => {
          console.error('Error updating feedback:', error)
          alert('Error updating feedback')
        })
    }
  }

  const closeForm = () => {
    setShowForm(false)
    setActiveRequest(null)
    setErrors({})
  }

  const closeEdit = () => {
    setEditingFeedback(null)
    setErrors({})
  }

  const handleReopenFeedback = (feedback_id) => {
    axios.post(`${apiBase}/feedback/${feedback_id}/reopen`)
      .then(() => {
        fetchPendingRequests()
        fetchCompletedFeedbacks()
      })
      .catch(error => {
        console.error('Error reopening feedback:', error)
        alert('Error moving feedback back to pending')
      })
  }

  if (!loggedInUser) {
    return (
      <div className="app-container">
        <div className="header">
          <h1>FDM Feedback Management System</h1>
        </div>
        <div className="login-form">
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button onClick={handleLogin}>Login</button>
        </div>
      </div>
    )
  }

  if (loggedInUser === 'admin') {
    return (
      <div className="app-container">
        <div className="header">
          <h1>FDM Feedback Management System</h1>
        </div>
        <div className="welcome-message">
          <h2>Welcome, Admin!</h2>
          <p>Click any entry to edit feedback details.</p>
        </div>
        <div className="admin-feedback-list">
          <h3>All Feedbacks</h3>
          {completedFeedbacks.length === 0 ? (
            <p>No feedbacks available.</p>
          ) : (
            <div className="feedbacks-list">
              {completedFeedbacks.map((feedback) => (
                <div
                  key={feedback.feedback_id}
                  className="feedback-admin-item"
                  onClick={() => handleAdminFeedbackClick(feedback)}
                >
                  <div className="feedback-admin-row">
                    <p>
                      {feedback.participant_name}@{feedback.program_name} at {new Date(feedback.submitted_at).toLocaleString()}
                    </p>
                    <button
                      className="reopen-btn"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleReopenFeedback(feedback.feedback_id)
                      }}
                    >
                      ↺
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {editingFeedback && (
          <div className="modal">
            <div className="modal-content">
              <button className="close-button" onClick={closeEdit}>×</button>
              <h3>Edit Feedback</h3>
              <form onSubmit={handleUpdateSubmit}>
                <div className="form-group">
                  <label>Participant Name:</label>
                  <input
                    type="text"
                    name="participantName"
                    value={formData.participantName}
                    onChange={handleFormChange}
                    required
                  />
                  {errors.participantName && <span className="error">{errors.participantName}</span>}
                </div>
                <div className="form-group">
                  <label>Training/Event/Product Name:</label>
                  <select
                    name="programName"
                    value={formData.programName}
                    onChange={handleFormChange}
                    required
                  >
                    <option value="">Select</option>
                    {programOptions.map((option, index) => (
                      <option key={index} value={option}>{option}</option>
                    ))}
                  </select>
                  {errors.programName && <span className="error">{errors.programName}</span>}
                </div>
                <div className="form-group">
                  <label>Rating:</label>
                  <select
                    name="rating"
                    value={formData.rating}
                    onChange={handleFormChange}
                    required
                  >
                    <option value="">Select Rating</option>
                    <option value="1">1 - Poor</option>
                    <option value="2">2 - Fair</option>
                    <option value="3">3 - Good</option>
                    <option value="4">4 - Very Good</option>
                    <option value="5">5 - Excellent</option>
                  </select>
                  {errors.rating && <span className="error">{errors.rating}</span>}
                </div>
                <div className="form-group">
                  <label>Feedback Comments:</label>
                  <textarea
                    name="comments"
                    value={formData.comments}
                    onChange={handleFormChange}
                  />
                </div>
                <div className="form-buttons">
                  <button type="submit">Update</button>
                  <button type="button" onClick={closeEdit}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="app-container">
      <div className="header">
        <h1>FDM Feedback Management System</h1>
      </div>
      <div className="welcome-message">
        <h2>Welcome, {loggedInUser}!</h2>
        <p>Select a pending request to submit feedback.</p>
      </div>
      <div className="pending-requests">
        <h3>Pending Feedback Requests</h3>
        {pendingRequests.length === 0 ? (
          <p>No pending feedback requests.</p>
        ) : (
          <div className="feedbacks-list">
            {pendingRequests.map((request) => (
              <div
                key={request.request_id}
                className="request-item"
                onClick={() => handleRequestClick(request)}
              >
                <p>
                  {request.participant_name}@{request.program_name} at {new Date(request.created_at).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="completed-feedbacks">
        <h3>Completed Feedbacks</h3>
        {completedFeedbacks.length === 0 ? (
          <p>No completed feedbacks yet.</p>
        ) : (
          <div className="feedbacks-list">
            {completedFeedbacks.map((feedback) => (
              <div key={feedback.feedback_id} className="feedback-summary-line">
                <div className="feedback-item-row">
                  <p>
                    {feedback.program_name} at {new Date(feedback.submitted_at).toLocaleString()}
                  </p>
                  <button
                    className="reopen-btn"
                    onClick={() => handleReopenFeedback(feedback.feedback_id)}
                  >
                    ↺
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showForm && (
        <div className="modal">
          <div className="modal-content">
            <button className="close-button" onClick={closeForm}>×</button>
            <h3>Submit Feedback for {selectedFeedback}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Participant Name:</label>
                <input
                  type="text"
                  name="participantName"
                  value={formData.participantName}
                  onChange={handleFormChange}
                  required
                />
                {errors.participantName && <span className="error">{errors.participantName}</span>}
              </div>
              <div className="form-group">
                <label>Training/Event/Product Name:</label>
                <select
                  name="programName"
                  value={formData.programName}
                  onChange={handleFormChange}
                  required
                >
                  <option value="">Select</option>
                  {programOptions.map((option, index) => (
                    <option key={index} value={option}>{option}</option>
                  ))}
                </select>
                {errors.programName && <span className="error">{errors.programName}</span>}
              </div>
              <div className="form-group">
                <label>Rating:</label>
                <select
                  name="rating"
                  value={formData.rating}
                  onChange={handleFormChange}
                  required
                >
                  <option value="">Select Rating</option>
                  <option value="1">1 - Poor</option>
                  <option value="2">2 - Fair</option>
                  <option value="3">3 - Good</option>
                  <option value="4">4 - Very Good</option>
                  <option value="5">5 - Excellent</option>
                </select>
                {errors.rating && <span className="error">{errors.rating}</span>}
              </div>
              <div className="form-group">
                <label>Feedback Comments (Optional):</label>
                <textarea
                  name="comments"
                  value={formData.comments}
                  onChange={handleFormChange}
                />
              </div>
              <div className="form-buttons">
                <button type="submit">Submit</button>
                <button type="button" onClick={closeForm}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
