"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";

export type NavDropdownItem =
  | { type: "link"; label: string; href: string; external?: boolean }
  | { type: "divider" }
  | { type: "section"; label: string };

export type NavDropdownGroup = {
  label: string;
  items: NavDropdownItem[];
};

export type NavDropdownProps = {
  trigger: React.ReactNode;
  groups: NavDropdownGroup[];
  align?: "left" | "right";
  mobile?: boolean;
  /** The unique key identifying this dropdown (e.g., "buy", "rent") */
  dropdownKey: string;
  /** Currently active dropdown key from parent */
  activeKey: string | null;
  /** Callback when this dropdown should open */
  onOpen: (key: string) => void;
  /** Callback when this dropdown should close */
  onClose: () => void;
};

function NavDropdownDesktop({
  trigger,
  groups,
  align = "left",
  dropdownKey,
  activeKey,
  onOpen,
  onClose,
}: NavDropdownProps) {
  const isOpen = activeKey === dropdownKey;
  const ref = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isHoveringTrigger, setIsHoveringTrigger] = useState(false);
  const [isHoveringContent, setIsHoveringContent] = useState(false);

  const close = useCallback(() => {
    closeTimeoutRef.current = setTimeout(() => {
      if (!isHoveringTrigger && !isHoveringContent) {
        onClose();
      }
    }, 200);
  }, [isHoveringTrigger, isHoveringContent, onClose]);

  const cancelClose = useCallback(() => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
    }
  }, []);

  const handleTriggerMouseEnter = useCallback(() => {
    setIsHoveringTrigger(true);
    cancelClose();
    onOpen(dropdownKey);
  }, [cancelClose, dropdownKey, onOpen]);

  const handleTriggerMouseLeave = useCallback(() => {
    setIsHoveringTrigger(false);
    close();
  }, [close]);

  const handleContentMouseEnter = useCallback(() => {
    setIsHoveringContent(true);
    cancelClose();
  }, [cancelClose]);

  const handleContentMouseLeave = useCallback(() => {
    setIsHoveringContent(false);
    close();
  }, [close]);

  useEffect(() => {
    if (!isOpen) return;
    function onDown(e: MouseEvent | TouchEvent) {
      if (
        ref.current &&
        !ref.current.contains(e.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(e.target as Node)
      ) {
        onClose();
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    document.addEventListener("pointerdown", onDown);

    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  return (
    <div
      className="relative"
      onMouseEnter={handleTriggerMouseEnter}
      onMouseLeave={handleTriggerMouseLeave}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="true"
        className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl transition-all duration-200 ${
          isOpen
            ? "text-teal bg-mist"
            : "text-navy/80 hover:text-teal hover:bg-mist"
        }`}
        onClick={() => (isOpen ? onClose() : onOpen(dropdownKey))}
        onMouseEnter={handleTriggerMouseEnter}
        onMouseLeave={handleTriggerMouseLeave}
      >
        {trigger}
      </button>

      {isOpen && (
        <div
          ref={ref}
          className={`absolute z-50 mt-1.5 min-w-[240px] max-h-[calc(100vh-7rem)] rounded-2xl border border-navy/10 bg-white p-2 shadow-xl overflow-y-auto scrollbar-thin ${align === "right" ? "right-0" : "left-0"} animate-dropdown-slide`}
          role="menu"
          onMouseEnter={handleContentMouseEnter}
          onMouseLeave={handleContentMouseLeave}
        >
          {groups.map((group, gIdx) => (
            <div key={gIdx} className="py-1.5">
              {group.label && (
                <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-navy/45">
                  {group.label}
                </p>
              )}
              <ul className="space-y-0.5" role="menubar">
                {group.items.map((item, iIdx) => {
                  if (item.type === "divider") {
                    return (
                      <li
                        key={`${gIdx}-${iIdx}`}
                        className="border-t border-navy/10 my-1.5"
                        role="separator"
                      />
                    );
                  }
                  if (item.type === "section") {
                    return (
                      <li
                        key={`${gIdx}-${iIdx}`}
                        className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-navy/45"
                      >
                        {item.label}
                      </li>
                    );
                  }
                  return (
                    <li key={`${gIdx}-${iIdx}`} role="none">
                      <Link
                        href={item.href}
                        role="menuitem"
                        onClick={onClose}
                        className="block w-full rounded-lg px-3 py-2.5 text-sm font-medium text-navy/80 transition-all duration-150 hover:bg-teal/10 hover:text-teal"
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function NavDropdownMobile({
  trigger,
  groups,
  dropdownKey,
  activeKey,
  onOpen,
  onClose,
}: NavDropdownProps) {
  const isOpen = activeKey === dropdownKey;
  const contentRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // Close dropdown when clicking outside - use mousedown/mouseup to properly handle links
  useEffect(() => {
    if (!isOpen) return;

    let isClickInside = false;

    function onMouseDown(e: MouseEvent) {
      const target = e.target as Node;
      // Check if we clicked inside the submenu content
      if (contentRef.current && contentRef.current.contains(target)) {
        isClickInside = true;
        // Don't close now - wait for mouseup to let Link navigation happen
        return;
      }
      // Check if we clicked the trigger
      if (triggerRef.current && triggerRef.current.contains(target)) {
        return;
      }
      // Click is outside - mark it
      isClickInside = false;
    }

    function onMouseUp(e: MouseEvent) {
      const target = e.target as Node;
      // Only close if mouseup is outside the content
      if (contentRef.current && contentRef.current.contains(target)) {
        isClickInside = false;
        return;
      }
      if (triggerRef.current && triggerRef.current.contains(target)) {
        return;
      }
      // If we didn't start inside AND ended up outside, close
      if (!isClickInside) {
        onClose();
      }
      isClickInside = false;
    }

    function onTouchStart(e: TouchEvent) {
      const target = e.target as Node;
      if (contentRef.current && contentRef.current.contains(target)) {
        isClickInside = true;
      }
    }

    function onTouchEnd(e: TouchEvent) {
      const target = e.target as Node;
      if (contentRef.current && contentRef.current.contains(target)) {
        isClickInside = false;
        return;
      }
      if (triggerRef.current && triggerRef.current.contains(target)) {
        return;
      }
      if (!isClickInside) {
        onClose();
      }
      isClickInside = false;
    }

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }

    // Use capture phase to intercept before bubbling to body
    document.addEventListener("mousedown", onMouseDown, true);
    document.addEventListener("mouseup", onMouseUp, true);
    document.addEventListener("touchstart", onTouchStart);
    document.addEventListener("touchend", onTouchEnd);
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("mousedown", onMouseDown, true);
      document.removeEventListener("mouseup", onMouseUp, true);
      document.removeEventListener("touchstart", onTouchStart);
      document.removeEventListener("touchend", onTouchEnd);
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-controls={`mobile-dropdown-${dropdownKey}`}
        className={`flex w-full items-center justify-between gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-150 ${
          isOpen ? "bg-mist text-teal" : "text-navy hover:bg-mist"
        }`}
        onClick={() => (isOpen ? onClose() : onOpen(dropdownKey))}
      >
        {trigger}
        <svg
          className={`flex-shrink-0 h-4 w-4 transition-transform duration-150 ${
            isOpen ? "rotate-180" : ""
          }`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {/* Accordion-style submenu - conditionally rendered when open */}
      {isOpen && (
        <div
          ref={contentRef}
          id={`mobile-dropdown-${dropdownKey}`}
          role="menu"
          className="border-t border-navy/10 bg-white p-2 animate-slide-down max-h-[70vh] overflow-y-auto"
        >
          {groups.map((group, gIdx) => (
            <div key={gIdx} className="py-1">
              {group.label && (
                <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-navy/45">
                  {group.label}
                </p>
              )}
              <ul className="space-y-0.5" role="menubar">
                {group.items.map((item, iIdx) => {
                  if (item.type === "divider") {
                    return (
                      <li
                        key={`${gIdx}-${iIdx}`}
                        className="border-t border-navy/10 my-1.5"
                        role="separator"
                      />
                    );
                  }
                  if (item.type === "section") {
                    return (
                      <li
                        key={`${gIdx}-${iIdx}`}
                        className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-navy/45"
                      >
                        {item.label}
                      </li>
                    );
                  }
                  return (
                    <li key={`${gIdx}-${iIdx}`} role="none">
                      <Link
                        href={item.href}
                        role="menuitem"
                        onClick={onClose}
                        className="block w-full rounded-lg px-3 py-2 text-sm font-medium text-navy/80 transition-colors hover:bg-teal/10 hover:text-teal"
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function NavDropdown({
  trigger,
  groups,
  align = "left",
  mobile = false,
  dropdownKey,
  activeKey,
  onOpen,
  onClose,
}: NavDropdownProps) {
  if (mobile) {
    return (
      <NavDropdownMobile
        trigger={trigger}
        groups={groups}
        dropdownKey={dropdownKey}
        activeKey={activeKey}
        onOpen={onOpen}
        onClose={onClose}
      />
    );
  }
  return (
    <NavDropdownDesktop
      trigger={trigger}
      groups={groups}
      align={align}
      dropdownKey={dropdownKey}
      activeKey={activeKey}
      onOpen={onOpen}
      onClose={onClose}
    />
  );
}

export function NavDropdownTrigger({
  children,
}: {
  children: React.ReactNode;
}) {
  return <span className="flex items-center gap-1">{children}</span>;
}