import { useEffect, useState } from 'react';
import { Link, useSearchParams, useLocation } from 'react-router-dom';
import { ArrowUpRight, ArrowRight, Search, Sparkles } from 'lucide-react';
import { request } from '../lib/api';
import PostCard from '../components/PostCard';

const categories = [
  'All stories',
  'Design',
  'Culture',
  'Technology',
  'Wellness',
  'Travel',
  'Ideas'
];

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [category, setCategory] = useState('All stories');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('latest');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [params] = useSearchParams();
  const location = useLocation();

  // Scroll to Topics whenever the Topics link is clicked
  useEffect(() => {
    if (
      location.pathname === '/' &&
      location.hash === '#topics'
    ) {
      const timer = window.setTimeout(() => {
        document.getElementById('topics')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }, 100);

      return () => window.clearTimeout(timer);
    }
  }, [location.pathname, location.hash]);

  // Focus search when search icon is clicked
  useEffect(() => {
    if (params.get('focus') === 'search') {
      document.getElementById('story-search')?.focus();
    }
  }, [params]);

  // Fetch posts
  useEffect(() => {
    let live = true;

    setLoading(true);
    setError('');

    request(
      `/posts?category=${encodeURIComponent(category)}&q=${encodeURIComponent(query)}&sort=${sort}`
    )
      .then(d => {
        if (live) setPosts(d.posts);
      })
      .catch(e => {
        if (live) setError(e.message);
      })
      .finally(() => {
        if (live) setLoading(false);
      });

    return () => {
      live = false;
    };
  }, [category, query, sort]);

  return (
    <>
      <section className="hero">
        <div className="hero-kicker">
          <span className="spark-dot" />
          A SPACE FOR THE CURIOUS
          <span className="hero-line" />
        </div>

        <div className="hero-grid">
          <div>
            <h1>
              Ideas worth<br />
              <em>staying</em> for
              <span className="hero-period">.</span>
            </h1>

            <p className="hero-intro">
              A thoughtful corner of the internet for stories,
              perspectives and little discoveries that make a big difference.
            </p>

            <Link to="/register" className="hero-cta">
              Find your next read <ArrowUpRight size={18} />
            </Link>
          </div>

          <div className="hero-art">
            <div className="art-ring ring-one" />
            <div className="art-ring ring-two" />

            <div className="art-stamp">
              READ<br />
              WIDE<br />
              THINK<br />
              DEEP
            </div>

            <span className="art-number">NO. 001 — 2026</span>

            <span className="art-caption">
              THE ART OF<br />
              PAYING ATTENTION
            </span>
          </div>
        </div>

        <div className="hero-bottom">
          <span>INDEPENDENT STORIES. OPEN MINDS.</span>
          <span>SCROLL TO EXPLORE ↓</span>
        </div>
      </section>

      <main className="content-wrap">
        <section className="section-heading" id="topics">
          <div>
            <span className="section-kicker">
              THE READING ROOM / 01
            </span>

            <h2>
              Fresh from the <em>journal.</em>
            </h2>
          </div>

          <div className="heading-note">
            Good stories don't shout.<br />
            They stay with you.
          </div>
        </section>

        <div className="discover-tools">
          <div className="category-list">
            {categories.map(c => (
              <button
                key={c}
                className={category === c ? 'active' : ''}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="search-sort">
            <label className="search-box">
              <Search size={16} />

              <input
                id="story-search"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search stories"
              />
            </label>

            <select
              value={sort}
              onChange={e => setSort(e.target.value)}
              aria-label="Sort stories"
            >
              <option value="latest">Latest</option>
              <option value="popular">Popular</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="notice error">
            {error} — check that the backend and MongoDB are running.
          </div>
        )}

        {loading ? (
          <div className="loading-state">
            Gathering good stories…
          </div>
        ) : posts.length === 0 ? (
          <div className="empty-state">
            <Sparkles />

            <h3>The page is waiting for its first story.</h3>

            <p>
              Be the first to publish something worth reading.
            </p>

            <Link to="/write" className="text-link">
              Write a story <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div className="posts-grid">
            {posts.map((p, i) => (
              <PostCard
                key={p._id}
                post={p}
                index={i}
              />
            ))}
          </div>
        )}

        <section className="manifesto">
          <span>THE VELORA NOTE / 02</span>

          <p>
            Less noise.<br />
            <em>More meaning.</em>
          </p>

          <span>
            Stories made for the in-between moments.
          </span>
        </section>

        <section className="newsletter">
          <div>
            <span className="section-kicker">
              A LETTER, OCCASIONALLY
            </span>

            <h2>
              Stay a little <em>curious.</em>
            </h2>

            <p>
              New perspectives, delivered when they're worth your time.
            </p>
          </div>

          <Link to="/register" className="newsletter-link">
            Become a member <ArrowUpRight />
          </Link>
        </section>
      </main>
    </>
  );
}