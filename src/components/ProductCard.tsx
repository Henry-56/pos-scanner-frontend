import { Product } from "@/types/product";
import { Package, Tag, Layers } from "lucide-react";

interface ProductCardProps {
  product: Product;
  onClose?: () => void;
}

export function ProductCard({ product, onClose }: ProductCardProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
    }).format(Number(price));
  };

  return (
    <div className="animate-slide-up">
      {/* Product Image */}
      <div className="relative aspect-square rounded-2xl overflow-hidden bg-secondary mb-6">
        {product.imagen_url ? (
          <img
            src={product.imagen_url}
            alt={product.nombre}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/placeholder.svg';
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="w-24 h-24 text-muted-foreground/30" />
          </div>
        )}

        {/* Price Badge */}
        <div className="absolute bottom-4 right-4 bg-primary text-primary-foreground px-4 py-2 rounded-xl font-bold text-xl glow-primary">
          {formatPrice(product.precio_venta)}
        </div>
      </div>

      {/* Product Info */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-foreground leading-tight">
          {product.nombre}
        </h2>

        <div className="grid grid-cols-2 gap-3">
          {/* Barcode */}
          <div className="glass-card rounded-xl p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Tag className="w-4 h-4" />
              <span className="text-xs uppercase tracking-wider">Código</span>
            </div>
            <p className="font-mono text-sm text-foreground">{product.codigo_barra}</p>
          </div>

          {/* Stock */}
          <div className="glass-card rounded-xl p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Layers className="w-4 h-4" />
              <span className="text-xs uppercase tracking-wider">Stock</span>
            </div>
            <p className="font-semibold text-foreground">
              {product.stock !== undefined ? (
                <span className={product.stock > 10 ? "text-accent" : "text-destructive"}>
                  {product.stock} unidades
                </span>
              ) : (
                <span className="text-muted-foreground">N/A</span>
              )}
            </p>
          </div>
        </div>

        {product.descripcion && (
          <p className="text-muted-foreground text-sm leading-relaxed">
            {product.descripcion}
          </p>
        )}
      </div>
    </div>
  );
}
