import React from "react";

const CATEGORIES = ['All', 'Electronics', 'Fashion', 'Home & Living', 'Beauty', 'Sports']

export default function Filters({ filters, onChange }) {

  const styles = {
    row: {
      display: "flex",
      flexWrap: "wrap",
      gap: "12px",
      alignItems: "flex-end",
      marginBottom: "24px",
      padding: "16px 20px",
      background: "var(--bg2)",
      border: "1px solid var(--border)",
      borderRadius: "12px"
    },

    group: {
      display: "flex",
      flexDirection: "column",
      gap: "4px",
      fontSize: "12px",
      color: "var(--text2)"
    },

    input: {
      background: "var(--bg3)",
      border: "1px solid var(--border)",
      borderRadius: "6px",
      color: "var(--text)",
      padding: "6px 10px",
      fontSize: "13px",
      fontFamily: "inherit",
      outline: "none"
    },

    reset: {
      padding: "7px 16px",
      background: "var(--bg3)",
      border: "1px solid var(--border)",
      borderRadius: "6px",
      color: "var(--text2)",
      fontSize: "13px",
      cursor: "pointer",
      transition: "all .15s",
      fontFamily: "inherit",
      alignSelf: "flex-end"
    }
  }

  return (
    <div style={styles.row}>
      <label style={styles.group}>
        <span>From</span>
        <input
          type="date"
          value={filters.start || ''}
          onChange={e => onChange({ ...filters, start: e.target.value })}
          style={styles.input}
        />
      </label>

      <label style={styles.group}>
        <span>To</span>
        <input
          type="date"
          value={filters.end || ''}
          onChange={e => onChange({ ...filters, end: e.target.value })}
          style={styles.input}
        />
      </label>

      <label style={styles.group}>
        <span>Category</span>
        <select
          value={filters.category || 'All'}
          onChange={e => onChange({ ...filters, category: e.target.value })}
          style={styles.input}
        >
          {CATEGORIES.map(c => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>

      <button
        style={styles.reset}
        onClick={() => onChange({ start: '', end: '', category: 'All' })}
        onMouseOver={e => {
          e.target.style.color = "var(--text)"
          e.target.style.borderColor = "var(--accent)"
        }}
        onMouseOut={e => {
          e.target.style.color = "var(--text2)"
          e.target.style.borderColor = "var(--border)"
        }}
      >
        Reset
      </button>
    </div>
  )
}
