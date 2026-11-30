// Register an asset only after the original work has passed its review.
export type ApprovedAsset = Readonly<{
  url: string
  creator: string
  review: string
}>
export interface Assets {
  character: ApprovedAsset | null
  openingVoice: (ApprovedAsset & { transcript: string }) | null
  referenceFrames: readonly ApprovedAsset[]
}
export const assets: Assets = {
  character: null,
  openingVoice: null,
  referenceFrames: [],
}
