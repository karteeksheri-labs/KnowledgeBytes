export interface EstimationInput {
  dau: number;
  requestsPerUserPerDay: number;
  readRatioPercent: number;
  avgPayloadKb: number;
  cacheHitRatePercent: number;
  retentionYears: number;
}

export interface EstimationOutput {
  totalDailyRequests: number;
  avgQps: number;
  peakQps: number;
  readQps: number;
  writeQps: number;
  originQps: number;
  dailyStorageGb: number;
  totalRetentionTb: number;
  egressBandwidthMbps: number;
  estimatedAppServers: number;
}

export function calculateCapacity(input: EstimationInput): EstimationOutput {
  const totalDailyRequests = Math.max(0, input.dau) * Math.max(0, input.requestsPerUserPerDay);
  const avgQps = totalDailyRequests / 86400;
  const peakQps = avgQps * 2.5;
  const readRatio = Math.min(100, Math.max(0, input.readRatioPercent)) / 100;
  const readQps = peakQps * readRatio;
  const writeQps = peakQps * (1 - readRatio);
  const cacheHit = Math.min(100, Math.max(0, input.cacheHitRatePercent)) / 100;
  const originReadQps = readQps * (1 - cacheHit);
  const originQps = originReadQps + writeQps;

  const dailyWrites = totalDailyRequests * (1 - readRatio);
  const dailyStorageGb = (dailyWrites * input.avgPayloadKb) / (1024 * 1024);
  const totalRetentionTb = (dailyStorageGb * 365 * input.retentionYears) / 1024;
  // Peak egress in Mbps: peakQps * KB * 8 bits / 1024
  const egressBandwidthMbps = (peakQps * input.avgPayloadKb * 8) / 1024;
  // Assume 1 app server handles ~2,000 QPS comfortably, minimum 2 for HA
  const estimatedAppServers = Math.max(2, Math.ceil(peakQps / 2000));

  return {
    totalDailyRequests,
    avgQps,
    peakQps,
    readQps,
    writeQps,
    originQps,
    dailyStorageGb,
    totalRetentionTb,
    egressBandwidthMbps,
    estimatedAppServers,
  };
}
