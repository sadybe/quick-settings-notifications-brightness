import { detectDisplays, readBrightness, setBrightness } from "../../infra/ddc/ddcutil.js";
import { SettingsKey } from "../../infra/gnome/settingsKeys.js";

const DEFAULT_VCP_CODE = "10";

export class DDCBrightnessController {
  settings;
  displays = [];
  detectComplete = false;
  disposed = false;
  generation = 0;
  onChanged = null;
  onDetectComplete = null;

  constructor(settings) {
    this.settings = settings;
  }

  get vcpCode() {
    return DEFAULT_VCP_CODE;
  }

  get linkDisplays() {
    return this.settings.get_boolean(SettingsKey.DDC_LINK_DISPLAYS);
  }

  cleanup() {
    this.disposed = true;
    this.generation++;
    this.onChanged = null;
    this.onDetectComplete = null;
  }

  detect() {
    const generation = ++this.generation;
    detectDisplays((parsed) => {
      if (this.disposed || generation !== this.generation) return;
      this.displays = parsed.map((display) => ({
        bus: display.bus,
        name: display.name,
        connector: display.connector,
        currentValue: 50,
        sentValue: null,
        inFlight: false,
        readToken: 0,
      }));
      this.detectComplete = true;
      this.onDetectComplete?.();
      for (const display of this.displays) this.readDisplay(display);
    });
  }

  // Re-read values from the monitor, e.g. after adjusting brightness from the
  // DDC Brightness Controller extension or from the monitor's own buttons.
  readAll() {
    if (this.disposed || !this.detectComplete) return;
    for (const display of this.displays) {
      if (!display.inFlight) this.readDisplay(display);
    }
  }

  readDisplay(display) {
    if (!this.displays.includes(display)) return;
    const token = ++display.readToken;
    readBrightness(display.bus, this.vcpCode, (value) => {
      if (this.disposed || token !== display.readToken) return;
      if (!this.displays.includes(display) || display.inFlight || value === null) return;
      display.sentValue = value;
      display.currentValue = value;
      this.onChanged?.();
    });
  }

  setMainFromSlider(pct) {
    const targets = this.linkDisplays ? this.displays : this.displays.slice(0, 1);
    this.setTargets(targets, pct);
  }

  setDisplayFromSlider(display, pct) {
    if (!this.displays.includes(display)) return;
    const targets = this.linkDisplays ? this.displays : [display];
    this.setTargets(targets, pct);
  }

  setTargets(targets, rawValue) {
    if (this.disposed || targets.length === 0) return;
    const value = Math.max(0, Math.min(100, Math.round(rawValue)));
    for (const display of targets) {
      display.readToken++;
      display.currentValue = value;
      this.requestSend(display);
    }
    this.onChanged?.();
  }

  // Reconcile a display toward its target: if nothing is in flight and the
  // target differs from what was last sent, send it. On completion this is
  // re-run so any newer target is picked up, with one write in flight at a time.
  requestSend(display) {
    if (this.disposed || display.inFlight) return;
    if (display.currentValue === display.sentValue) return;
    const value = display.currentValue;
    display.sentValue = value;
    display.inFlight = true;
    setBrightness(display.bus, this.vcpCode, value, () => {
      if (this.disposed) return;
      display.inFlight = false;
      this.requestSend(display);
    });
  }
}
