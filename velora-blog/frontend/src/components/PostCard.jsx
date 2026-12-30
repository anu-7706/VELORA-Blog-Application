import { Link } from 'react-router-dom';
import { ArrowUpRight, Heart } from 'lucide-react';
import { imageUrl } from '../lib/api';

export default function PostCard({ post, index = 0 }) {
  return (
    <article className={`post-card ${index === 0 ? 'featured-card' : ''}`}>
      <Link to={`/story/${post._id}`} className="card-image">
        {post.coverImage ? (
          <img src={imageUrl(post.coverImage)} alt={post.title || ''} />
        ) : (
          <div className={`image-placeholder art-${index % 4}`}>
            <span>{post.category?.toUpperCase()}</span>
            <b>{post.title?.slice(0, 1)}</b>
          </div>
        )}
        <span className="image-arrow">
          <ArrowUpRight size={18} />
        </span>
      </Link>

      <div className="card-copy">
        <div className="eyebrow">
          <span>{post.category}</span>
          <i />
          {post.readMinutes || 3} MIN READ
        </div>

        <Link to={`/story/${post._id}`} className="card-title">
          {post.title}
        </Link>

        <p>
          {post.excerpt || post.subtitle || 'A fresh perspective, thoughtfully told.'}
        </p>

        <div className="card-foot">
          <span className="author-mini">
            {post.author?.name?.[0] || 'V'}
          </span>

          <span>{post.author?.name || 'VELORA contributor'}</span>

          <span className="foot-spacer" />

          <span>
            <Heart size={14} />
            {post.likes?.length || 0}
          </span>

          <span>
            {new Date(post.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short'
            })}
          </span>
        </div>
      </div>
    </article>
  );
}