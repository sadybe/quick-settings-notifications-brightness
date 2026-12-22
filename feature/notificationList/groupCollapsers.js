import {
  hasCaptureContainerInternals,
  hasEventCollapseInternals,
} from "../../infra/gnome/shellInternals.js";
const COLLAPSE_EVENTS = ["captured-event::button", "captured-event::touch", "captured-event::key"];
const captureContainerCollapser = {
  attachIfSupported: (messageList, container, undo) => {
    if (!hasCaptureContainerInternals(messageList)) return false;
    undo.apply(
      () => {
        const previous = messageList._captureContainer;
        messageList.setCaptureContainer(container);
        return previous;
      },
      (previous) => messageList.setCaptureContainer(previous),
    );
    return true;
  },
};
const capturedEventCollapser = {
  attachIfSupported: (messageList, container, undo) => {
    if (!hasEventCollapseInternals(messageList)) return false;
    const ids = COLLAPSE_EVENTS.map((signal) =>
      container.connect(signal, (_actor, event) =>
        messageList.maybeCollapseMessageGroupForEvent(event),
      ),
    );
    undo.push(() => ids.forEach((id) => container.disconnect(id)));
    return true;
  },
};
export const GROUP_COLLAPSERS = [captureContainerCollapser, capturedEventCollapser];
