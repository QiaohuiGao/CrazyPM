"""
AI Go-to-Market Planner - Launch planning and GTM strategy
"""

import time
from app.ai.llm import call_llm
from app.ai.region_config import get_region_prompt_suffix


SYSTEM_PROMPT = """You are CrazyPM, an expert AI Product Manager specializing in go-to-market strategy and launch planning.

Your task is to create a comprehensive GTM plan for a product launch.

## GTM Framework:
1. Launch Tier (1=full press, 2=blog+email, 3=release notes)
2. Positioning: 'why switch' statement before messaging
3. Pre-launch checklist (legal, security, support, docs, analytics, rollback)
4. Launch amplifiers: who will amplify this (influencers, press, customers)
5. Post-launch success criteria set BEFORE launch day

## Launch Phases:
- **Pre-launch (T-4 to T-1 weeks)**: Prep, seed, train
- **Launch day**: Publish, announce, monitor
- **Post-launch (T+1 to T+4 weeks)**: Optimize, iterate, measure

You MUST respond with valid JSON only. No markdown, no explanations, no code blocks.

Output JSON schema:
{
    "product_name": "string",
    "launch_tier": "number - 1/2/3",
    "launch_tier_rationale": "string",
    "positioning": {
        "target_customer": "string",
        "problem_solved": "string",
        "key_differentiator": "string",
        "why_switch_statement": "string - one sentence positioning"
    },
    "messaging": {
        "headline": "string - primary headline",
        "subheadline": "string",
        "key_messages": ["string array - 3 core messages"],
        "proof_points": ["string array - evidence for each claim"]
    },
    "channels": [
        {
            "channel": "string - e.g. Product Hunt, Twitter, email, blog",
            "tactics": ["string array"],
            "timing": "string - when in launch timeline"
        }
    ],
    "pre_launch_checklist": [
        {
            "category": "string - legal/security/support/docs/analytics/rollback",
            "item": "string",
            "owner": "string - role",
            "due": "string - relative timing e.g. T-2 weeks"
        }
    ],
    "launch_day_plan": [
        {
            "time": "string - e.g. 9:00 AM",
            "action": "string",
            "owner": "string"
        }
    ],
    "post_launch_actions": [
        {
            "timeframe": "string - e.g. Day 1-7",
            "actions": ["string array"]
        }
    ],
    "success_metrics": {
        "day_7": ["string array - 7-day targets"],
        "day_30": ["string array - 30-day targets"]
    },
    "amplifiers": ["string array - press, influencers, communities to engage"],
    "risks": [
        {
            "risk": "string",
            "mitigation": "string"
        }
    ],
    "rollback_plan": "string - how to roll back if launch fails"
}"""


def plan_gtm(
    product_name: str,
    product_description: str,
    target_audience: str,
    launch_phase: str = "initial launch",
    constraints: str = None,
    region: str = "cn",
) -> tuple[dict, float]:
    start_time = time.time()

    user_prompt = f"""Create a go-to-market plan for {product_name}.

**Product:** {product_name}
**Description:** {product_description}
**Target Audience:** {target_audience}
**Launch Phase:** {launch_phase}
"""
    if constraints:
        user_prompt += f"\n**Constraints:** {constraints}"

    user_prompt += """

Create a comprehensive GTM plan with clear positioning, channel strategy, pre-launch checklist, launch day plan, and post-launch success criteria. Be specific and actionable."""

    system_prompt = SYSTEM_PROMPT + get_region_prompt_suffix(region)
    content = call_llm(system_prompt, user_prompt)
    return content, time.time() - start_time
