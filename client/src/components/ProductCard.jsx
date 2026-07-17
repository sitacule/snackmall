import { Link } from 'react-router-dom'

function ProductCard({ product }) {
  return (
    <Link to={`/products/${product._id}`} className="card">
      <div className="card__thumb">
        {product.image ? (
          <img src={product.image} alt={product.name} />
        ) : (
          <span className="card__thumb-placeholder">🍩</span>
        )}
      </div>
      <p className="card__name">{product.name}</p>
      <p className="card__price">{product.price?.toLocaleString()}원</p>
    </Link>
  )
}

export default ProductCard
