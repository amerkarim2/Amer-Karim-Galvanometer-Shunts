// Amer Karim Galvanometer Shunts - turning a galvanometer into an ammeter or a voltmeter (no DOM)
(function (root) {
  'use strict';

  function positive(v, name) {
    var n = Number(v);
    if (!isFinite(n) || n <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return n;
  }

  // The voltage across the galvanometer at full scale.
  function fullScaleVoltage(Ig, G) {
    return positive(Ig, 'تيار الانحراف الكامل') * positive(G, 'مقاومة الجلفانومتر');
  }

  // The shunt that lets the meter read a current I: most of the current goes through the shunt.
  function shuntResistance(Ig, G, I) {
    var ig = positive(Ig, 'تيار الانحراف الكامل');
    var g = positive(G, 'مقاومة الجلفانومتر');
    var total = positive(I, 'التيار المطلوب قياسه');
    if (total <= ig) throw new Error('التيار المطلوب لازم يكون أكبر من تيار الانحراف الكامل');
    return ig * g / (total - ig);
  }

  // The resistance of the ammeter the shunt makes: the shunt in parallel with the coil.
  function ammeterResistance(Ig, G, I) {
    var r = shuntResistance(Ig, G, I);
    var g = positive(G, 'مقاومة الجلفانومتر');
    return r * g / (r + g);
  }

  // The multiplier in series that lets the meter read a voltage V.
  function multiplierResistance(Ig, G, V) {
    var ig = positive(Ig, 'تيار الانحراف الكامل');
    var g = positive(G, 'مقاومة الجلفانومتر');
    var volts = positive(V, 'الجهد المطلوب قياسه');
    if (volts <= ig * g) throw new Error('الجهد المطلوب لازم يكون أكبر من جهد الانحراف الكامل');
    return volts / ig - g;
  }

  // The resistance of the voltmeter the multiplier makes: coil and multiplier in series.
  function voltmeterResistance(Ig, G, V) {
    return positive(G, 'مقاومة الجلفانومتر') + multiplierResistance(Ig, G, V);
  }

  // How much of the total current still passes through the coil, which should be exactly Ig at full scale.
  function currentThroughCoil(Ig, G, I) {
    var r = shuntResistance(Ig, G, I);
    var g = positive(G, 'مقاومة الجلفانومتر');
    return positive(I, 'التيار المطلوب قياسه') * r / (r + g);
  }

  // What the meter reads with this shunt in place when this current passes, as a fraction of full scale.
  // The shunt is fixed here, so half the full-scale current reads half scale.
  function readingFor(Ig, G, shuntR, current) {
    var ig = positive(Ig, 'تيار الانحراف الكامل');
    var g = positive(G, 'مقاومة الجلفانومتر');
    var rs = positive(shuntR, 'مقاومة التوازي');
    return positive(current, 'التيار المار') * rs / (g + rs) / ig;
  }

  // The whole conversion in one object, which is what a question asks for.
  function ammeter(Ig, G, I) {
    var r = shuntResistance(Ig, G, I);
    return {
      kind: 'ammeter',
      range: positive(I, 'التيار المطلوب قياسه'),
      shunt: r,
      resistance: ammeterResistance(Ig, G, I),
      fullScaleVoltage: fullScaleVoltage(Ig, G)
    };
  }

  function voltmeter(Ig, G, V) {
    var m = multiplierResistance(Ig, G, V);
    return {
      kind: 'voltmeter',
      range: positive(V, 'الجهد المطلوب قياسه'),
      multiplier: m,
      resistance: positive(G, 'مقاومة الجلفانومتر') + m,
      fullScaleVoltage: fullScaleVoltage(Ig, G)
    };
  }

  var api = {
    fullScaleVoltage: fullScaleVoltage,
    shuntResistance: shuntResistance,
    ammeterResistance: ammeterResistance,
    multiplierResistance: multiplierResistance,
    voltmeterResistance: voltmeterResistance,
    currentThroughCoil: currentThroughCoil,
    readingFor: readingFor,
    ammeter: ammeter,
    voltmeter: voltmeter
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.GalvanometerShunts = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);