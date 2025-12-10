export interface Product {
  id: number;
  nombre: string;
  precio_venta: number;
  imagen_url: string | null;
  codigo_barra: string;
  stock?: number;
  descripcion?: string;
  categoria?: string;
}

export interface AuthResponse {
  success: boolean;
  data: {
    token: string;
    user: {
      id: number;
      username: string;
      nombre: string;
      rol: string;
    };
  };
  message?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}
