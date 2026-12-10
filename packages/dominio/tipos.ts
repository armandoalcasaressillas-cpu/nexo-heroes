export type Rol = "Vanguardia" | "Control" | "Soporte";

export type Heroe = {
  id: number;
  nombre: string;
  rol: Rol;
  coste: number;
  fuerza: number;
  inteligencia: number;
  velocidad: number;
  arte?: { retrato: string; cuerpoCompleto?: string; columna: number; fila: number; columnas: number; filas: number };
};

export type Mision = {
  id: number;
  nombre: string;
  presupuesto: number;
  objetivo: number;
  rolesRequeridos: Rol[];
  lugarId?: number;
  descripcion?: string;
};
