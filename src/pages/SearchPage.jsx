import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass, faXmark } from '@fortawesome/free-solid-svg-icons';
import foodOne from '../assets/food-1.jpg';
import foodTwo from '../assets/food-2.jpg';
import foodThree from '../assets/food-3.jpg';
import './SearchPage.css';

const index = [
  {
    type: 'Menu item',
    title: 'Breakfast food',
    detail: 'Start the morning with fresh breakfast plates served from 9:00 AM.',
    to: '/menu',
    keywords: 'breakfast morning eggs toast coffee'
  },
  {
    type: 'Menu item',
    title: 'Lunch food',
    detail: 'Seasonal lunch dishes, salads and shared plates.',
    to: '/menu',
    keywords: 'lunch salad midday bowl'
  },
  {
    type: 'Menu item',
    title: 'Dinner food',
    detail: 'Evening plates, grilled dishes and desserts.',
    to: '/menu',
    keywords: 'dinner evening grill pizza dessert'
  },
  {
    type: 'Page',
    title: 'About Botanico Kitchen',
    detail: 'Our story, garden and how we cook.',
    to: '/about',
    keywords: 'about story history garden restaurant'
  },
  {
    type: 'Booking',
    title: 'Book a table',
    detail: 'Reserve a table for lunch or dinner.',
    to: '/book',
    keywords: 'book table reservation reserve dinner lunch'
  },
  {
    type: 'Booking',
    title: 'Book a photoshoot',
    detail: 'Garden portrait, family and brand shoots.',
    to: '/photoshoot',
    keywords: 'photoshoot photography shoot portrait family'
  },
  {
    type: 'Booking',
    title: 'Request an event',
    detail: 'Private dinners, birthdays, corporate events.',
    to: '/events',
    keywords: 'event party birthday corporate private'
  },
  {
    type: 'Support',
    title: 'Contact us',
    detail: 'Phone, WhatsApp, email and social channels.',
    to: '/contact',
    keywords: 'contact phone whatsapp email address support'
  },
  {
    type: 'Support',
    title: 'Reserve a table',
    detail: 'Quick reservation form with date and time.',
    to: '/reserve',
    keywords: 'reserve booking table quick'
  }
];

const quickSuggestions = ['Book a table', 'Menu', 'Events', 'Photoshoot', 'Contact'];

const foodImages = [foodOne, foodTwo, foodThree];

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const initial = params.get('q') || '';
  const [query, setQuery] = useState(initial);
  const [focused, setFocused] = useState(true);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const next = query.trim();
    const current = params.get('q') || '';
    if (next === current) return;
    const t = setTimeout(() => {
      if (next) setParams({ q: next }, { replace: true });
      else setParams({}, { replace: true });
    }, 160);
    return () => clearTimeout(t);
  }, [query, params, setParams]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return index
      .map((item) => {
        const haystack = `${item.title} ${item.detail} ${item.keywords} ${item.type}`.toLowerCase();
        const titleMatch = item.title.toLowerCase().includes(q);
        const kwMatch = item.keywords.toLowerCase().includes(q);
        const detailMatch = item.detail.toLowerCase().includes(q);
        if (!titleMatch && !kwMatch && !detailMatch) return null;
        let score = 0;
        if (titleMatch) score += 10;
        if (kwMatch) score += 6;
        if (detailMatch) score += 3;
        return { ...item, score };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score);
  }, [query]);

  const submit = (event) => {
    event.preventDefault();
    if (results.length > 0 && event.nativeEvent.submitter?.dataset?.goto === 'top') {
      navigate(results[0].to);
    }
  };

  const hasQuery = query.trim().length > 0;

  return (
    <section className="search-page">
      <div className="search-shell">
        <form className="search-bar" onSubmit={submit} role="search">
          <FontAwesomeIcon icon={faMagnifyingGlass} className="search-bar-icon" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder="Search Botanico Kitchen — menu, bookings, events, contact"
            aria-label="Search Botanico Kitchen"
            autoComplete="off"
          />
          {hasQuery && (
            <button
              type="button"
              className="search-bar-clear"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
            >
              <FontAwesomeIcon icon={faXmark} />
            </button>
          )}
        </form>

        {!hasQuery && (
          <div className="search-empty">
            <p className="search-empty-title">Popular searches</p>
            <div className="search-chips">
              {quickSuggestions.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  className="search-chip"
                  onClick={() => {
                    setQuery(chip);
                    inputRef.current?.focus();
                  }}
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        )}

        {hasQuery && results.length === 0 && (
          <div className="search-empty">
            <p className="search-empty-title">No results for “{query.trim()}”</p>
            <p className="search-empty-lead">
              Try a different keyword or pick from the suggestions below.
            </p>
            <div className="search-chips">
              {quickSuggestions.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  className="search-chip"
                  onClick={() => setQuery(chip)}
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        )}

        {hasQuery && results.length > 0 && (
          <div className="search-results">
            <p className="search-count">
              {results.length} {results.length === 1 ? 'result' : 'results'} for “{query.trim()}”
            </p>
            <ul className="search-list">
              {results.map((item, i) => (
                <li key={`${item.type}-${item.title}`} className="search-row">
                  <img
                    src={foodImages[i % foodImages.length]}
                    alt=""
                    className="search-thumb"
                    loading="lazy"
                  />
                  <div className="search-row-body">
                    <p className="search-row-type">{item.type}</p>
                    <Link to={item.to} className="search-row-title">
                      {item.title}
                    </Link>
                    <p className="search-row-detail">{item.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
