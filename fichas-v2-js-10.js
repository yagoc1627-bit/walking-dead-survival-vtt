 const a = ATTRS.find(x => x.key === attr.dataset.rollAttribute); rollDice(`Atributo: ${a.label}`, clamp(getPath(sheet, `attributes.${a.key}.value`), 0, 12), 0); }
    else if (skill) { const a = ATTRS.find(x => x.key === skill.dataset.attribute); rollDice(`${SKILL_LABELS[skill.dataset.rollSkill]} (${a.label})`, clamp(getPath(sheet, `attributes.${a.key}.value`), 0, 12), clamp(getPath(sheet, `skills.${skill.dataset.rollSkill}.value`), 0, 12)); }
  });
  document.addEventListener("click", e => {
    const tab = e.target.closest("[data-tab]"); if (tab) activateTab(tab.dataset.tab);
    const step = e.target.closest("[data-step]"); if (step) { const input = q(`[name="${step.dataset.step}"]`); if (input) { input.value = clamp(Number(input.value) + Number(step.dataset.delta), Number(input.min || 0), Number(input.max || 99)); readFormField(input); scheduleSave(); } }
    const add = e.target.closest("[data-add]"); if (add) openEditor(add.dataset.add === "item" ? "item" : add.dataset.add);
    const edit = e.target.closest("[data-edit]"); if (edit) { const [kind, id] = edit.dataset.edit.split(":"); openEditor(kind, id); }
    const remove = e.target.closest("[data-remove]"); if (remove && confirm("Excluir este registro da ficha?")) { sheet.items = sheet.items.filter(i => i.id !== remove.dataset.remove); renderLists(); scheduleSave(); }
    const equip = e.target.closest("[data-toggle-equip]"); if (equip) { const item = sheet.items.find(i => i.id === equip.dataset.toggleEquip); if (item) { item.equipped = !item.equipped; renderLists(); scheduleSave(); } }
  });
  q("#pushBtn").addEventListener("click", doForce);
  q("#saveEntry").addEventListener("click", e => { e.preventDefault(); saveEditor(); });
  q("#exportBtn").addEventListener("click", () => { const blob = new Blob([JSON.stringify({ format: "twdu-owlbear-sheet", version: 2, sheet }, null, 2)], { type: "application/json" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `${(sheet.name || "sobrevivente").toLowerCase().replace(/[^a-z0-9-]+/g, "-")}-twdu.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); });
  q("#importBtn").addEventListener("click", () => q("#fileInput").click());
  q("#fileInput").addEventListener("change", async e => {
    const file = e.target.files?.[0]; if (!file) return;
    try { if (file.size > 2_000_000) throw new Error("Arquivo grande demais"); const parsed = JSON.parse(await file.text()), data = parsed.sheet || parsed; if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Formato inválido"); if (!confirm("Substituir a ficha de sobrevivente atual? Exporte antes para guardar uma cópia.")) return; sheet = mergeDefaults(data); fillForm(); validateMetadata(); scheduleSave(); }
    catch (err) { console.warn("Importação recusada", err); alert("Não consegui ler essa ficha. Escolha um JSON válido exportado por esta extensão."); }
    e.target.value = "";
  });
  q("#newBtn").addEventListe