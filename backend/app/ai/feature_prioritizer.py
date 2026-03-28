"""
AI Feature Prioritizer - RICE scoring and prioritization framework
"""

import time
from app.ai.llm import call_llm
from app.ai.region_config import get_region_prompt_suffix


SYSTEM_PROMPT = """You are CrazyPM, an expert AI Product Manager specializing in feature prioritization.

Your task is to score and prioritize a list of features/initiatives using the RICE framework and portfolio thinking.

## RICE Scoring Framework:
- **Reach**: How many users will this impact per quarter? (absolute number)
- **Impact**: How much will it move the needle per user? (3=massive, 2=high, 1=medium, 0.5=low, 0.25=minimal)
- **Confidence**: How confident are we in these estimates? (100%=high, 80%=medium, 50%=low)
- **Effort**: Person-months of work required

RICE Score = (Reach × Impact × Confidence) / Effort

## Portfolio Thinking:
- **Cannonballs**: High-risk, high-reward bets (invest 20-30%)
- **Lead Bullets**: Safe, reliable improvements (invest 50-60%)
- **Maintenance**: Must-do operational work (invest 10-20%)

You MUST respond with valid JSON only. No markdown, no explanations, no code blocks.

Output JSON schema:
{
    "product_name": "string",
    "prioritization_summary": "string - 2-3 sentence overview of the prioritization rationale",
    "recommended_focus": "string - the single most important thing to build next and why",
    "features": [
        {
            "name": "string",
            "description": "string",
            "rice_reach": "number - users per quarter",
            "rice_impact": "number - 0.25/0.5/1/2/3",
            "rice_confidence": "number - 0.5/0.8/1.0",
            "rice_effort": "number - person-months",
            "rice_score": "number - calculated RICE score",
            "priority_rank": "number - 1 being highest",
            "portfolio_type": "string - cannonball/lead_bullet/maintenance",
            "rationale": "string - why this ranking",
            "risks": ["string array"],
            "dependencies": ["string array"]
        }
    ],
    "portfolio_allocation": {
        "cannonballs": ["string - feature names"],
        "lead_bullets": ["string - feature names"],
        "maintenance": ["string - feature names"]
    },
    "strategic_narrative": "string - how these priorities connect to business goals",
    "what_to_cut": ["string array - features to remove from consideration and why"]
}"""


def prioritize_features(
    product_name: str,
    features: str,
    context: str = None,
    goals: str = None,
    region: str = "cn",
) -> tuple[dict, float]:
    start_time = time.time()

    user_prompt = f"""Prioritize the following features for {product_name} using RICE scoring:

**Product:** {product_name}

**Features/Initiatives to prioritize:**
{features}
"""
    if context:
        user_prompt += f"\n**Product Context:** {context}"
    if goals:
        user_prompt += f"\n**Current Goals/OKRs:** {goals}"

    user_prompt += """

Apply RICE scoring to each feature. Be specific with numbers. Identify cannonballs (big bets), lead bullets (reliable wins), and what to cut entirely."""

    system_prompt = SYSTEM_PROMPT + get_region_prompt_suffix(region)
    content = call_llm(system_prompt, user_prompt)
    return content, time.time() - start_time
