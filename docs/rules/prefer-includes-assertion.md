# testy/prefer-includes-assertion

Prefiere `includes(x)` y `doesNotInclude(x)` sobre verificar el resultado booleano de `lista.includes(x)` con `isTrue()` / `isFalse()`.

🔧 Esta regla es arreglable automáticamente con `eslint --fix`.

## Motivación

`includes` y `doesNotInclude` expresan la intención directamente, y el mensaje de falla de Testy muestra la colección y el elemento buscado. Con `isTrue()` / `isFalse()` el mensaje solo dice que se esperaba `true` o `false`, sin contexto.

## Ejemplos

Código **incorrecto**:

```js
assert.that(resultados.includes(elemento)).isTrue();
assert.that(resultados.includes(elemento)).isFalse();
assert.that(nombre.includes('ab')).isTrue();
```

Código **correcto**:

```js
assert.that(resultados).includes(elemento);
assert.that(resultados).doesNotInclude(elemento);
assert.that(nombre).includes('ab');

// No se reporta: no es solo el resultado de includes
assert.that(!resultados.includes(elemento)).isTrue();
assert.that(resultados.includes(elemento) && otraCondicion).isTrue();

// No se reporta: el segundo argumento de Array#includes es `fromIndex`, no es equivalente
assert.that(resultados.includes(elemento, 2)).isTrue();
```

## Notas

- Solo se reconoce la forma `assert.that(<coleccion>.includes(<elemento>)).isTrue()` / `.isFalse()`, con exactamente un argumento en `includes`.
- No se reporta `lista?.includes(x)`: con optional chaining el resultado puede ser `undefined`, por lo que no es equivalente a `includes(x)` / `doesNotInclude(x)` sobre `lista`.
- Los comentarios dentro de los paréntesis de `includes(...)` se conservan al aplicar el arreglo. Si hay comentarios en otro lugar de la llamada (por ejemplo entre la colección y `.includes`, o dentro de `isTrue(...)`), la regla reporta pero no aplica el arreglo automático, para no perderlos.
- Las aserciones `includes` y `doesNotInclude` de Testy funcionan con arrays, strings, `Set` y `Map`, igual que `Array#includes` y `String#includes`.

## Cuándo no usarla

Si preferís la forma explícita con el booleano, por ejemplo porque querés combinarla con otras condiciones en la misma aserción.
