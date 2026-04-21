class ValidationRule {
  /**
   * @param {string} name - Nom de la regla
   * @param {Function} validator - Funció que retorna true/false
   * @param {string} message - Missatge d'error per defecte
   */
  constructor(name, validator, message) {
    this.name = name;
    this.validator = validator;
    this.message = message;
  }

  /**
   * Executa la validació sobre un valor
   * @param {*} value
   * @returns {boolean}
   */
  validate(value) {
    return this.validator(value);
  }
}

// ─── Classe principal FormValidator ───────────────────────────────────────────
class FormValidator {
  /**
   * @param {Object} options - Opcions de configuració
   * @param {string} [options.locale='ca'] - Idioma dels missatges ('ca', 'es', 'en')
   * @param {boolean} [options.stopOnFirst=false] - Atura en el primer error
   */
  constructor(options = {}) {
    this.locale = options.locale || 'ca';
    this.stopOnFirst = options.stopOnFirst || false;
    this._fields = {};
    this._errors = {};
    this._messages = this._loadMessages();
  }

  // ── Missatges localitzats ──────────────────────────────────────────────────
  _loadMessages() {
    const messages = {
      ca: {
        required: 'Aquest camp és obligatori.',
        minLength: (n) => `Ha de tenir almenys ${n} caràcters.`,
        maxLength: (n) => `No pot superar els ${n} caràcters.`,
        email: 'Introdueix un correu electrònic vàlid.',
        url: 'Introdueix una URL vàlida.',
        numeric: 'Només s\'admeten números.',
        alpha: 'Només s\'admeten lletres.',
        alphanumeric: 'Només s\'admeten lletres i números.',
        phone: 'Introdueix un telèfon vàlid.',
        postalCode: 'Introdueix un codi postal vàlid.',
        min: (n) => `El valor mínim és ${n}.`,
        max: (n) => `El valor màxim és ${n}.`,
        pattern: 'El format no és vàlid.',
        matches: 'Els camps no coincideixen.',
      },
      es: {
        required: 'Este campo es obligatorio.',
        minLength: (n) => `Debe tener al menos ${n} caracteres.`,
        maxLength: (n) => `No puede superar los ${n} caracteres.`,
        email: 'Introduce un correo electrónico válido.',
        url: 'Introduce una URL válida.',
        numeric: 'Solo se admiten números.',
        alpha: 'Solo se admiten letras.',
        alphanumeric: 'Solo se admiten letras y números.',
        phone: 'Introduce un teléfono válido.',
        postalCode: 'Introduce un código postal válido.',
        min: (n) => `El valor mínimo es ${n}.`,
        max: (n) => `El valor máximo es ${n}.`,
        pattern: 'El formato no es válido.',
        matches: 'Los campos no coinciden.',
      },
      en: {
        required: 'This field is required.',
        minLength: (n) => `Must be at least ${n} characters.`,
        maxLength: (n) => `Cannot exceed ${n} characters.`,
        email: 'Enter a valid email address.',
        url: 'Enter a valid URL.',
        numeric: 'Only numbers are allowed.',
        alpha: 'Only letters are allowed.',
        alphanumeric: 'Only letters and numbers are allowed.',
        phone: 'Enter a valid phone number.',
        postalCode: 'Enter a valid postal code.',
        min: (n) => `Minimum value is ${n}.`,
        max: (n) => `Maximum value is ${n}.`,
        pattern: 'Invalid format.',
        matches: 'Fields do not match.',
      },
    };
    return messages[this.locale] || messages['ca'];
  }

  // ── Mètodes de configuració de camps ──────────────────────────────────────

  /**
   * Afegeix un camp al validador amb les seves regles
   * @param {string} fieldName - Nom del camp
   * @param {Array} rules - Array de regles (vegeu addRule)
   * @returns {FormValidator} - Retorna this per encadenar
   */
  addField(fieldName, rules = []) {
    this._fields[fieldName] = rules;
    return this;
  }

  /**
   * Elimina un camp del validador
   * @param {string} fieldName
   * @returns {FormValidator}
   */
  removeField(fieldName) {
    delete this._fields[fieldName];
    delete this._errors[fieldName];
    return this;
  }

  // ── Mètodes de validació principals ───────────────────────────────────────

  /**
   * Valida un objecte de dades contra els camps registrats
   * @param {Object} data - { nomCamp: valor, ... }
   * @returns {{ valid: boolean, errors: Object }}
   */
  validate(data) {
    this._errors = {};

    for (const [fieldName, rules] of Object.entries(this._fields)) {
      const value = data[fieldName];
      const fieldErrors = [];

      for (const rule of rules) {
        if (!rule.validate(value)) {
          const msg = typeof rule.message === 'function'
            ? rule.message()
            : rule.message;
          fieldErrors.push(msg);
          if (this.stopOnFirst) break;
        }
      }

      if (fieldErrors.length > 0) {
        this._errors[fieldName] = fieldErrors;
      }
    }

    return {
      valid: Object.keys(this._errors).length === 0,
      errors: { ...this._errors },
    };
  }

  /**
   * Valida un sol camp per nom
   * @param {string} fieldName
   * @param {*} value
   * @returns {{ valid: boolean, errors: string[] }}
   */
  validateField(fieldName, value) {
    const rules = this._fields[fieldName] || [];
    const errors = [];

    for (const rule of rules) {
      if (!rule.validate(value)) {
        const msg = typeof rule.message === 'function'
          ? rule.message()
          : rule.message;
        errors.push(msg);
        if (this.stopOnFirst) break;
      }
    }

    return { valid: errors.length === 0, errors };
  }

