import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/ProductCard";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { apiService } from "@/services/apiService";
import { Product } from "@/types/product";
import { toast } from "sonner";
import { ArrowLeft, Camera, Sparkles, RefreshCw, X } from "lucide-react";

export default function VisualSearchPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const handleCapture = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setCapturedImage(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Analyze with AI
    await analyzeImage(file);
  };

  const analyzeImage = async (file: File) => {
    setIsAnalyzing(true);
    setAiResult(null);
    setProducts([]);

    try {
      // Convert file to base64
      const base64 = await fileToBase64(file);

      // Call AI to identify product
      const identifiedProduct = await callAI(base64);
      setAiResult(identifiedProduct);

      // Search in backend
      if (identifiedProduct) {
        const response = await apiService.searchProducts(identifiedProduct);
        if (response.success && response.data) {
          setProducts(response.data);
          if (response.data.length > 0) {
            toast.success(`${response.data.length} producto(s) encontrado(s)`);
          } else {
            toast.info("No se encontraron productos similares");
          }
        }
      }
    } catch (error) {
      console.error("Analysis error:", error);
      toast.error("Error al analizar la imagen");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
    });
  };

  const callAI = async (base64Image: string): Promise<string> => {
    try {
      const response = await apiService.identifyProduct(base64Image);

      if (!response.success || !response.data) {
        throw new Error(response.message || 'Error al identificar el producto');
      }

      const { identification } = response.data;

      // Mostrar lo identificado
      if (identification.productName) {
        const brandInfo = identification.brand !== 'unknown' ? ` (${identification.brand})` : '';
        toast.info(`IA identificó: ${identification.productName}${brandInfo}`);
        return identification.searchQuery || identification.productName;
      }

      return '';

    } catch (error: any) {
      console.error('AI error:', error);
      throw new Error(error.message || 'Error al conectar con el servicio de IA');
    }
  };

  const reset = () => {
    setCapturedImage(null);
    setAiResult(null);
    setProducts([]);
    setSelectedProduct(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background safe-area-inset">
      {/* Header */}
      <header className="glass-card border-b border-border/50 p-4">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
            <ArrowLeft className="w-5 h-5" />
          </Button>

          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <h1 className="font-bold text-foreground">Búsqueda Visual</h1>
          </div>

          {capturedImage && (
            <Button variant="ghost" size="icon" onClick={reset}>
              <X className="w-5 h-5" />
            </Button>
          )}
          {!capturedImage && <div className="w-10" />}
        </div>
      </header>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Main Content */}
      <main className="flex-1 flex flex-col p-6">
        {/* No image captured yet */}
        {!capturedImage && (
          <div className="flex-1 flex flex-col items-center justify-center animate-fade-in">
            <div className="w-32 h-32 rounded-3xl bg-gradient-to-br from-accent to-primary flex items-center justify-center mb-6 glow-accent float-animation">
              <Camera className="w-16 h-16 text-accent-foreground" />
            </div>

            <h2 className="text-2xl font-bold text-foreground mb-2 text-center">
              Identifica Productos con IA
            </h2>
            <p className="text-muted-foreground text-center mb-8 max-w-sm">
              Toma una foto de cualquier producto y la IA lo identificará en tu inventario
            </p>

            <Button variant="scan" size="xl" onClick={handleCapture}>
              <Camera className="w-6 h-6" />
              Tomar Foto
            </Button>
          </div>
        )}

        {/* Image captured - analyzing */}
        {capturedImage && !selectedProduct && (
          <div className="flex-1 flex flex-col animate-fade-in">
            {/* Captured image preview */}
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-secondary mb-6">
              <img
                src={capturedImage}
                alt="Captured"
                className="w-full h-full object-cover"
              />

              {isAnalyzing && (
                <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center">
                  <LoadingSpinner size="lg" />
                  <p className="mt-4 text-foreground font-medium animate-pulse">
                    Analizando con IA...
                  </p>
                </div>
              )}
            </div>

            {/* AI Result */}
            {aiResult && !isAnalyzing && (
              <div className="glass-card rounded-xl p-4 mb-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <span className="text-xs uppercase tracking-wider">Resultado IA</span>
                </div>
                <p className="font-semibold text-foreground">{aiResult}</p>
              </div>
            )}

            {/* Products found */}
            {products.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm text-muted-foreground uppercase tracking-wider">
                  Productos encontrados ({products.length})
                </h3>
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
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                          📦
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-foreground truncate">
                        {product.nombre}
                      </h4>
                      <p className="text-primary font-bold">
                        ${Number(product.precio_venta).toFixed(2)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* No products found */}
            {!isAnalyzing && aiResult && products.length === 0 && (
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-4">
                  No se encontraron productos similares en el inventario
                </p>
                <Button variant="outline" onClick={reset}>
                  <RefreshCw className="w-4 h-4" />
                  Intentar de nuevo
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Selected product detail */}
        {selectedProduct && (
          <div className="flex-1 flex flex-col animate-fade-in">
            <ProductCard product={selectedProduct} />

            <div className="mt-6 space-y-3">
              <Button
                variant="scan"
                size="xl"
                className="w-full"
                onClick={reset}
              >
                <Camera className="w-5 h-5" />
                Nueva Búsqueda
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => setSelectedProduct(null)}
              >
                Ver otros resultados
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
