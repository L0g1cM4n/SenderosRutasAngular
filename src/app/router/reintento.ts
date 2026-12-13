import { ActivatedRouteSnapshot, Params } from '@angular/router';

function mismoValor(a: unknown, b: unknown): boolean {
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) {
      return false;
    }
    const ordenadoA = [...a].sort();
    const ordenadoB = [...b].sort();
    return ordenadoA.every((valor, indice) => valor === ordenadoB[indice]);
  }
  return a === b;
}

function mismosParams(a: Params, b: Params): boolean {
  const clavesA = Object.keys(a);
  const clavesB = Object.keys(b);
  return (
    clavesA.length === clavesB.length &&
    clavesA.every((clave) => mismoValor(a[clave], b[clave]))
  );
}

function mismaUrl(a: ActivatedRouteSnapshot, b: ActivatedRouteSnapshot): boolean {
  return (
    a.url.length === b.url.length &&
    a.url.every(
      (segmento, indice) =>
        segmento.path === b.url[indice].path &&
        mismosParams(segmento.parameters, b.url[indice].parameters),
    )
  );
}

/** Equivale al modo `paramsChange` del router, incluyendo la cadena de padres. */
function mismosParamsYUrl(a: ActivatedRouteSnapshot, b: ActivatedRouteSnapshot): boolean {
  if (!mismosParams(a.params, b.params) || !mismaUrl(a, b)) {
    return false;
  }

  if (!a.parent && !b.parent) {
    return true;
  }
  if (!a.parent || !b.parent) {
    return false;
  }
  return mismosParamsYUrl(a.parent, b.parent);
}

/**
 * Política de ejecución de guards y resolvers para el detalle de senderos y refugios.
 *
 * Conserva el comportamiento de `paramsChange` en las navegaciones normales y
 * añade una reejecución cuando aparece o cambia el parámetro `reintento`.
 * Cuando el parámetro desaparece (limpieza de la URL), devuelve `false` para no
 * repetir la carga.
 */
export function reintentoOCambioDeRuta(
  desde: ActivatedRouteSnapshot,
  hacia: ActivatedRouteSnapshot,
): boolean {
  if (!mismosParamsYUrl(desde, hacia)) {
    return true;
  }

  const anterior = desde.queryParams['reintento'];
  const siguiente = hacia.queryParams['reintento'];
  return siguiente !== undefined && siguiente !== anterior;
}
