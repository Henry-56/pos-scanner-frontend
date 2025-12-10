import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProductCard } from "@/components/ProductCard";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { apiService } from "@/services/apiService";
import { Product } from "@/types/product";
import { toast } from "sonner";
import { ArrowLeft, Search, X, Package } from "lucide-react";

export default function SearchPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();

    if (!query.trim()) {
      toast.error("Ingresa un término de búsqueda");
      return;
    }

    setIsLoading(true);
    setHasSearched(true);
    setSelectedProduct(null);

    try {
      const response = await apiService.searchProducts(query.trim());
      if (response.success && response.data) {
        setProducts(response.data);
        if (response.data.length === 0) {
          toast.info("No se encontraron productos");
        }
      }
    } catch (error) {
      console.error("Search error:", error);
      toast.error("Error al buscar productos");
      setProducts([]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearSearch = () => {
    setQuery("");
    setProducts([]);
    setHasSearched(false);
    setSelectedProduct(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background safe-area-inset">
      {/* Header */}
      <header className="glass-card border-b border-border/50 p-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
            <ArrowLeft className="w-5 h-5" />
          </Button>

          <form onSubmit={handleSearch} className="flex-1 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Buscar producto..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-10 pr-10"
                autoFocus
              />
              {query && (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <Button type="submit" variant="default" disabled={isLoading}>
              {isLoading ? <LoadingSpinner size="sm" /> : <Search className="w-4 h-4" />}
            </Button>
          </form>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col p-4">
        {/* Loading */}
        {isLoading && (
          <div className="flex-1 flex items-center justify-center">
            <LoadingSpinner size="lg" text="Buscando..." />
          </div>
        )}

        {/* No search yet */}
        {!isLoading && !hasSearched && (
          <div className="flex-1 flex flex-col items-center justify-center text-center animate-fade-in">
            <Search className="w-16 h-16 text-muted-foreground/30 mb-4" />
            <h2 className="text-xl font-bold text-foreground mb-2">
              Buscar Productos
            </h2>
            <p className="text-muted-foreground max-w-sm">
              Escribe el nombre del producto que deseas buscar
            </p>
          </div>
        )}

        {/* Product detail view */}
        {!isLoading && selectedProduct && (
          <div className="animate-fade-in">
            <ProductCard product={selectedProduct} />
            <Button
              variant="outline"
              className="w-full mt-4"
              onClick={() => setSelectedProduct(null)}
            >
              <ArrowLeft className="w-4 h-4" />
              Volver a resultados
            </Button>
          </div>
        )}

        {/* Search results */}
        {!isLoading && hasSearched && !selectedProduct && (
          <div className="space-y-3 animate-fade-in">
            {products.length > 0 ? (
              <>
                <p className="text-sm text-muted-foreground">
                  {products.length} resultado(s) para "{query}"
                </p>
                {products.map((product) => (
                  <button
                    key={product.id}
                    onClick={() => setSelectedProduct(product)}
                    className="w-full glass-card rounded-xl p-4 flex items-center gap-4 text-left hover:border-primary/50 transition-all"
                  >
                    <div className="w-16 h-16 rounded-lg bg-secondary overflow-hidden flex-shrink-0">
                      {product.imagen_url ? (
                        <img
                          src={product.imagen_url}
                          alt={product.nombre}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="w-8 h-8 text-muted-foreground/30" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-foreground truncate">
                        {product.nombre}
                      </h4>
                      <p className="text-sm text-muted-foreground font-mono">
                        {product.codigo_barra}
                      </p>
                      <p className="text-primary font-bold">
                        ${Number(product.precio_venta).toFixed(2)}
                      </p>
                    </div>
                  </button>
                ))}
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center py-12 text-center">
                <Package className="w-16 h-16 text-muted-foreground/30 mb-4" />
                <h3 className="text-lg font-bold text-foreground mb-2">
                  Sin resultados
                </h3>
                <p className="text-muted-foreground max-w-sm">
                  No se encontraron productos que coincidan con "{query}"
                </p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
