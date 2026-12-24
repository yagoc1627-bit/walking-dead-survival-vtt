 estado equipado.</p>';
  q("#inventoryCount").textContent = inventory.length; q("#talentCount").textContent = talents.length; q("#encumbrance").textContent = `${inventory.filter(i => i.equipped).reduce((sum, i) => sum + Number(i.weight || 0), 0)} de 8 pontos de peso`;
}
function parseMetadata() { try { const o = JSON.parse(sheet.foundryMetadata.value || "{}"); return o && typeof o === "object" && !Array.isArray(o) ? o : null; } catch { return null; } }
function validateMetadata() { const valid = Boolean(parseMetadata()), node = q("#metadataStatus"); if (node) { node.textContent = valid ? "JSON válido; será salvo nos metadados do jogador Owlbear. Não use para segredos que não devam ficar acessíveis nesse jogador." : "JSON inválido: a ficha será salva, mas esse objeto não será sincronizado."; node.classList.toggle("error-text", !valid); } }
function newId() { let id = uid(); while (sheet.items.some(item => item.id === id)) id = uid(); return id; }
function formField(label, name, value, type = "text", extra = "") { return `<label>${esc(label)}${type === "textarea" ? `<textarea name="${name}" ${extra}>${esc(value)}</textarea>` : `<input type="${type}" name="${name}" value="${esc(value)}" ${extra}>`}</label>`; }
function openEditor(kind, id = null) {
  const item = id ? sheet.items.find(i => i.id === id && (kind === "item" ? ["weapon", "armor", "gear"].includes(i.type) : i.type === kind)) : null;
  editing = { kind, id: item?.id || null };
  q("#dialogEyebrow").textContent = kind === "injury" ? "FERIMENTO CRÍTICO" : kind === "talent" ? "TALENTO" : "INVENTÁRIO";
  q("#dialogTitle").textContent = item ? `Editar ${kind === "injury" ? "ferimento" : kind === "talent" ? "talento" : "item"}` : `Adicionar ${kind === "injury" ? "ferimento crítico" : kind === "talent" ? "talento" : "item"}`;
  const base = item || { type: kind, name: "", description: "", weight: 0, bonus: 0, damage: 1, skill: "", equipped: false, protection: 0, penalty: 0, effect: 0, treated: false, notes: "" };
  let fields = formField("Nome", "name", base.name, "text", 'maxlength="100" required');
  if (kind === "item") fields = `<label>Tipo<select name="type"><option value="weapon" ${base.type === "weapon" ? "selected" : ""}>Arma</option><option value="armor" ${base.type === "armor" ? "selected" : ""}>Armadura</option><option value="gear" ${base.type === "gear" ? "selected" : ""}>Equipamento</option></select></label>` + fields;
  fields += formField("Descrição / efeito", "description", base.description, "textarea", 'rows="3" maxlength="2000"');
  if (kind === "item") {
    fields += `<div class="field-grid">${formField("Peso", "weight", base.weight, "number", 'min="0" max="999"')}${formField("Bôn