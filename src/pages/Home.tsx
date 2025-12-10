import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { Scan, Camera, LogOut, Search, User } from "lucide-react";

export default function Home() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex flex-col safe-area-inset">
      {/* Header */}
      <header className="glass-card border-b border-border/50 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Scan className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-bold text-foreground">POS Scanner</h1>
              <p className="text-xs text-muted-foreground">Escanear • Descubrir</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="text-right mr-2">
              <p className="text-sm font-medium text-foreground">{user?.nombre}</p>
              <p className="text-xs text-muted-foreground">
                {typeof user?.rol === 'object' ? (user.rol as any).nombre : user?.rol}
              </p>
            </div>
            <Button variant="ghost" size="icon" onClick={handleLogout}>
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 gap-6">
        {/* Welcome Message */}
        <div className="text-center mb-4 animate-fade-in">
          <h2 className="text-2xl font-bold text-foreground mb-2">
            ¡Hola, {user?.nombre?.split(" ")[0]}!
          </h2>
          <p className="text-muted-foreground">
            Selecciona un método de búsqueda
          </p>
        </div>

        {/* Action Cards */}
        <div className="w-full max-w-sm space-y-4">
          {/* Barcode Scan */}
          <button
            onClick={() => navigate("/scan")}
            className="w-full glass-card rounded-2xl p-6 text-left transition-all duration-300 hover:scale-[1.02] hover:border-primary/50 animate-fade-in group"
            style={{ animationDelay: "100ms" }}
          >
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center glow-primary group-hover:scale-110 transition-transform">
                <Scan className="w-7 h-7 text-primary-foreground" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-lg text-foreground mb-1">
                  Escanear Código
                </h3>
                <p className="text-sm text-muted-foreground">
                  Usa la cámara para leer códigos de barras al instante
                </p>
              </div>
            </div>
          </button>

          {/* Visual Search */}
          <button
            onClick={() => navigate("/visual-search")}
            className="w-full glass-card rounded-2xl p-6 text-left transition-all duration-300 hover:scale-[1.02] hover:border-accent/50 animate-fade-in group"
            style={{ animationDelay: "200ms" }}
          >
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-accent to-primary flex items-center justify-center glow-accent group-hover:scale-110 transition-transform">
                <Camera className="w-7 h-7 text-accent-foreground" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-lg text-foreground mb-1">
                  Identificar Producto
                </h3>
                <p className="text-sm text-muted-foreground">
                  Toma una foto y la IA encontrará el producto
                </p>
                <span className="inline-flex items-center gap-1 mt-2 text-xs text-primary font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                  Powered by AI
                </span>
              </div>
            </div>
          </button>

          {/* Manual Search */}
          <button
            onClick={() => navigate("/search")}
            className="w-full glass-card rounded-2xl p-6 text-left transition-all duration-300 hover:scale-[1.02] hover:border-border animate-fade-in group"
            style={{ animationDelay: "300ms" }}
          >
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-xl bg-secondary flex items-center justify-center group-hover:scale-110 transition-transform">
                <Search className="w-7 h-7 text-foreground" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-lg text-foreground mb-1">
                  Buscar por Nombre
                </h3>
                <p className="text-sm text-muted-foreground">
                  Busca productos escribiendo el nombre
                </p>
              </div>
            </div>
          </button>
        </div>
      </main>

      {/* Footer */}
      <footer className="p-4 text-center">
        <p className="text-xs text-muted-foreground">
          POS Scanner v1.0 • Punto de Venta Inteligente
        </p>
      </footer>
    </div>
  );
}
