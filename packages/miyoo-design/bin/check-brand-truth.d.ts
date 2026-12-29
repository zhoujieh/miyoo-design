export interface CheckBrandTruthOptions {
  targetDir?: string;
  truthPath?: string;
  verifyHashes?: boolean;
}

export interface CheckBrandTruthResult {
  ok: boolean;
  targetDir: string;
  truthPath: string;
  violations: string[];
}

export function checkBrandTruth(
  options?: CheckBrandTruthOptions,
): CheckBrandTruthResult;
