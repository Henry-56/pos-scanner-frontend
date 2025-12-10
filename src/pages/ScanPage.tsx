import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ScannerOverlay } from "@/components/ScannerOverlay";
import { ProductCard } from "@/components/ProductCard";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { apiService } from "@/services/apiService";
import { Product } from "@/types/product";
import { toast } from "sonner";
import { ArrowLeft, X, RefreshCw, Keyboard } from "lucide-react";
import { Input } from "@/components/ui/input";
import { BrowserMultiFormatReader, BarcodeFormat, DecodeHintType } from "@zxing/library";

export default function ScanPage() {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isScanning, setIsScanning] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showManualInput, setShowManualInput] = useState(false);
  const [manualCode, setManualCode] = useState("");
  const [cameraError, setCameraError] = useState(false);
  const readerRef = useRef<BrowserMultiFormatReader | null>(null);

  useEffect(() => {
    if (!showManualInput && !product) {
      startScanner();
    }

    return () => {
      stopScanner();
    };
  }, [showManualInput, product]);

  const startScanner = async () => {
    try {
      setCameraError(false);
      const hints = new Map();
      hints.set(DecodeHintType.POSSIBLE_FORMATS, [
        BarcodeFormat.EAN_13,
        BarcodeFormat.EAN_8,
        BarcodeFormat.UPC_A,
        BarcodeFormat.UPC_E,
        BarcodeFormat.CODE_128,
        BarcodeFormat.CODE_39,
        BarcodeFormat.QR_CODE,
      ]);

      readerRef.current = new BrowserMultiFormatReader(hints);

      if (videoRef.current) {
        await readerRef.current.decodeFromVideoDevice(
          undefined,
          videoRef.current,
          (result, err) => {
            if (result) {
              const code = result.getText();
              handleBarcodeDetected(code);
            }
          }
        );
      }
    } catch (err) {
      console.error("Camera error:", err);
      setCameraError(true);
      toast.error("No se pudo acceder a la cámara");
    }
  };

  const stopScanner = () => {
    if (readerRef.current) {
      readerRef.current.reset();
    }
  };

  const handleBarcodeDetected = async (barcode: string) => {
    if (isLoading || product) return;

    stopScanner();
    setIsScanning(false);
    setIsLoading(true);
    setError(null);

    try {
      const response = await apiService.getProductByBarcode(barcode);
      if (response.success && response.data) {
        setProduct(response.data);
        toast.success("¡Producto encontrado!");
      }
    } catch (err) {
      console.error("Product fetch error:", err);
      setError(`Producto no encontrado: ${barcode}`);
      toast.error("Producto no encontrado");
    } finally {
      setIsLoading(false);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualCode.trim()) {
      handleBarcodeDetected(manualCode.trim());
    }
  };

  const resetScanner = () => {
    setProduct(null);
    setError(null);
    setIsScanning(true);
    setManualCode("");
    setShowManualInput(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background safe-area-inset">
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-20 p-4">
        <div className="flex items-center justify-between">
          <Button variant="glass" size="icon" onClick={() => navigate("/")}>
            <ArrowLeft className="w-5 h-5" />
          </Button>

          <h1 className="font-bold text-foreground">Escanear Código</h1>

          <Button
            variant="glass"
            size="icon"
            onClick={() => setShowManualInput(!showManualInput)}
          >
            <Keyboard className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* Scanner View */}
      {!product && !showManualInput && (
        <div className="flex-1 relative">
          {cameraError ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6">
              <p className="text-muted-foreground text-center mb-4">
                No se pudo acceder a la cámara.
                <br />
                Usa la entrada manual.
              </p>
              <Button variant="scan" onClick={() => setShowManualInput(true)}>
                <Keyboard className="w-5 h-5" />
                Entrada Manual
              </Button>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                className="absolute inset-0 w-full h-full object-cover"
                autoPlay
                playsInline
                muted
              />
              <ScannerOverlay isScanning={isScanning && !isLoading} />

              {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-background/80">
                  <LoadingSpinner size="lg" text="Buscando producto..." />
                </div>
              )}

              {error && (
                <div className="absolute bottom-20 left-4 right-4">
                  <div className="glass-card rounded-xl p-4 text-center">
                    <p className="text-destructive font-medium">{error}</p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={resetScanner}
                      className="mt-3"
                    >
                      <RefreshCw className="w-4 h-4" />
                      Intentar de nuevo
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Manual Input */}
      {showManualInput && !product && (
        <div className="flex-1 flex flex-col items-center justify-center p-6">
          <form onSubmit={handleManualSubmit} className="w-full max-w-sm space-y-4">
            <div className="text-center mb-6">
              <h2 className="text-xl font-bold text-foreground mb-2">
                Ingreso Manual
              </h2>
              <p className="text-muted-foreground text-sm">
                Escribe el código de barras del producto
              </p>
            </div>

            <Input
              type="text"
              placeholder="Código de barras"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              autoFocus
              className="text-center font-mono text-lg"
            />

            <Button
              type="submit"
              variant="scan"
              size="xl"
              className="w-full"
              disabled={!manualCode.trim() || isLoading}
            >
              {isLoading ? <LoadingSpinner size="sm" /> : "Buscar Producto"}
            </Button>

            <Button
              type="button"
              variant="ghost"
              onClick={() => setShowManualInput(false)}
              className="w-full"
            >
              Volver al escáner
            </Button>
          </form>
        </div>
      )}

      {/* Product Result */}
      {product && (
        <div className="flex-1 flex flex-col p-6 pt-20">
          <ProductCard product={product} />

          <div className="mt-6 space-y-3">
            <Button variant="scan" size="xl" className="w-full" onClick={resetScanner}>
              <RefreshCw className="w-5 h-5" />
              Escanear Otro
            </Button>
            <Button variant="outline" className="w-full" onClick={() => navigate("/")}>
              Volver al Inicio
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
