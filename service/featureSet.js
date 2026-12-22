export const FeaturePhase = {
  ENABLE: "enable",
  DISABLE: "disable",
};

export class FeatureSet {
  features;
  onError;
  enabled = new Set();
  constructor(features, onError) {
    this.features = features;
    this.onError = onError;
  }
  enableAll() {
    this.features.forEach((feature) => this.enable(feature));
  }
  disableAll() {
    [...this.features].reverse().forEach((feature) => this.disable(feature));
  }
  restartAll(ids) {
    const running = this.features.filter(
      (feature) => ids.includes(feature.id) && this.enabled.has(feature),
    );
    [...running].reverse().forEach((feature) => this.disable(feature));
    running.forEach((feature) => this.enable(feature));
  }
  enable(feature) {
    try {
      feature.enable();
      this.enabled.add(feature);
    } catch (error) {
      this.onError(feature.id, FeaturePhase.ENABLE, error);
    }
  }
  disable(feature) {
    if (!this.enabled.delete(feature)) return;
    try {
      feature.disable();
    } catch (error) {
      this.onError(feature.id, FeaturePhase.DISABLE, error);
    }
  }
}