  // ── Getter d'errors ────────────────────────────────────────────────────────

  /**
   * Retorna tots els errors de l'última validació
   * @returns {Object}
   */
  getErrors() {
    return { ...this._errors };
  }

  /**
   * Retorna els errors d'un camp concret
   * @param {string} fieldName
   * @returns {string[]}
   */
  getFieldErrors(fieldName) {
    return this._errors[fieldName] || [];
  }

  // ── Mètodes estàtics per construir regles ─────────────────────────────────

  /**
   * Regla: camp obligatori
   */
  static required(customMessage) {
    return new ValidationRule(
      'required',
      (v) => v !== undefined && v !== null && String(v).trim() !== '',
      customMessage || null, // es resoldrà al moment de validar
    );
  }

  /**
   * Regla: longitud mínima
   */
  static minLength(n, customMessage) {
    return new ValidationRule(
      'minLength',
      (v) => !v || String(v).length >= n,
      customMessage || null,
    );
  }

  /**
   * Regla: longitud màxima
   */
  static maxLength(n, customMessage) {
    return new ValidationRule(
      'maxLength',
      (v) => !v || String(v).length <= n,
      customMessage || null,
    );
  }

  /**
   * Regla: format de correu electrònic
   */
  static email(customMessage) {
    return new ValidationRule(
      'email',
      (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v)),
      customMessage || null,
    );
  }

  /**
   * Regla: format URL
   */
  static url(customMessage) {
    return new ValidationRule(
      'url',
      (v) => {
        if (!v) return true;
        try { new URL(String(v)); return true; } catch { return false; }
      },
      customMessage || null,
    );
  }

  /**
   * Regla: només números
   */
  static numeric(customMessage) {
    return new ValidationRule(
      'numeric',
      (v) => !v || /^\d+$/.test(String(v)),
      customMessage || null,
    );
  }

  /**
   * Regla: només lletres
   */
  static alpha(customMessage) {
    return new ValidationRule(
      'alpha',
      (v) => !v || /^[a-zA-ZÀ-ÿ]+$/.test(String(v)),
      customMessage || null,
    );
  }

  /**
   * Regla: lletres i números
   */
  static alphanumeric(customMessage) {
    return new ValidationRule(
      'alphanumeric',
      (v) => !v || /^[a-zA-ZÀ-ÿ0-9]+$/.test(String(v)),
      customMessage || null,
    );
  }

  /**
   * Regla: telèfon (format espanyol/internacional)
   */
  static phone(customMessage) {
    return new ValidationRule(
      'phone',
      (v) => !v || /^(\+34|0034)?[6789]\d{8}$/.test(String(v).replace(/\s/g, '')),
      customMessage || null,
    );
  }

  /**
   * Regla: codi postal espanyol
   */
  static postalCode(customMessage) {
    return new ValidationRule(
      'postalCode',
      (v) => !v || /^(0[1-9]|[1-4]\d|5[0-2])\d{3}$/.test(String(v)),
      customMessage || null,
    );
  }

  /**
   * Regla: valor mínim numèric
   */
  static min(n, customMessage) {
    return new ValidationRule(
      'min',
      (v) => !v || Number(v) >= n,
      customMessage || null,
    );
  }

  /**
   * Regla: valor màxim numèric
   */
  static max(n, customMessage) {
    return new ValidationRule(
      'max',
      (v) => !v || Number(v) <= n,
      customMessage || null,
    );
  }

  /**
   * Regla: expressió regular personalitzada
   * @param {RegExp} regex
   */
  static pattern(regex, customMessage) {
    return new ValidationRule(
      'pattern',
      (v) => !v || regex.test(String(v)),
      customMessage || null,
    );
  }

  /**
   * Regla: el valor ha de coincidir amb un altre valor
   * @param {*} otherValue - Valor o funció que retorna el valor a comparar
   */
  static matches(otherValue, customMessage) {
    return new ValidationRule(
      'matches',
      (v) => {
        const compare = typeof otherValue === 'function' ? otherValue() : otherValue;
        return v === compare;
      },
      customMessage || null,
    );
  }

  /**
   * Regla completament personalitzada
   * @param {Function} fn - Funció validadora (value) => boolean
   * @param {string} message - Missatge d'error
   */
  static custom(fn, message) {
    return new ValidationRule('custom', fn, message);
  }
}

// ─── Resolució de missatges amb localització ──────────────────────────────────
// Patch intern: resolem els missatges null amb la localització de la instància
const _originalValidate = FormValidator.prototype.validate;
FormValidator.prototype.validate = function (data) {
  this._resolveMessages();
  return _originalValidate.call(this, data);
};

const _originalValidateField = FormValidator.prototype.validateField;
FormValidator.prototype.validateField = function (fieldName, value) {
  this._resolveMessages();
  return _originalValidateField.call(this, fieldName, value);
};

FormValidator.prototype._resolveMessages = function () {
  for (const rules of Object.values(this._fields)) {
    for (const rule of rules) {
      if (rule.message === null) {
        const msgDef = this._messages[rule.name];
        rule.message = msgDef; // pot ser string o funció
      }
    }
  }
};

// ─── Exports ──────────────────────────────────────────────────────────────────
export { FormValidator, ValidationRule };
export default FormValidator;
