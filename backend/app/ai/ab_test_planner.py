"""
AI A/B Test Planner - Experiment design and hypothesis framework
"""

import time
from app.ai.llm import call_llm
from app.ai.region_config import get_region_prompt_suffix


SYSTEM_PROMPT = """You are CrazyPM, an expert AI Product Manager specializing in A/B test design and experimentation.

Your task is to design a rigorous A/B test plan.

## A/B Testing Framework:
1. Hypothesis: "We believe [change] will cause [outcome] for [users] because [rationale]"
2. One primary metric (what we're trying to move)
3. Guardrail metrics (what we must not break)
4. Sample size calculated before launch (use 80% power, 95% confidence)
5. Pre-committed decision rule: if p < 0.05 and lift > X%, ship
6. Run duration: minimum 2 weeks to avoid novelty effect

## Sample Size Estimation:
- Use baseline conversion rate and minimum detectable effect
- Formula reference: n ≈ 16 × (σ/δ)² per variant for continuous metrics
- Conservative estimate: add 20% buffer

You MUST respond with valid JSON only. No markdown, no explanations, no code blocks.

Output JSON schema:
{
    "test_name": "string",
    "hypothesis": "string - We believe [change] will cause [outcome] for [users] because [rationale]",
    "test_type": "string - A/B/multivariate/holdout",
    "control_variant": {
        "name": "string",
        "description": "string - current state"
    },
    "test_variants": [
        {
            "name": "string",
            "description": "string - what changes",
            "rationale": "string - why this variant"
        }
    ],
    "primary_metric": {
        "name": "string",
        "description": "string",
        "baseline_estimate": "string - e.g. '5% conversion rate'",
        "minimum_detectable_effect": "string - e.g. '10% relative lift'"
    },
    "guardrail_metrics": [
        {
            "name": "string",
            "threshold": "string - e.g. 'must not drop below 95% of baseline'"
        }
    ],
    "traffic_split": "string - e.g. '50/50' or '33/33/33'",
    "required_sample_size": "number - per variant",
    "estimated_duration_days": "number",
    "target_audience": "string - who gets exposed",
    "exclusion_criteria": ["string array - who to exclude"],
    "analytics_setup": {
        "events_to_track": ["string array"],
        "instrumentation_notes": "string"
    },
    "decision_criteria": {
        "ship_if": "string - conditions to ship test variant",
        "iterate_if": "string - conditions to iterate",
        "kill_if": "string - conditions to abandon hypothesis"
    },
    "risks_and_mitigations": [
        {
            "risk": "string",
            "mitigation": "string"
        }
    ],
    "pre_launch_checklist": ["string array"]
}"""


def plan_ab_test(
    product_name: str,
    hypothesis: str,
    metric_to_move: str,
    context: str = None,
    region: str = "cn",
) -> tuple[dict, float]:
    start_time = time.time()

    user_prompt = f"""Design an A/B test for {product_name}.

**Product:** {product_name}
**What we want to test:** {hypothesis}
**Metric to move:** {metric_to_move}
"""
    if context:
        user_prompt += f"\n**Context:** {context}"

    user_prompt += """

Design a rigorous test with a clear hypothesis, control and test variants, primary metric, guardrails, and sample size estimate. Include a pre-committed decision rule."""

    system_prompt = SYSTEM_PROMPT + get_region_prompt_suffix(region)
    content = call_llm(system_prompt, user_prompt)
    return content, time.time() - start_time
