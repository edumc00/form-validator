# FormValidator

Llibreria JavaScript de **validació de formularis** basada en **Programació Orientada a Objectes (POO)**.

Desenvolupada com a part de la UT-7 — *Validació i reutilització de codi*.

---

## Característiques

- ✅ Importable amb `import` (ES Modules)
- ✅ Totalment parametritzable (idioma, comportament d'errors)
- ✅ Nomenclatura clara i consistent en tots els mètodes
- ✅ Suport multiidioma: català, castellà i anglès
- ✅ Regles encadenables i combinables
- ✅ Regles personalitzades amb expressions regulars o funcions pròpies

---

## Instal·lació

Copia el fitxer `src/FormValidator.js` al teu projecte i importa'l:

```js
import FormValidator from './src/FormValidator.js';
```

---

## Ús bàsic

```js
import FormValidator from './src/FormValidator.js';

// 1. Crear una instància
const validator = new FormValidator({ locale: 'ca' });

// 2. Afegir camps amb les seves regles
validator
  .addField('nom',    [FormValidator.required(), FormValidator.minLength(2)])
  .addField('correu', [FormValidator.required(), FormValidator.email()])
  .addField('edat',   [FormValidator.required(), FormValidator.numeric(), FormValidator.min(18)]);

// 3. Validar les dades
const resultat = validator.validate({
  nom:    'Joan',
  correu: 'joan@exemple.com',
  edat:   '25',
});

console.log(resultat.valid);   // true
console.log(resultat.errors);  // {}
```

---

## Opcions de configuració

| Opció         | Tipus     | Per defecte | Descripció                                      |
|---------------|-----------|-------------|--------------------------------------------------|
| `locale`      | `string`  | `'ca'`      | Idioma dels missatges: `'ca'`, `'es'`, `'en'`   |
| `stopOnFirst` | `boolean` | `false`     | Si `true`, atura la validació al primer error   |

```js
const validator = new FormValidator({
  locale: 'es',
  stopOnFirst: true,
});
```

---

## Regles disponibles

Totes les regles s'accedeixen com a **mètodes estàtics** de `FormValidator`:

| Mètode                        | Descripció                                      |
|-------------------------------|--------------------------------------------------|
| `required()`                  | Camp obligatori                                 |
| `minLength(n)`                | Longitud mínima de `n` caràcters               |
| `maxLength(n)`                | Longitud màxima de `n` caràcters               |
| `email()`                     | Format de correu electrònic vàlid              |
| `url()`                       | Format d'URL vàlid                             |
| `numeric()`                   | Només dígits numèrics                          |
| `alpha()`                     | Només lletres (inclou accents)                 |
| `alphanumeric()`              | Lletres i números                              |
| `phone()`                     | Telèfon espanyol (mòbil o fix)                 |
| `postalCode()`                | Codi postal espanyol                           |
| `min(n)`                      | Valor numèric mínim                            |
| `max(n)`                      | Valor numèric màxim                            |
| `pattern(regex)`              | Expressió regular personalitzada              |
| `matches(valor)`              | El valor ha de coincidir amb un altre          |
| `custom(fn, missatge)`        | Funció validadora completament personalitzada  |

---

## Exemples avançats

### Missatge d'error personalitzat

```js
validator.addField('nom', [
  FormValidator.required('El nom no pot estar buit'),
  FormValidator.minLength(3, 'Mínim 3 caràcters, si us plau'),
]);
```

### Validació amb expressió regular (DNI)

```js
validator.addField('dni', [
  FormValidator.required(),
  FormValidator.pattern(/^\d{8}[A-Z]$/, 'Format de DNI invàlid (ex: 12345678A)'),
]);
```

### Regla completament personalitzada

```js
validator.addField('edat', [
  FormValidator.custom(
    (valor) => Number(valor) % 2 === 0,
    "L'edat ha de ser un número parell"
  ),
]);
```

### Validar un sol camp (en temps real)

```js
const resultat = validator.validateField('correu', 'noesuncorreu');
console.log(resultat.valid);   // false
console.log(resultat.errors);  // ['Introdueix un correu electrònic vàlid.']
```

### Obtenir errors després de validar

```js
const { valid } = validator.validate(dades);

if (!valid) {
  const errors = validator.getErrors();
  // { nom: ['Aquest camp és obligatori.'], correu: ['...'] }

  const errorsCorreu = validator.getFieldErrors('correu');
  // ['Introdueix un correu electrònic vàlid.']
}
```

### Formulari de registre complet

```js
import FormValidator from './src/FormValidator.js';

const validator = new FormValidator({ locale: 'ca', stopOnFirst: false });

let password = '';

validator
  .addField('nom',       [FormValidator.required(), FormValidator.alpha(), FormValidator.minLength(2)])
  .addField('cognoms',   [FormValidator.required(), FormValidator.minLength(2)])
  .addField('correu',    [FormValidator.required(), FormValidator.email()])
  .addField('telefon',   [FormValidator.phone()])
  .addField('cp',        [FormValidator.postalCode()])
  .addField('password',  [
    FormValidator.required(),
    FormValidator.minLength(8),
    FormValidator.pattern(/[A-Z]/, 'Ha de contenir almenys una majúscula'),
    FormValidator.pattern(/\d/, 'Ha de contenir almenys un número'),
  ])
  .addField('confirm',   [
    FormValidator.required(),
    FormValidator.matches(() => password, 'Les contrasenyes no coincideixen'),
  ]);

password = 'Segura123';

const dades = {
  nom:      'Joan',
  cognoms:  'García Puig',
  correu:   'joan@exemple.com',
  telefon:  '612345678',
  cp:       '08001',
  password: 'Segura123',
  confirm:  'Segura123',
};

const { valid, errors } = validator.validate(dades);
console.log(valid);   // true
console.log(errors);  // {}
```

---

## Estructura del projecte

```
formValidator/
├── src/
│   └── FormValidator.js    # Codi principal de la llibreria
├── tests/
│   └── FormValidator.test.js  # Proves unitàries (26 tests)
├── package.json
└── README.md
```

---

## Proves unitàries

```bash
node tests/FormValidator.test.js
```

Resultat esperat:

```
📋 FormValidator - Proves unitàries

1. Instanciació i configuració
  ✅ Crea instància amb opcions per defecte
  ...

Resultat: 26 ✅  |  0 ❌
🎉 Totes les proves han passat!
```

---

## Llicència

MIT
