import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Heart,
  Trash2,
  Edit3
} from 'lucide-react';

import { request, getUser, imageUrl } from '../lib/api';

export default function Story() {
  const { id } = useParams();
  const nav = useNavigate();
  const user = getUser();

  const [post, setPost] = useState(null);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const isLiked = post?.likes?.some(
    item => String(item?._id || item) === String(user?.id)
  );

  useEffect(() => {
    let active = true;

    request(`/posts/${id}`)
      .then(data => {
        if (active) setPost(data.post);
      })
      .catch(err => {
        if (active) setError(err.message);
      });

    if (user) {
      request('/posts/saved')
        .then(data => {
          if (!active) return;

          const posts = data.posts || [];
          setSaved(posts.some(p => String(p._id) === String(id)));
        })
        .catch(() => {});
    } else {
      setSaved(false);
    }

    return () => {
      active = false;
    };
  }, [id, user?.id]);

  async function like() {
    if (!user) return nav('/login');

    try {
      const data = await request(`/posts/${id}/like`, {
        method: 'POST'
      });

      setPost(previous => {
        if (!previous) return previous;

        let likes = [...(previous.likes || [])];

        if (data.liked) {
          if (!likes.some(
            item => String(item?._id || item) === String(user.id)
          )) {
            likes.push(user.id);
          }
        } else {
          likes = likes.filter(
            item => String(item?._id || item) !== String(user.id)
          );
        }

        return { ...previous, likes };
      });

      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function bookmark() {
    if (!user) return nav('/login');

    try {
      const data = await request(`/posts/${id}/bookmark`, {
        method: 'POST'
      });

      setSaved(data.bookmarked);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove() {
    if (!window.confirm('Delete this story permanently?')) return;

    setBusy(true);

    try {
      await request(`/posts/${id}`, {
        method: 'DELETE'
      });

      nav('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (error && !post) {
    return <div className="empty-state">{error}</div>;
  }

  if (!post) {
    return <div className="loading-state">Opening the story…</div>;
  }

  const own =
    user &&
    post.author &&
    String(post.author._id) === String(user.id);

  return (
    <main className="story-page">
      <Link to="/" className="back-link">
        <ArrowLeft size={16} />
        Back to the journal
      </Link>

      <div className="story-heading">
        <span className="section-kicker">
          {post.category?.toUpperCase()} / VELORA JOURNAL
        </span>

        <h1>{post.title}</h1>

        {post.subtitle && (
          <p className="story-subtitle">{post.subtitle}</p>
        )}

        <div className="story-byline">
          <span className="author-large">
            {post.author?.name?.[0] || 'V'}
          </span>

          <div>
            <b>{post.author?.name}</b>
            <small>
              {new Date(post.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              })}
              {' · '}
              {post.readMinutes || 3} min read
            </small>
          </div>

          <span className="story-actions">
            <button
              onClick={like}
              title="Like"
              className={isLiked ? 'liked' : ''}
            >
              <Heart
                size={18}
                fill={isLiked ? 'red' : 'none'}
                color={isLiked ? 'red' : 'currentColor'}
              />
              {post.likes?.length || 0}
            </button>

            <button
              onClick={bookmark}
              title="Bookmark"
              className={saved ? 'saved' : ''}
            >
              <Bookmark
                size={18}
                fill={saved ? 'currentColor' : 'none'}
              />
              {saved ? 'Saved' : 'Save'}
            </button>

            {own && (
              <>
                <Link to={`/edit/${post._id}`} title="Edit">
                  <Edit3 size={17} />
                </Link>

                <button
                  onClick={remove}
                  disabled={busy}
                  title="Delete"
                >
                  <Trash2 size={17} />
                </button>
              </>
            )}
          </span>
        </div>
      </div>

      {post.coverImage && (
        <img
          className="story-cover"
          src={imageUrl(post.coverImage)}
          alt={post.title}
        />
      )}

      <article
        className="story-content"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />

      {error && <div className="notice error">{error}</div>}

      <div className="story-end">
        <span>END OF STORY</span>
        <p>Keep your curiosity close.</p>

        <Link to="/" className="text-link">
          Explore more stories
          <ArrowUpRight size={16} />
        </Link>
      </div>
    </main>
  );
}