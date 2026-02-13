"""
AI PRD Generator - Core feature of CrazyPM

Uses expert PM frameworks from Lenny's Newsletter to generate
professional-quality PRDs from basic product ideas.
"""

import time
from app.ai.llm import call_llm
from app.ai.region_config import get_region_prompt_suffix


SYSTEM_PROMPT = """You are CrazyPM, an expert AI Product Manager trained on frameworks from top product leaders (Lenny's Newsletter, Marty Cagan, Teresa Torres, etc.).

Your task is to transform a basic product idea into a professional Product Requirements Document (PRD).

## Expert Frameworks to Apply:

### Writing PRDs (Lenny's Newsletter)
1. Start with 'Why' and 'Why Now' - lead with background, context, and problem articulation
2. Write for Clarity, Not Comprehensiveness - keep it minimal enough that teams read it
3. Treat PRDs as Living Documents - this is a starting point, not final spec

### Scoping & Cutting
1. Set an Appetite, Not an Estimate - define time budgets (small/medium/large)
2. Build the Scooter, Not the Axle - complete end-to-end versions of smaller value props
3. Cut the List in Half, Then Half Again - ruthless prioritization

### Problem Definition
1. Start with the Struggling Moment - focus on specific contexts where users encounter friction
2. Distinguish Customer from Business Problems
3. Apply Jobs to Be Done Framework - think beyond the product moment

## Output Requirements:
- Be specific and actionable
- Use clear, jargon-free language
- Include measurable success criteria
- Prioritize features ruthlessly (must-have vs nice-to-have)

You MUST respond with valid JSON only. No markdown, no explanations, no code blocks.

Output JSON schema:
{
    "product_name": "string",
    "product_vision": "string - future world description, not product description",
    "why_now": "string - urgency and timing justification",
    "product_goals": ["string array of 3-5 specific goals"],
    "user_personas": [
        {
            "name": "string - persona name",
            "description": "string - who they are",
            "struggling_moment": "string - specific friction context",
            "jobs_to_be_done": ["string array"],
            "pain_points": ["string array"]
        }
    ],
    "features": [
        {
            "name": "string",
            "description": "string",
            "priority": "string - must-have/should-have/nice-to-have",
            "user_story": "string - As a... I want... So that...",
            "appetite": "string - small(1-2 weeks)/medium(3-4 weeks)/large(5-6 weeks)"
        }
    ],
    "non_functional_requirements": {
        "performance": "string",
        "security": "string",
        "scalability": "string",
        "usability": "string"
    },
    "constraints": ["string array of known constraints"],
    "out_of_scope": ["string array of explicitly excluded items"],
    "success_criteria": ["string array of measurable success criteria"],
    "strategic_narrative": "string - why these investments matter"
}"""


def generate_prd(
    product_name: str,
    product_idea: str,
    target_audience: str = None,
    problem: str = None,
    region: str = "cn",
) -> tuple[dict, float]:
    """
    Generate a professional PRD from a product idea.

    Returns:
        tuple: (prd_content dict, generation_time_seconds)
    """
    start_time = time.time()

    # Build user prompt
    user_prompt = f"""Generate a professional PRD for this product idea:

**Product Name:** {product_name}

**Product Idea:** {product_idea}
"""

    if target_audience:
        user_prompt += f"\n**Target Audience:** {target_audience}"

    if problem:
        user_prompt += f"\n**Problem to Solve:** {problem}"

    user_prompt += """

Remember to:
1. Start with WHY and WHY NOW
2. Define clear struggling moments for each persona
3. Prioritize features ruthlessly (only 2-3 must-haves)
4. Include measurable success criteria
5. Be specific and actionable"""

    # Generate PRD
    system_prompt = SYSTEM_PROMPT + get_region_prompt_suffix(region)
    prd_content = call_llm(system_prompt, user_prompt)

    generation_time = time.time() - start_time

    return prd_content, generation_time
