import { useEffect } from "react";
import {
  definePluginApp,
  experimental_useSidebarThreads as useSidebarThreads,
  useBbNavigate,
} from "@get-bb/plugin-sdk/app";

// shortcut: bb internals (its storage key and sidebar markup, checked on 0.52.1).
// If the markup changes, bb's own button behavior returns. If the key changes,
// only the machine stops sticking.
// Drop this plugin once bb keeps the project and machine itself.
const machineKey = (projectId: string) =>
  `bb.promptbox.machine-${encodeURIComponent(projectId)}-1`;

function StickyNewThread() {
  const navigate = useBbNavigate();
  const { projects } = useSidebarThreads();

  useEffect(() => {
    // Capture phase: bb's own handler would reset the project to "No project".
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest(
        'button[aria-label^="New thread in "]',
      );
      const hostId = button
        ?.closest("[data-sidebar-visibility-group]")
        ?.getAttribute("data-sidebar-visibility-group")
        ?.match(/^machine:(host_.+)$/)?.[1];
      if (hostId === undefined) return;
      event.preventDefault();
      event.stopPropagation();
      // bb remembers a machine per project and reads it when you switch project.
      // sessionStorage wins over localStorage there, so this lasts for this window
      // and leaves each project's saved machine alone.
      try {
        for (const { id } of projects) {
          sessionStorage.setItem(machineKey(id), hostId);
        }
      } catch {
        // Storage full or blocked: still open the new thread screen.
      }
      // No projectId: bb keeps the last picked project.
      navigate.toCompose({
        hostId,
        placement: { sectionId: null, pinned: false },
        focusPrompt: true,
        ...(event.metaKey || event.ctrlKey ? { split: true } : {}),
      });
      // On phones the sidebar is a dialog that bb's handler would have closed.
      if (button?.closest('[role="dialog"]')) {
        document.dispatchEvent(
          new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true, cancelable: true }),
        );
      }
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [navigate, projects]);

  return null;
}

export default definePluginApp((app) => {
  app.slots.experimental_appOverlay({
    id: "sticky-new-thread",
    component: StickyNewThread,
  });
});
