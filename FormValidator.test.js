// tests/FormValidator.test.js
// Proves unitàries de la llibreria FormValidator
// UT-7: Validació i reutilització de codi

import FormValidator from '../src/FormValidator.js';

let passed = 0;
let failed = 0;

function test(description, fn) {
  try {
    fn();
    console.log(`  ✅ ${description}`);
    passed++;
  } catch (err) {
    console.log(`  ❌ ${description}`);
    console.log(`     → ${err.message}`);
    failed++;
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message || 'Assertion failed');
}

// ─── TESTS ────────────────────────────────────────────────────────────────────

console.log('\n📋 FormValidator - Proves unitàries\n');

// Grup 1: Instanciació
console.log('1. Instanciació i configuració');

test('Crea instància amb opcions per defecte', () => {
  const v = new FormValidator();
  assert(v.locale === 'ca');
  assert(v.stopOnFirst === false);
});

test('Crea instància amb idioma anglès', () => {
  const v = new FormValidator({ locale: 'en' });
  assert(v.locale === 'en');
});

test('Crea instància amb stopOnFirst', () => {
  const v = new FormValidator({ stopOnFirst: true });
  assert(v.stopOnFirst === true);
});

// Grup 2: Regla required
console.log('\n2. Regla required');

test('Rebutja camp buit', () => {
  const v = new FormValidator();
  v.addField('nom', [FormValidator.required()]);
  const { valid } = v.validate({ nom: '' });
  assert(!valid, 'Hauria de ser invàlid');
});

test('Rebutja null', () => {
  const v = new FormValidator();
  v.addField('nom', [FormValidator.required()]);
  const { valid } = v.validate({ nom: null });
  assert(!valid);
});

test('Accepta valor no buit', () => {
  const v = new FormValidator();
  v.addField('nom', [FormValidator.required()]);
  const { valid } = v.validate({ nom: 'Joan' });
  assert(valid, 'Hauria de ser vàlid');
});

// Grup 3: Regles de longitud
console.log('\n3. Regles de longitud');

test('minLength rebutja cadena curta', () => {
  const v = new FormValidator();
  v.addField('pwd', [FormValidator.minLength(8)]);
  const { valid } = v.validate({ pwd: '1234' });
  assert(!valid);
});

test('minLength accepta cadena suficient', () => {
  const v = new FormValidator();
  v.addField('pwd', [FormValidator.minLength(4)]);
  const { valid } = v.validate({ pwd: '1234' });
  assert(valid);
});

test('maxLength rebutja cadena llarga', () => {
  const v = new FormValidator();
  v.addField('nick', [FormValidator.maxLength(5)]);
  const { valid } = v.validate({ nick: 'abcdefgh' });
  assert(!valid);
});

// Grup 4: Formats
console.log('\n4. Formats (email, URL, telèfon...)');

test('email vàlid passa', () => {
  const v = new FormValidator();
  v.addField('correu', [FormValidator.email()]);
  const { valid } = v.validate({ correu: 'prova@domini.com' });
  assert(valid);
});

test('email invàlid no passa', () => {
  const v = new FormValidator();
  v.addField('correu', [FormValidator.email()]);
  const { valid } = v.validate({ correu: 'noesuncorreu' });
  assert(!valid);
});

test('URL vàlida passa', () => {
  const v = new FormValidator();
  v.addField('web', [FormValidator.url()]);
  const { valid } = v.validate({ web: 'https://exemple.com' });
  assert(valid);
});

test('Telèfon espanyol vàlid passa', () => {
  const v = new FormValidator();
  v.addField('tel', [FormValidator.phone()]);
  const { valid } = v.validate({ tel: '612345678' });
  assert(valid);
});

test('Codi postal vàlid passa', () => {
  const v = new FormValidator();
  v.addField('cp', [FormValidator.postalCode()]);
  const { valid } = v.validate({ cp: '08001' });
  assert(valid);
});

// Grup 5: Numèrics
console.log('\n5. Validació numèrica');

