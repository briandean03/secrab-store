import { Link } from 'react-router-dom';
import { LuTag, LuShoppingCart, LuPercent, LuShield, LuCircleAlert, LuHeart } from 'react-icons/lu';
import { Part } from '../../types';
import { formatCurrency, normalizePrice } from '../../utils/format';
import { formatWarrantyPeriod } from '../../utils/warranty';
import { useCart } from '../../hooks/useCart';
import { useWishlist } from '../../context/WishlistContext';

interface Props {
  product: Part;
}

export const productWarranty = (data: any) => {
  const warrantyTag = data?.find((tag: any) => tag?.slug?.includes('warranty'));
  const warrantyDays = warrantyTag ? parseInt(warrantyTag?.name?.split(' ')[0], 10) : 0;
  return warrantyDays;
};

export default function ProductCard({ product }: Props) {
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  
  // Calculate strikethrough price as 10% higher than sale price
  const salePrice = Number(product.price);
  const calculatedRegularPrice = salePrice * 1.1; // 10% higher than sale price
  const hasDiscount = salePrice > 0 && product?.stock_status === 'instock';
  
  const isWishlisted = isInWishlist(product.id);

  const parser = new DOMParser();
  const doc = parser.parseFromString(product.short_description || '', 'text/html');

  function getTextContent(label: string) {
    const element = Array.from(doc.querySelectorAll('p.Body b')).find(
      (b) => b?.textContent?.trim() === label
    );
    return element?.nextSibling?.textContent?.trim();
  }

  const brand = getTextContent("BRAND:");
  const model = getTextContent("MODEL:");
  const year = getTextContent("YEAR:");

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isWishlisted) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  const discountPercentage = hasDiscount
    ? Math.round(((calculatedRegularPrice - salePrice) / calculatedRegularPrice) * 100)
    : 0;

    // Get the product images as an array, splitting by comma if it's a string
  const productImagesRaw = product.meta_data?.find((meta: any) => meta.key === 'product_images_url')?.value;

  const parseImageUrls = (raw: any): string[] => {
    if (!raw) return [];
    if (Array.isArray(raw)) return raw.map(String);
    if (typeof raw === 'string') {
      const s = raw.trim();
      try {
        if ((s.startsWith('[') && s.endsWith(']')) || (s.startsWith('"') && s.endsWith('"')) || (s.startsWith('\'') && s.endsWith('\''))) {
          const parsed = JSON.parse(s);
          if (Array.isArray(parsed)) return parsed.map(String);
          if (typeof parsed === 'string') return [parsed];
        }
      } catch {}
      return s.split(',').map((p) => p.trim()).filter(Boolean);
    }
    return [];
  };

  const sanitizeUrl = (u: string): string => {
    let s = u.trim();
    if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith('\'') && s.endsWith('\''))) {
      s = s.slice(1, -1);
    }
    s = s.replace(/[\[\]]/g, '');
    s = s.replace(/\s/g, '%20');
    return s;
  };

  const productImages = parseImageUrls(productImagesRaw)
    .map((url: string) => sanitizeUrl(url))
    .filter((url: string) => /^https?:\/\//i.test(url));

  const firstImage = productImages.length > 0 ? productImages[0] : '';

  return (
    <div className="group metallic-card rounded-xl overflow-hidden transform hover:scale-[1.02] transition-all duration-300">
      <Link to={`/product/${product.id}`} className="block">
        <div className="aspect-w-16 aspect-h-9 bg-gray-100 dark:bg-gray-900 relative">
          {!(Number(product.price) === 0 || (product?.stock_quantity && product.stock_quantity > 0)) && (
            <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded-full text-sm font-medium flex items-center">
              <LuCircleAlert className="h-3 w-3 mr-1" />
              Out of Stock
            </div>
          )}
          <img
            src={firstImage}
            alt={product.name}
            referrerPolicy="no-referrer"
            className="w-full h-[230px] object-cover"
          />
          {hasDiscount && (
            <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded-full text-sm font-medium flex items-center">
              <LuPercent className="h-3 w-3 mr-1" />
              {discountPercentage}% OFF
            </div>
          )}
          <button
            onClick={handleWishlistClick}
            className={`absolute top-2 left-2 p-2 rounded-full transition-all duration-200 ${
              isWishlisted
                ? 'bg-[#40E0D0] text-white'
                : 'bg-white/80 text-gray-600 hover:bg-[#40E0D0] hover:text-white'
            }`}
          >
            <LuHeart className="h-5 w-5" />
          </button>
        </div>
      </Link>

      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <Link to={`/product/${product.id}`} className="block flex-1">
            <h3 className="font-medium text-gray-900 dark:text-white group-hover:text-[#40E0D0] transition-colors line-clamp-2">
              {product.name}
            </h3>
          </Link>
          <span className="flex items-center text-sm font-medium text-[#40E0D0] bg-[#40E0D0]/10 px-2 py-1 rounded-full ml-2">
            <LuTag className="h-3 w-3 mr-1" />
            {product.condition}
          </span>
        </div>

        <div className="text-sm text-gray-600 dark:text-gray-300 mb-4">
          <p>{brand} {model} ({year})</p>
          <p className="text-xs opacity-75">SKU: {product.sku}</p>
          <p className="text-xs opacity-75">Weight: {product.weight} kg</p>
          {productWarranty(product?.tags) > 0 && (
            <p className="flex items-center text-xs text-emerald-600 dark:text-emerald-400 mt-1">
              <LuShield className="h-3 w-3 mr-1" />
              {formatWarrantyPeriod(productWarranty(product?.tags))} warranty
            </p>
          )}
        </div>

        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-semibold text-gray-900 dark:text-white">
                {formatCurrency(Number(normalizePrice(product.price)))}
              </span>
              {hasDiscount && (
                <span className="text-sm text-gray-500 line-through">
                  {formatCurrency(calculatedRegularPrice)}
                </span>
              )}
            </div>
          </div>
          <button
            disabled={!(Number(product.price) === 0 || (product?.stock_quantity && product.stock_quantity > 0))}
            onClick={() => addToCart(product)}
            className={`metallic-button p-2 cursor-pointer rounded-full transition-colors ${
              (Number(product.price) === 0 || (product?.stock_quantity && product.stock_quantity > 0))
                ? 'hover:text-[#40E0D0]'
                : 'hover:text-red-500'
            }`}
          >
            <LuShoppingCart className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}