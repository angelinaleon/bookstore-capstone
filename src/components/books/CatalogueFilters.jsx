import { useState } from 'react'
import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react'
import { SORT_OPTIONS, countActiveFilters, hasActiveFilters } from '../../utils/catalogue.js'
import Button from '../ui/Button.jsx'

/** A labelled <select>. `allLabel` adds the empty "all" option. */
function SelectField({ id, label, value, onChange, options, allLabel }) {
  return (
    <div className="field">
      <label htmlFor={id} className="field__label">
        {label}
      </label>
      <select id={id} className="field__control" value={value} onChange={(e) => onChange(e.target.value)}>
        {allLabel && <option value="">{allLabel}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  )
}

/**
 * Search + category + publisher + sort controls. The search box is always visible; the
 * other controls collapse behind a "Filters" toggle below 768px and are always open above it.
 * Purely presentational: state lives in useCatalogueFilters.
 */
function CatalogueFilters({ filters, categories, publishers, onChange, onReset, resultCount }) {
  const [open, setOpen] = useState(false)
  const activeCount = countActiveFilters(filters)

  return (
    <form className="filters" role="search" aria-label="Filter books" onSubmit={(e) => e.preventDefault()}>
      <div className="filters__top">
        <div className="field filters__search">
          <label htmlFor="catalogue-search" className="field__label">
            Search by title or author
          </label>
          <div className="search-box">
            <Search className="search-box__icon" size={18} aria-hidden="true" />
            <input
              id="catalogue-search"
              type="search"
              className="field__control search-box__input"
              placeholder="e.g. Midnight Ledger or Rachel Kim"
              value={filters.q}
              maxLength={100}
              autoComplete="off"
              onChange={(e) => onChange('q', e.target.value)}
            />
            {filters.q && (
              <button
                type="button"
                className="search-box__clear"
                aria-label="Clear search"
                onClick={() => onChange('q', '')}
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <Button
          variant="secondary"
          className="filters__toggle"
          aria-expanded={open}
          aria-controls="filter-controls"
          onClick={() => setOpen((v) => !v)}
        >
          <SlidersHorizontal size={16} aria-hidden="true" />
          Filters{activeCount > 0 && <span className="filters__badge">{activeCount}</span>}
        </Button>
      </div>

      <div id="filter-controls" className={`filters__controls${open ? ' is-open' : ''}`}>
        <SelectField
          id="filter-category"
          label="Category"
          value={filters.category}
          onChange={(v) => onChange('category', v)}
          allLabel="All categories"
          options={categories.map((c) => ({ value: c.id, label: c.name }))}
        />
        <SelectField
          id="filter-publisher"
          label="Publisher"
          value={filters.publisher}
          onChange={(v) => onChange('publisher', v)}
          allLabel="All publishers"
          options={publishers.map((p) => ({ value: p, label: p }))}
        />
        <SelectField
          id="filter-sort"
          label="Sort by"
          value={filters.sort}
          onChange={(v) => onChange('sort', v)}
          options={SORT_OPTIONS}
        />
        <Button
          variant="ghost"
          className="filters__reset"
          onClick={onReset}
          disabled={!hasActiveFilters(filters)}
        >
          <RotateCcw size={16} aria-hidden="true" />
          Reset filters
        </Button>
      </div>

      <p className="filters__count" role="status">
        {resultCount} {resultCount === 1 ? 'book' : 'books'} found
      </p>
    </form>
  )
}

export default CatalogueFilters
