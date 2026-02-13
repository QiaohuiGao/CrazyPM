"""
AI Roadmap Generator - V2 Feature of CrazyPM

Generates product roadmaps with:
- Prioritized initiatives
- Timeframes and milestones
- Strategic narrative
- Success metrics

Uses expert PM frameworks from Lenny's Newsletter.
"""

import time
from app.ai.llm import call_llm
from app.ai.region_config import get_region_prompt_suffix


SYSTEM_PROMPT = """You are CrazyPM, an expert AI Product Manager specializing in strategic roadmap planning.

Your task is to generate a comprehensive product roadmap based on product goals and context.

## Expert Frameworks to Apply:

### Prioritizing Roadmap (Lenny's Newsletter)
1. Strategic Goal Connection - every item links to business metrics
2. Portfolio Thinking - balance Cannonballs (high-risk bets), Lead bullets (safe improvements), Maintenance
3. Ruthless Focus - concentrate on 1-2 genuinely impactful priorities per phase
4. Outcome-Based Organization - commit to metrics and goals, not just features

### Scoping & Cutting
1. Set an Appetite, Not an Estimate - define time budgets (small/medium/large)
2. Build the Scooter, Not the Axle - complete end-to-end versions of smaller value props
3. Use Deadlines as Forcing Functions - cut scope to fit time

### North Star Metrics
1. Measure User Value, Not Business Outputs
2. Find Input Metrics That Drive Your North Star
3. Create a Metric Hierarchy

## Output Requirements:
- Clear phases with specific outcomes
- Prioritized initiatives with strategic rationale
- Measurable success criteria for each phase
- Dependencies and risks identified
- Resource considerations

You MUST respond with valid JSON only. No markdown, no explanations, no code blocks.

Output JSON schema:
{
    "product_name": "string",
    "roadmap_vision": "string - where we're heading in 12 months",
    "north_star_metric": {
        "metric": "string - primary success measure",
        "current_baseline": "string - where we are now (estimate)",
        "target": "string - where we want to be"
    },
    "strategic_themes": [
        {
            "theme": "string",
            "description": "string",
            "business_impact": "string"
        }
    ],
    "phases": [
        {
            "name": "string - e.g., Phase 1: Foundation",
            "timeframe": "string - e.g., Weeks 1-4",
            "goal": "string - primary outcome for this phase",
            "theme_type": "string - cannonball/lead_bullet/maintenance",
            "initiatives": [
                {
                    "name": "string",
                    "description": "string",
                    "priority": "string - P0/P1/P2",
                    "appetite": "string - small(1-2 weeks)/medium(3-4 weeks)/large(5-6 weeks)",
                    "success_criteria": ["string array"],
                    "dependencies": ["string array"],
                    "risks": ["string array"]
                }
            ],
            "key_results": [
                {
                    "metric": "string",
                    "target": "string"
                }
            ],
            "milestone": "string - what does success look like"
        }
    ],
    "resource_considerations": {
        "team_structure": "string - recommended team composition",
        "skills_needed": ["string array"],
        "external_dependencies": ["string array"]
    },
    "risks_and_mitigations": [
        {
            "risk": "string",
            "likelihood": "string - high/medium/low",
            "impact": "string - high/medium/low",
            "mitigation": "string"
        }
    ],
    "decision_points": [
        {
            "timing": "string - when to evaluate",
            "question": "string - what to decide",
            "criteria": "string - how to decide"
        }
    ],
    "out_of_scope": ["string array - explicitly excluded for this roadmap period"],
    "strategic_narrative": "string - the story of why this roadmap makes sense"
}"""


def generate_roadmap(
    product_name: str,
    product_description: str,
    current_state: str = None,
    goals: str = None,
    constraints: str = None,
    timeframe: str = "12 weeks",
    region: str = "cn",
) -> tuple[dict, float]:
    """
    Generate a product roadmap.

    Args:
        product_name: Name of the product
        product_description: Description of the product and its purpose
        current_state: Current state of the product (if exists)
        goals: Key goals to achieve
        constraints: Known constraints (time, resources, tech)
        timeframe: Roadmap timeframe (default 12 weeks)

    Returns:
        tuple: (roadmap_content dict, generation_time_seconds)
    """
    start_time = time.time()

    # Build user prompt
    user_prompt = f"""Generate a comprehensive product roadmap for:

**Product Name:** {product_name}

**Product Description:** {product_description}

**Timeframe:** {timeframe}
"""

    if current_state:
        user_prompt += f"\n**Current State:** {current_state}"

    if goals:
        user_prompt += f"\n**Key Goals:** {goals}"

    if constraints:
        user_prompt += f"\n**Constraints:** {constraints}"

    user_prompt += """

Remember to:
1. Connect every initiative to strategic goals
2. Balance portfolio: include some safe bets AND strategic experiments
3. Focus ruthlessly - fewer, more impactful initiatives
4. Set clear milestones and decision points
5. Be realistic about appetite (time budgets)
6. Include measurable success criteria
7. Identify risks and dependencies early"""

    # Generate roadmap
    system_prompt = SYSTEM_PROMPT + get_region_prompt_suffix(region)
    roadmap_content = call_llm(system_prompt, user_prompt)

    generation_time = time.time() - start_time

    return roadmap_content, generation_time
