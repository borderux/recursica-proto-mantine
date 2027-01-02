import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { useNavigate, useSearchParams } from "react-router";
import type { Role } from "./roles";
import { roleSearch, startSearch } from "./startAddress";

// Not a part of any design, and it must never look like one. So it uses plain
// elements with its own style, and nothing of the adapter or the theme.
const STYLE = `
.control {
  font: 500 11px/1 system-ui, sans-serif;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
}
button {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
}
button:focus-visible {
  outline: 2px solid #8ab4ff;
  outline-offset: -2px;
}
.open {
  display: flex;
  align-items: center;
  gap: 5px;
  max-width: 140px;
  height: 22px;
  padding: 0 9px;
  border-radius: 0 0 7px 7px;
  background: #1b1d21;
  color: #f4f5f7;
}
.name {
  overflow: hidden;
  /* room for letters such as g and y */
  line-height: 16px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.arrow {
  flex: none;
  width: 0;
  border: 3.5px solid transparent;
  border-top-color: currentColor;
  border-bottom-width: 0;
}
.menu {
  position: absolute;
  top: 26px;
  box-sizing: border-box;
  width: max-content;
  min-width: 160px;
  max-width: min(280px, calc(100vw - 16px));
  max-height: calc(100vh - 34px);
  overflow-y: auto;
  padding: 4px;
  border-radius: 7px;
  background: #1b1d21;
  color: #f4f5f7;
  box-shadow: 0 4px 16px rgb(0 0 0 / 35%);
}
.menu button {
  display: flex;
  align-items: center;
  width: 100%;
  height: 30px;
  padding: 0 12px 0 0;
  border-radius: 4px;
  font-size: 12px;
}
.menu button:hover,
.menu button:focus-visible {
  background: #363a42;
}
.mark {
  flex: none;
  width: 26px;
  text-align: center;
}
.line {
  height: 1px;
  margin: 4px 0;
  background: #454a54;
}
`;

// "Hide" holds until the page is loaded again, also on other prototypes.
let isHidden = false;

/**
 * A place of its own on top of the page, in a shadow root: the theme's styles
 * don't reach it, and nothing that reads the design finds it.
 */
function OnTop({ children }: { children: ReactNode }) {
  const [root, setRoot] = useState<ShadowRoot>();

  useEffect(() => {
    const host = document.createElement("div");
    host.setAttribute("data-prototype-control", "");
    // Escape closes this control's menu then, not the design's window below
    host.setAttribute("data-mantine-stop-propagation", "true");
    host.style.cssText =
      "all: initial; position: fixed; top: 0; left: 50%; transform: translateX(-50%); z-index: 2147483647; pointer-events: auto;";
    setRoot(host.attachShadow({ mode: "open" }));
    document.body.append(host);
    return () => host.remove();
  }, []);

  return root && createPortal(children, root);
}

/**
 * The small control on top of a prototype: as whom it's looked at, and the way
 * back to the landing page. It takes no room from the design.
 */
export function PrototypeControl({
  roles,
  role,
}: {
  roles: Role[];
  role: Role | undefined;
}) {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [hidden, setHidden] = useState(isHidden);
  const [isOpen, setIsOpen] = useState(false);
  const control = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  const entries = () => [
    ...(control.current?.querySelectorAll<HTMLElement>("[role^=menuitem]") ??
      []),
  ];

  useEffect(() => {
    if (!isOpen) return;
    const box = control.current;
    const items = [
      ...(box?.querySelectorAll<HTMLElement>("[role^=menuitem]") ?? []),
    ];
    (
      items.find((x) => x.getAttribute("aria-checked") === "true") ?? items[0]
    )?.focus();
    const outside = (event: Event) => {
      if (box && !event.composedPath().includes(box)) setIsOpen(false);
    };
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("focusin", outside, true);
    return () => {
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("focusin", outside, true);
    };
  }, [isOpen]);

  if (hidden) return null;

  const close = () => {
    setIsOpen(false);
    opener.current?.focus();
  };
  const go = (search: string) => {
    close();
    navigate({ search });
  };
  const hide = () => {
    isHidden = true;
    setHidden(true);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (!isOpen) {
      if (event.key !== "ArrowDown") return;
      event.preventDefault();
      setIsOpen(true);
      return;
    }
    if (event.key === "Escape") {
      event.stopPropagation();
      close();
      return;
    }
    if (event.key === "Tab") return setIsOpen(false);
    const items = entries();
    const at = items.findIndex((x) => x.matches(":focus"));
    const to = {
      ArrowDown: (at + 1) % items.length,
      ArrowUp: (at <= 0 ? items.length : at) - 1,
      Home: 0,
      End: items.length - 1,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    items[to]?.focus();
  };

  const viewOf = (x: Role) => `${x.name} view`;
  const name = role ? viewOf(role) : "Prototype";
  return (
    <OnTop>
      <style>{STYLE}</style>
      <div className="control" ref={control} onKeyDown={onKeyDown}>
        <button
          ref={opener}
          type="button"
          className="open"
          title={name}
          aria-haspopup="menu"
          aria-expanded={isOpen}
          aria-controls={isOpen ? menuId : undefined}
          onClick={() => setIsOpen((was) => !was)}
        >
          <span className="name">{name}</span>
          <span className="arrow" aria-hidden />
        </button>
        {isOpen && (
          <div id={menuId} role="menu" aria-label="Prototype" className="menu">
            {roles.map((x) => (
              <button
                key={x.id}
                type="button"
                role="menuitemradio"
                aria-checked={x.id === role?.id}
                tabIndex={-1}
                title={viewOf(x)}
                onClick={() => go(roleSearch(params, x))}
              >
                <span className="mark" aria-hidden>
                  {x.id === role?.id && "✓"}
                </span>
                <span className="name">{viewOf(x)}</span>
              </button>
            ))}
            {roles.length > 0 && <div role="separator" className="line" />}
            <button
              type="button"
              role="menuitem"
              tabIndex={-1}
              onClick={() => go(startSearch(params))}
            >
              <span className="mark" />
              Start page
            </button>
            <button type="button" role="menuitem" tabIndex={-1} onClick={hide}>
              <span className="mark" />
              Hide
            </button>
          </div>
        )}
      </div>
    </OnTop>
  );
}
