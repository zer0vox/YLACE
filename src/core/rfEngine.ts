export interface LinkParams {
  freqMhz: number;         // Operating Frequency in MHz
  distanceKm: number;      // Path distance in km
  txPowerDbm: number;      // Transmitter RF power (dBm)
  txGainDbi: number;       // Transmitter antenna gain (dBi)
  rxGainDbi: number;       // Receiver antenna gain (dBi)
  cableLossDb: number;     // Total cable & connector losses (dB)
  rxSensitivityDbm: number;// Receiver threshold (dBm)
  bandwidthMhz: number;    // Channel bandwidth (MHz)
  noiseFigureDb: number;   // Receiver noise figure (dB)
  hTxMeters: number;       // Tower height at Tx (m)
  hRxMeters: number;       // Tower height at Rx (m)
  kFactor: number;         // Effective earth radius factor (default 4/3 = 1.333)
}

export interface LinkEvaluation {
  fsplDb: number;
  rxPowerDbm: number;
  thermalNoiseDbm: number;
  snrDb: number;
  fadeMarginDb: number;
  status: 'PASS' | 'MARGINAL' | 'FAIL';
  maxFresnelRadiusM: number;
  fresnel60PercentM: number;
  earthBulgeMidpointM: number;
  radioHorizonKm: number;
  isHorizonExceeded: boolean;
  eirpDbm: number;
}

export interface ProfilePoint {
  distKm: number;
  groundM: number;
  bulgeM: number;
  losRayM: number;
  fresnelUpperM: number;
  fresnelLowerM: number;
  fresnel60LowerM: number;
}

export function evaluateLink(p: LinkParams): LinkEvaluation {
  const k = p.kFactor || 1.333;

  // 1. Free Space Path Loss (FSPL) = 32.44 + 20*log10(d_km) + 20*log10(f_MHz)
  const fsplDb = 32.44 + 20 * Math.log10(Math.max(0.001, p.distanceKm)) + 20 * Math.log10(Math.max(1, p.freqMhz));

  // 2. EIRP = TxPower + TxGain - CableLossTx (half cable loss)
  const eirpDbm = p.txPowerDbm + p.txGainDbi - (p.cableLossDb / 2);

  // 3. Received Signal Power (Prx)
  const rxPowerDbm = p.txPowerDbm + p.txGainDbi + p.rxGainDbi - p.cableLossDb - fsplDb;

  // 4. Thermal Noise Floor: N = -174 dBm/Hz + 10*log10(Bandwidth_Hz) + NF
  const bandwidthHz = Math.max(1, p.bandwidthMhz) * 1e6;
  const thermalNoiseDbm = -174 + 10 * Math.log10(bandwidthHz) + p.noiseFigureDb;

  // 5. SNR and Fade Margin
  const snrDb = rxPowerDbm - thermalNoiseDbm;
  const fadeMarginDb = rxPowerDbm - p.rxSensitivityDbm;

  // 6. Fresnel Zone 1 Midpoint Radius: R1 = 8.657 * sqrt(D_km / f_GHz)
  const freqGhz = Math.max(0.01, p.freqMhz / 1000);
  const maxFresnelRadiusM = 8.657 * Math.sqrt(Math.max(0.01, p.distanceKm) / freqGhz);
  const fresnel60PercentM = 0.6 * maxFresnelRadiusM;

  // 7. Earth Bulge at Midpoint: h = (d1 * d2) / (12.74 * k)
  const dMid = p.distanceKm / 2;
  const earthBulgeMidpointM = (dMid * dMid) / (12.74 * k);

  // 8. Radio Horizon: d_hor = 3.57 * sqrt(k * h1) + 3.57 * sqrt(k * h2)
  const radioHorizonKm = 3.57 * (Math.sqrt(k * Math.max(0.1, p.hTxMeters)) + Math.sqrt(k * Math.max(0.1, p.hRxMeters)));
  const isHorizonExceeded = p.distanceKm > radioHorizonKm;

  // 9. Verdict Decision Matrix (BRD Section BR-01)
  let status: 'PASS' | 'MARGINAL' | 'FAIL' = 'FAIL';
  if (fadeMarginDb >= 15 && snrDb >= 20 && !isHorizonExceeded) {
    status = 'PASS';
  } else if (fadeMarginDb >= 8 && snrDb >= 12 && !isHorizonExceeded) {
    // Beyond the radio horizon there is no line of sight, so the link cannot
    // merely be "marginal" — it fails regardless of the computed fade margin.
    status = 'MARGINAL';
  }

  return {
    fsplDb: Number(fsplDb.toFixed(2)),
    rxPowerDbm: Number(rxPowerDbm.toFixed(2)),
    thermalNoiseDbm: Number(thermalNoiseDbm.toFixed(2)),
    snrDb: Number(snrDb.toFixed(2)),
    fadeMarginDb: Number(fadeMarginDb.toFixed(2)),
    status,
    maxFresnelRadiusM: Number(maxFresnelRadiusM.toFixed(2)),
    fresnel60PercentM: Number(fresnel60PercentM.toFixed(2)),
    earthBulgeMidpointM: Number(earthBulgeMidpointM.toFixed(2)),
    radioHorizonKm: Number(radioHorizonKm.toFixed(2)),
    isHorizonExceeded,
    eirpDbm: Number(eirpDbm.toFixed(2))
  };
}

export function generatePathProfile(p: LinkParams, steps = 30): ProfilePoint[] {
  const points: ProfilePoint[] = [];
  const k = p.kFactor || 1.333;
  const lambdaM = 299792458 / (p.freqMhz * 1e6);

  const startHeight = p.hTxMeters;
  const endHeight = p.hRxMeters;

  for (let i = 0; i <= steps; i++) {
    const fraction = i / steps;
    const distKm = fraction * p.distanceKm;
    const d1Km = distKm;
    const d2Km = p.distanceKm - distKm;

    // Linear LOS line from Tx antenna top to Rx antenna top
    const losRayM = startHeight + fraction * (endHeight - startHeight);

    // Earth curvature bulge h = (d1 * d2) / (12.74 * k)
    const bulgeM = (d1Km * d2Km) / (12.74 * k);

    // Fresnel radius at this fraction: R = sqrt( (lambda * d1 * d2) / (d1 + d2) )
    // with d1, d2 in meters
    const d1M = d1Km * 1000;
    const d2M = d2Km * 1000;
    const totalM = p.distanceKm * 1000;
    const fresnelRadiusM = totalM > 0 ? Math.sqrt((lambdaM * d1M * d2M) / totalM) : 0;

    points.push({
      distKm: Number(distKm.toFixed(2)),
      groundM: bulgeM,
      bulgeM: Number(bulgeM.toFixed(2)),
      losRayM: Number(losRayM.toFixed(2)),
      fresnelUpperM: Number((losRayM + fresnelRadiusM).toFixed(2)),
      fresnelLowerM: Number((losRayM - fresnelRadiusM).toFixed(2)),
      fresnel60LowerM: Number((losRayM - 0.6 * fresnelRadiusM).toFixed(2))
    });
  }

  return points;
}
