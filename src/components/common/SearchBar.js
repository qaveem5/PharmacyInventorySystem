"use client"

import { useState, useEffect, useRef } from "react"

const SearchBar = ({ value, onChange, placeholder = "Search medicines...", suggestions = [], onSuggestionClick }) => {
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [activeSuggestion, setActiveSuggestion] = useState(-1)
  const searchRef = useRef(null)
  const suggestionsRef = useRef(null)

  // Filter suggestions based on current input
  const filteredSuggestions = suggestions.filter((suggestion) => suggestion.toLowerCase().includes(value.toLowerCase()))

  // Handle input change
  const handleInputChange = (e) => {
    const inputValue = e.target.value
    onChange(inputValue)
    setActiveSuggestion(-1)
    setShowSuggestions(inputValue.length > 0 && filteredSuggestions.length > 0)
  }

  // Handle keyboard navigation
  const handleKeyDown = (e) => {
    if (!showSuggestions) return

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault()
        setActiveSuggestion((prev) => (prev < filteredSuggestions.length - 1 ? prev + 1 : prev))
        break
      case "ArrowUp":
        e.preventDefault()
        setActiveSuggestion((prev) => (prev > 0 ? prev - 1 : -1))
        break
      case "Enter":
        e.preventDefault()
        if (activeSuggestion >= 0) {
          handleSuggestionClick(filteredSuggestions[activeSuggestion])
        }
        break
      case "Escape":
        setShowSuggestions(false)
        setActiveSuggestion(-1)
        break
      default:
        // Handle other keys - no action needed
        break
    }
  }

  // Handle suggestion click
  const handleSuggestionClick = (suggestion) => {
    onChange(suggestion)
    setShowSuggestions(false)
    setActiveSuggestion(-1)
    if (onSuggestionClick) {
      onSuggestionClick(suggestion)
    }
  }

  // Handle click outside to close suggestions
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSuggestions(false)
        setActiveSuggestion(-1)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // Clear search
  const clearSearch = () => {
    onChange("")
    setShowSuggestions(false)
    setActiveSuggestion(-1)
    searchRef.current?.querySelector("input")?.focus()
  }

  return (
    <div className="search-bar-container" ref={searchRef}>
      <div className="position-relative">
        <div className="search-input-wrapper">
          {/* Search Icon */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            fill="currentColor"
            viewBox="0 0 16 16"
            className="search-icon"
          >
            <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z" />
          </svg>

          {/* Search Input */}
          <input
            type="text"
            className="form-control search-input"
            placeholder={placeholder}
            value={value}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={() => setShowSuggestions(value.length > 0 && filteredSuggestions.length > 0)}
            autoComplete="off"
          />

          {/* Clear Button */}
          {value && (
            <button type="button" className="search-clear-btn" onClick={clearSearch} aria-label="Clear search">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8 2.146 2.854Z" />
              </svg>
            </button>
          )}
        </div>

        {/* Suggestions Dropdown */}
        {showSuggestions && filteredSuggestions.length > 0 && (
          <div className="search-suggestions" ref={suggestionsRef}>
            {filteredSuggestions.slice(0, 8).map((suggestion, index) => (
              <div
                key={index}
                className={`search-suggestion-item ${index === activeSuggestion ? "active" : ""}`}
                onClick={() => handleSuggestionClick(suggestion)}
                onMouseEnter={() => setActiveSuggestion(index)}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  fill="currentColor"
                  viewBox="0 0 16 16"
                  className="suggestion-icon"
                >
                  <path d="M11 1a1 1 0 0 1 1 1v1h1a1 1 0 0 1 1 1v1H2V4a1 1 0 0 1 1-1h1V2a1 1 0 0 1 1-1h6zm0 2H5v1h6V3zm-7 8a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" />
                  <path d="M0 6.5A1.5 1.5 0 0 1 1.5 5h13A1.5 1.5 0 0 1 16 6.5v7a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 0 13.5v-7zM1.5 6a.5.5 0 0 0-.5.5v7a.5.5 0 0 0 .5.5h13a.5.5 0 0 0 .5-.5v-7a.5.5 0 0 0-.5-.5h-13z" />
                </svg>
                <span className="suggestion-text">{suggestion}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default SearchBar
