import type { NextConfig } from "next";
import { execSync } from "child_process";

function getCommitHash(): string | undefined {
  try {
    return execSync("git rev-parse HEAD", { stdio: ["pipe", "pipe", "ignore"] })
      .toString()
      .trim();
  } catch {
    return undefined;
  }
}

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_COMMIT_HASH: getCommitHash(),
  },
};

export default nextConfig;