test('numeric accepta número', () => {
  const v = new FormValidator();
  v.addField('edat', [FormValidator.numeric()]);
  const { valid } = v.validate({ edat: '25' });
  assert(valid);
});

test('numeric rebutja text', () => {
  const v = new FormValidator();
  v.addField('edat', [FormValidator.numeric()]);
  const { valid } = v.validate({ edat: 'vint-i-cinc' });
  assert(!valid);
});

test('min rebutja valor petit', () => {
  const v = new FormValidator();
  v.addField('edat', [FormValidator.min(18)]);
  const { valid } = v.validate({ edat: '15' });
  assert(!valid);
});

test('max rebutja valor gran', () => {
  const v = new FormValidator();
  v.addField('edat', [FormValidator.max(99)]);
  const { valid } = v.validate({ edat: '150' });
  assert(!valid);
});

// Grup 6: Pattern i custom
console.log('\n6. Pattern i regles personalitzades');

test('pattern accepta DNI vàlid', () => {
  const v = new FormValidator();
  v.addField('dni', [FormValidator.pattern(/^\d{8}[A-Z]$/)]);
  const { valid } = v.validate({ dni: '12345678A' });
  assert(valid);
});

test('custom rebutja valor parell', () => {
  const v = new FormValidator();
  v.addField('num', [FormValidator.custom((val) => Number(val) % 2 !== 0, 'Ha de ser imparell')]);
  const { valid } = v.validate({ num: '4' });
  assert(!valid);
});

// Grup 7: Múltiples regles i encadenament
console.log('\n7. Múltiples regles i encadenament');

test('Múltiples regles al mateix camp', () => {
  const v = new FormValidator();
  v.addField('pwd', [
    FormValidator.required(),
    FormValidator.minLength(8),
    FormValidator.pattern(/[A-Z]/, 'Ha de tenir majúscules'),
  ]);
  const { valid, errors } = v.validate({ pwd: 'feble' });
  assert(!valid);
  assert(errors.pwd.length >= 2);
});

test('Encadenament addField', () => {
  const v = new FormValidator()
    .addField('nom', [FormValidator.required()])
    .addField('correu', [FormValidator.email()]);

  const { valid } = v.validate({ nom: 'Joan', correu: 'joan@test.com' });
  assert(valid);
});

test('stopOnFirst retorna un sol error per camp', () => {
  const v = new FormValidator({ stopOnFirst: true });
  v.addField('pwd', [
    FormValidator.required(),
    FormValidator.minLength(8),
    FormValidator.pattern(/[A-Z]/),
  ]);
  const { errors } = v.validate({ pwd: '' });
  assert(errors.pwd.length === 1);
});

// Grup 8: validateField individual
console.log('\n8. validateField individual');

test('validateField retorna errors del camp', () => {
  const v = new FormValidator();
  v.addField('correu', [FormValidator.required(), FormValidator.email()]);
  const { valid, errors } = v.validateField('correu', 'noesuncorreu');
  assert(!valid);
  assert(errors.length > 0);
});

// Grup 9: Localització
console.log('\n9. Localització de missatges');

test('Missatges en espanyol', () => {
  const v = new FormValidator({ locale: 'es' });
  v.addField('nom', [FormValidator.required()]);
  const { errors } = v.validate({ nom: '' });
  assert(errors.nom[0].includes('obligatorio'));
});

test('Missatges en anglès', () => {
  const v = new FormValidator({ locale: 'en' });
  v.addField('nom', [FormValidator.required()]);
  const { errors } = v.validate({ nom: '' });
  assert(errors.nom[0].includes('required'));
});

// ─── RESUM ────────────────────────────────────────────────────────────────────
console.log('\n─────────────────────────────────');
console.log(`Resultat: ${passed} ✅  |  ${failed} ❌`);
if (failed === 0) {
  console.log('🎉 Totes les proves han passat!\n');
} else {
  console.log('⚠️  Algunes proves han fallat.\n');
  process.exit(1);
}
