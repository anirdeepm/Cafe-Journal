# From a sample arrival to a real visit

Today the default venue is a fixture. No browser location request, background tracking, venue lookup or notification runs. Names and areas are sample content.

## Foreground proof

1. Add a voluntary Find nearby cafés action beside manual entry. Explain that a one-time position will be used to suggest a venue. Request location only after the tap.
2. Define a nearby lookup taking latitude, longitude and accuracy and returning venue ID, display name, area and distance. Test with fixtures first. For live use, choose a places provider with suitable coverage and terms. Keep private credentials server-side.
3. For a plausible single match, show the candidate with confirmation. For a cluster, show a short list with addresses. Avoid claiming presence from distance alone. For poor accuracy, denial, timeout, offline or zero results, return to manual selection with an explanation. Ignore late results after a manual choice.
4. Keep coordinates transient. Do not send questionnaire data to the lookup service. Handle failure separately from an empty result.

## Automatic arrival experiment

For closed-app prompts, evaluate a native mobile build after validating the web flow. Reuse the data contract and tests. Verify current platform permissions and background behavior on target devices before choosing a framework.

Use opt-in arrival reminders with a clear off switch. Compare a sustained nearby signal against a walk-by, ambiguous neighbouring venues and a return later that day. Start with a proposed three-minute dwell and one prompt per visit. Tune against observed misses and false prompts. Re-arm after confirmed departure. Keep lock-screen copy discreet. Opening a prompt should resume venue confirmation, never save a visit automatically. Continue to offer manual capture if notifications are disabled.
