import { signal, computed } from "@preact/signals-core";

// Presupuesto reactivo: `costes` es la única fuente; `disponible` se DERIVA con computed
// y se recalcula solo cuando cambia `costes`. No hay que sincronizar nada con useEffect.
export function crearPresupuesto(limite: number) {
  const costes = signal<number[]>([]); // cada llamada crea sus propias señales: presupuestos independientes
  const disponible = computed(() => limite - costes.value.reduce((total, coste) => total + coste, 0));

  // Se asigna un array NUEVO: si se mutara con push, la señal no notificaría el cambio.
  const añadir = (coste: number) => {
    costes.value = [...costes.value, coste];
  };
  const retirar = (indice: number) => {
    costes.value = costes.value.filter((_, i) => i !== indice);
  };

  return { costes, disponible, añadir, retirar };
}
