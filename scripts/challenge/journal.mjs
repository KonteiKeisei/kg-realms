// Journal markup is stored in challenge JSON. Clean it before attaching it to the UI.
import { asHtml } from "../place-card.mjs";

const TAGS = new Set("a b blockquote br caption code col colgroup dd del details div dl dt em figcaption figure h1 h2 h3 h4 h5 h6 hr i img li mark ol p pre s section small span strong sub summary sup table tbody td tfoot th thead tr u ul".split(" "));
const ATTRIBUTES = new Set("alt class colspan height id open rowspan scope span start title width".split(" "));
let styles, loading;

export function challengeJournal(value, { secrets = true } = {}) {
  const template = document.createElement("template");
  template.innerHTML = asHtml(value).replace(/\r?\n/g, /<[a-z][\s\S]*>/i.test(String(value)) ? "\n" : "<br>");
  for (const element of template.content.querySelectorAll("*")) {
    if (element.namespaceURI !== "http://www.w3.org/1999/xhtml" || !TAGS.has(element.localName)) {
      element.remove();
      continue;
    }
    for (const { name, value: attr } of [...element.attributes]) {
      const link = (element.localName === "a" && name === "href") || (element.localName === "img" && name === "src");
      if (!ATTRIBUTES.has(name) && !(link && isWebUrl(attr)) && !/^data-kg-[a-z-]+$/.test(name)) element.removeAttribute(name);
    }
  }
  if (!secrets) {
    for (const section of template.content.querySelectorAll(".secret:not(.revealed)")) section.remove();
  }
  const output = document.createElement("div");
  output.append(template.content);
  return output.innerHTML;
}

export function challengeJournalView(value, { className = "", secrets = true } = {}) {
  const html = challengeJournal(value, { secrets });
  return html ? `<div class="kgstyles kgr-journal-view ${className}"><div class="journal-page-content">${html}</div></div>` : "";
}

function isWebUrl(value) {
  try {
    return ["http:", "https:"].includes(new URL(value, "https://local.invalid/").protocol);
  } catch { return false; }
}

export function loadChallengeJournalStyles() {
  if (!game.modules.get("kgstyles")?.active) return;
  return loading ??= connectJournalStyles();
}

async function connectJournalStyles() {
  const path = (file) => new URL(foundry.utils.getRoute("modules/kgstyles/scripts/" + file + ".mjs"), document.baseURI).href;
  try {
    const [editor, templates, portraits, components, shared, popouts] = await Promise.all(
      ["editor", "templates", "npc-portraits", "components", "shared", "portraits"].map(file => import(path(file)))
    );
    styles = { editor, components, shared, popouts };
    Hooks.on("getProseMirrorMenuDropDowns", (menu, menus) => {
      if (!menu.view?.dom?.closest(".kgr-challenge-journal-editor")) return;
      const entries = menus.format?.entries;
      if (!entries || entries.some(entry => entry.action === "kg-headers")) return;
      const translate = key => game.i18n.localize("KGSTYLES.TEXT." + key);
      const item = (action, title, cmd) => ({ action: "kg-" + action, title: "KGSTYLES." + title, cmd });
      const group = (name, children) => ({ action: "kg-" + name.toLowerCase(), title: "KGSTYLES.MENU." + name, children });
      entries.push(
        group("Headers", [1, 2, 3, 4].map(n => item("header-" + n, "MENU.HeaderDivider" + n, editor.toggleHeading(n)))),
        group("Blocks", editor.BLOCK_TYPES.map(type => item("block-" + type, "BLOCK." + type, editor.toggleBlock("block " + type)))),
        group("Templates", ["Scene", "Reference", "State"].map(name => ({
          action: "kg-template-group-" + name, title: "KGSTYLES.GROUP." + name,
          children: templates.TEMPLATES.filter(template => template.group === name).map(template =>
            item("template-" + template.id, "TEMPLATE." + template.id, templates.insertTemplateCommand(template, translate)))
        }))),
        group("Portraits", [
          item("portrait-insert", "PORTRAIT.Insert", portraits.pickPortraitCommand(() => menu.view, translate)),
          item("portrait-style", "PORTRAIT.Style", portraits.stylePortraitCommand(true)),
          item("portrait-unstyled", "PORTRAIT.Unstyle", portraits.stylePortraitCommand(false))
        ]),
        group("Status", templates.STATUS_TYPES.map(status => item("status-" + status, "STATUS." + status, editor.statusCommand(status))))
      );
    });
  } catch (error) {
    console.warn("kg-realms | Could not load KG Styles for skill challenges.", error);
  }
}

export function decorateChallengeJournal(element) {
  if (!styles) return;
  for (const journal of element.querySelectorAll(".kgstyles")) {
    styles.shared.applyAppearance(journal);
    styles.popouts.bindPortraitPopouts(journal);
  }
  styles.components.decorateComponents(element);
}

export function configureChallengeJournalEditor(element, plugins) {
  styles?.shared.applyAppearance(element);
  if (styles && plugins && styles.editor.pm()?.keymap) {
    plugins.kgrExitBlock = styles.editor.pm().keymap({ "Mod-Enter": styles.editor.exitBlock });
  }
}
