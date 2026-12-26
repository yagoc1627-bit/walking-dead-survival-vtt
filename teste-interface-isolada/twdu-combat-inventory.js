/* Add after twdu-refactor-ui.js in the isolated preview's combined module. */
(() => {
  const list = document.querySelector('#inventoryList');
  if (!list) return;
  const isEditing = () => document.body.classList.contains('twdu-edit-mode');
  const escHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const getItem = id => sheet?.items?.find(i => String(i.id) === String(id));
  const configOf = item => item.system?.twduCombat || {};
  const install = () => {
    list.querySelectorAll('.inventory-entry').forEach(card => {
      const title = card.querySelector('.entry-main h3');
      const id = card.querySelector('[data-edit]')?.dataset.edit?.split(':').slice(1).join(':');
      const item = id && getItem(id);
      if (!item || !title) return;
      const config = configOf(item), enabled = config.enabled === false ? false : (item.type === 'weapon' || config.enabled === true);
      card.dataset.combatItem = enabled ? 'true' : 'false';
      card.classList.toggle('twdu-combat-ready', enabled);
      let controls = card.querySelector('.twdu-combat-config');
      if (!isEditing()) { controls?.remove(); return; }
      if (controls) return;
      controls = document.createElement('div'); controls.className = 'twdu-combat-config';
      const skill = config.skill || (item.skill === 'closeCombat' ? 'melee' : item.skill === 'rangedCombat' ? 'ranged' : '');
      controls.innerHTML = `<label class="twdu-combat-enable"><input type="checkbox" data-combat-enabled ${enabled ? 'checked' : ''}> Usar como arma</label>${enabled ? `<div class="twdu-combat-fields"><label>Dano <input type="number" min="0" max="99" step="1" data-combat-damage value="${config.damageConfigured === true || Number(item.damage) > 0 ? escHtml(item.damage) : ''}" placeholder="não definido"></label><label>Tipo <select data-combat-skill><option value="">Selecionar…</option><option value="melee" ${skill==='melee'?'selected':''}>Corpo a corpo</option><option value="ranged" ${skill==='ranged'?'selected':''}>Distância</option></select></label><label>Bônus do item <input type="number" min="-20" max="20" step="1" data-combat-bonus value="${Number.isInteger(Number(item.bonus)) ? escHtml(item.bonus) : ''}" placeholder="0"></label></div><small>Dados nativos da ficha; revise antes de usar.</small>` : '<small>Item genérico: sem dano/tipo presumidos.</small>'}`;
      card.querySelector('.entry-main')?.append(controls);
    });
  };
  const saveField = (card, el) => {
    const editId = card.querySelector('[data-edit]')?.dataset.edit?.split(':').slice(1).join(':');
    const item = editId && getItem(editId); if (!item) return;
    const sys = item.system && typeof item.system === 'object' ? item.system : (item.system = {});
    const cfg = sys.twduCombat && typeof sys.twduCombat === 'object' ? sys.twduCombat : (sys.twduCombat = {});
    if (el.matches('[data-combat-enabled]')) cfg.enabled = el.checked;
    if (el.matches('[data-combat-skill]')) cfg.skill = el.value;
    if (el.matches('[data-combat-damage]')) { item.damage = Math.max(0, Math.min(99, Math.trunc(Number(el.value) || 0))); cfg.damageConfigured = el.value.trim() !== ''; }
    if (el.matches('[data-combat-bonus]')) item.bonus = Math.max(-20, Math.min(20, Math.trunc(Number(el.value) || 0)));
    if (typeof scheduleSave === 'function') scheduleSave();
    if (el.matches('[data-combat-enabled]')) card.querySelector('.twdu-combat-config')?.remove();
    install();
  };
  list.addEventListener('change', e => { const field = e.target.closest('[data-combat-enabled],[data-combat-damage],[data-combat-skill],[data-combat-bonus]'); if (field && isEditing()) saveField(field.closest('.inventory-entry'), field); });
  list.addEventListener('click', e => {
    const card = e.target.closest('.inventory-entry'); if (!card || isEditing() || e.target.closest('button,a,input,select,textarea,label')) return;
    const id = card.querySelector('[data-edit]')?.dataset.edit?.split(':').slice(1).join(':'); const item = id && getItem(id);
    const cfg = item && configOf(item), armed = cfg?.enabled === false ? false : (item?.type === 'weapon' || cfg?.enabled === true);
    if (!item || !armed) return;
    const skill = cfg.skill || (item.skill === 'closeCombat' ? 'melee' : item.skill === 'rangedCombat' ? 'ranged' : '');
    if (!skill || !Number.isInteger(Number(item.damage)) || (Number(item.damage) === 0 && configOf(item).damageConfigured !== true)) { document.dispatchEvent(new CustomEvent('twdu:combat-weapon-config-needed', {detail:{itemId:String(item.id),name:String(item.name||'Item'),missing:!skill?'skill':'damage'}})); return; }
    document.dispatchEvent(new CustomEvent('twdu:combat-weapon', {detail:{name:String(item.name||'Item'),damage:Math.max(0,Math.trunc(Number(item.damage))),bonus:Math.trunc(Number(item.bonus)||0),skill,itemId:String(item.id)}}));
  });
  const observer = new MutationObserver(install);
  observer.observe(list, {childList:true, subtree:true});
  observer.observe(document.body, {attributes:true, attributeFilter:['class']});
  install();
})();
