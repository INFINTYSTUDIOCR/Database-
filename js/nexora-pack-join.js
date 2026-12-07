/**
 * Joins the Nexora cursor pack into the customer-service pools already in use.
 * Existing scenarios stay. Pack ids are added once.
 */
(function () {
  var data = typeof NEXORA_SCENARIO_BANK_DATA !== 'undefined' ? NEXORA_SCENARIO_BANK_DATA : null;
  var pack = window.NEXORA_PACK_SCENARIOS || [];
  if (!data || !data.pools || !pack.length) return;
  pack.forEach(function (scenario) {
    if (!scenario || !scenario.poolKey) return;
    var pool = data.pools[scenario.poolKey];
    if (!pool) pool = data.pools[scenario.poolKey] = [];
    var exists = pool.some(function (row) { return row && row.id === scenario.id; });
    if (!exists) pool.push(scenario);
  });
})();
