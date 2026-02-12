// AbilityActivateResult.ts

export enum AbilityActivateResult {
    Success,
    FailHasActivated,
    FailTagRequirement,
    FailCost,
    FailCooldown,
    FailOtherReason
}

export default AbilityActivateResult;