import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { apiService } from "@/services/apiService";
import { toast } from "sonner";
import { Scan, LogIn, Settings2 } from "lucide-react";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { getApiBaseUrl, setApiBaseUrl } from "@/config/api";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [apiUrl, setApiUrl] = useState(getApiBaseUrl());
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username.trim() || !password.trim()) {
      toast.error("Por favor ingresa usuario y contraseña");
      return;
    }

    setIsLoading(true);

    try {
      const response = await apiService.login(username, password);

      if (response.success && response.data?.token) {
        login(response.data.token, response.data.user);
        toast.success(`¡Bienvenido, ${response.data.user.nombre}!`);
        navigate("/");
      } else {
        toast.error("Credenciales inválidas");
      }
    } catch (error) {
      console.error("Login error:", error);
      toast.error(error instanceof Error ? error.message : "Error al conectar con el servidor");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveApiUrl = () => {
    let finalUrl = apiUrl.trim();
    if (finalUrl && !finalUrl.endsWith('/api')) {
      finalUrl = `${finalUrl.replace(/\/$/, '')}/api`;
    }
    setApiBaseUrl(finalUrl);
    toast.success("URL de API actualizada (se agregó /api automáticamente)");
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 safe-area-inset">
      {/* Logo */}
      <div className="mb-10 text-center animate-fade-in">
        <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center glow-primary">
          <Scan className="w-10 h-10 text-primary-foreground" />
        </div>
        <h1 className="text-3xl font-bold gradient-text">POS Scanner</h1>
        <p className="text-muted-foreground mt-2">Punto de Venta Inteligente</p>
      </div>

      {/* Login Form */}
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-4 animate-fade-in"
        style={{ animationDelay: "100ms" }}
      >
        <div className="space-y-3">
          <Input
            type="text"
            placeholder="Usuario"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={isLoading}
            autoComplete="username"
          />
          <Input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
            autoComplete="current-password"
          />
        </div>

        <Button
          type="submit"
          variant="scan"
          size="xl"
          className="w-full"
          disabled={isLoading}
        >
          {isLoading ? (
            <LoadingSpinner size="sm" />
          ) : (
            <>
              <LogIn className="w-5 h-5" />
              Ingresar
            </>
          )}
        </Button>
      </form>

      {/* Settings Toggle */}
      <button
        onClick={() => setShowSettings(!showSettings)}
        className="mt-8 text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2 text-sm"
      >
        <Settings2 className="w-4 h-4" />
        Configuración del servidor
      </button>

      {showSettings && (
        <div className="mt-4 w-full max-w-sm space-y-3 animate-fade-in glass-card p-4 rounded-xl">
          <label className="text-xs text-muted-foreground uppercase tracking-wider">
            URL de la API (Ej: http://10.126.240.21:3000/api)
          </label>
          <Input
            type="url"
            placeholder="http://10.126.240.21:3000/api"
            value={apiUrl}
            onChange={(e) => setApiUrl(e.target.value)}
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleSaveApiUrl}
            className="w-full"
          >
            Guardar y Recargar
          </Button>
        </div>
      )}
    </div>
  );
}
