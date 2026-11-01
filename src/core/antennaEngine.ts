export const C_LIGHT = 299792458; // speed of light in m/s

export interface YagiDesign {
  frequencyMhz: number;
  wavelengthMeters: number;
  reflectorLengthM: number;
  reflectorSpacingM: number;
  drivenElementLengthM: number;
  directors: Array<{
    directorNumber: number;
    lengthM: number;
    spacingM: number;
  }>;
  totalBoomLengthM: number;
  estimatedGainDbi: number;
}

export interface RhombicDesign {
  frequencyMhz: number;
  wavelengthMeters: number;
  designElevationAngleDeg: number;
  halfInteriorAngleDeg: number;
  legLengthM: number;
  legLengthInWavelengths: number;
  heightAboveGroundM: number;
  estimatedDirectivityDb: number;
  terminatingResistorOhms: number;
}

export interface VeeDesign {
  frequencyMhz: number;
  wavelengthMeters: number;
  legLengthWavelengths: number;
  legLengthM: number;
  includedAngleDeg: number;
  estimatedGainDbi: number;
}

export interface LPDADesign {
  fMinMhz: number;
  fMaxMhz: number;
  tau: number;
  sigma: number;
  halfApexAngleDeg: number;
  totalElements: number;
  boomLengthM: number;
  elements: Array<{
    index: number;
    lengthM: number;
    positionM: number;
  }>;
}

/**
 * Yagi-Uda Antenna Synthesizer
 * Formulations derived from Balanis Antenna Theory
 */
export function designYagiUda(freqMhz: number, elementCount: number = 4): YagiDesign {
  const lambda = C_LIGHT / (freqMhz * 1e6);
  const reflectorLength = 0.495 * lambda;
  const reflectorSpacing = 0.20 * lambda;
  const drivenLength = 0.473 * lambda;

  const directorCount = Math.max(1, elementCount - 2);
  const directors = [];
  let boom = reflectorSpacing;

  for (let i = 0; i < directorCount; i++) {
    const spacing = 0.20 * lambda;
    boom += spacing;
    directors.push({
      directorNumber: i + 1,
      lengthM: Number((Math.max(0.40, 0.440 - i * 0.008) * lambda).toFixed(4)),
      spacingM: Number(spacing.toFixed(4))
    });
  }

  const estimatedGain = 7.0 + 1.8 * Math.log2(elementCount);

  return {
    frequencyMhz: freqMhz,
    wavelengthMeters: Number(lambda.toFixed(4)),
    reflectorLengthM: Number(reflectorLength.toFixed(4)),
    reflectorSpacingM: Number(reflectorSpacing.toFixed(4)),
    drivenElementLengthM: Number(drivenLength.toFixed(4)),
    directors,
    totalBoomLengthM: Number(boom.toFixed(4)),
    estimatedGainDbi: Number(estimatedGain.toFixed(1))
  };
}

/**
 * Travelling-Wave Rhombic Antenna Synthesizer
 * Balanis Formulation: l = λ / (2 sin²Δ), h = λ / (4 sinΔ), φ = 90° - Δ
 */
export function designRhombic(freqMhz: number, waveElevationAngleDeg: number): RhombicDesign {
  const lambda = C_LIGHT / (freqMhz * 1e6);
  const deltaRad = (waveElevationAngleDeg * Math.PI) / 180;

  const halfInteriorAngle = 90 - waveElevationAngleDeg;
  const legLengthM = lambda / (2 * Math.pow(Math.sin(deltaRad), 2));
  const heightM = lambda / (4 * Math.sin(deltaRad));
  const legInLambda = legLengthM / lambda;
  const directivity = 14 + 10 * Math.log10(Math.max(1, legInLambda));

  return {
    frequencyMhz: freqMhz,
    wavelengthMeters: Number(lambda.toFixed(4)),
    designElevationAngleDeg: waveElevationAngleDeg,
    halfInteriorAngleDeg: Number(halfInteriorAngle.toFixed(2)),
    legLengthM: Number(legLengthM.toFixed(2)),
    legLengthInWavelengths: Number(legInLambda.toFixed(2)),
    heightAboveGroundM: Number(heightM.toFixed(2)),
    estimatedDirectivityDb: Number(directivity.toFixed(1)),
    terminatingResistorOhms: 800
  };
}

/**
 * Travelling-Wave Vee Antenna Synthesizer
 */
export function designVee(freqMhz: number, legWavelengths: number = 3): VeeDesign {
  const lambda = C_LIGHT / (freqMhz * 1e6);
  const legLengthM = legWavelengths * lambda;

  // Empirical optimum included angle for maximum forward directivity
  const includedAngleDeg = 2 * (50.9 * Math.pow(legWavelengths, -0.51));
  const gain = 6.0 + 3.0 * Math.log10(legWavelengths);

  return {
    frequencyMhz: freqMhz,
    wavelengthMeters: Number(lambda.toFixed(4)),
    legLengthWavelengths: legWavelengths,
    legLengthM: Number(legLengthM.toFixed(2)),
    includedAngleDeg: Number(includedAngleDeg.toFixed(1)),
    estimatedGainDbi: Number(gain.toFixed(1))
  };
}

/**
 * Log-Periodic Dipole Array (LPDA) Synthesizer
 */
export function designLPDA(fMinMhz: number, fMaxMhz: number, tau = 0.89, sigma = 0.08): LPDADesign {
  const lambdaMax = C_LIGHT / (fMinMhz * 1e6);
  const lambdaMin = C_LIGHT / (fMaxMhz * 1e6);

  const halfApexAngleRad = Math.atan((1 - tau) / (4 * sigma));
  const halfApexAngleDeg = (halfApexAngleRad * 180) / Math.PI;

  const elements = [];
  let currentL = lambdaMax / 2;
  let pos = 0;
  let idx = 1;

  while (currentL >= (lambdaMin / 2) * 0.92) {
    elements.push({
      index: idx++,
      lengthM: Number(currentL.toFixed(4)),
      positionM: Number(pos.toFixed(4))
    });
    const nextL = currentL * tau;
    const spacing = 2 * currentL * sigma;
    pos += spacing;
    currentL = nextL;
  }

  return {
    fMinMhz,
    fMaxMhz,
    tau,
    sigma,
    halfApexAngleDeg: Number(halfApexAngleDeg.toFixed(2)),
    totalElements: elements.length,
    boomLengthM: Number(pos.toFixed(3)),
    elements
  };
}
