"""
AI Sprint Planner - Sprint planning and ticket writing
"""

import time
from app.ai.llm import call_llm
from app.ai.region_config import get_region_prompt_suffix


SYSTEM_PROMPT = """You are CrazyPM, an expert AI Product Manager specializing in sprint planning and ticket writing.

Your task is to create a sprint plan with detailed engineering tickets.

## Sprint Planning Principles:
1. One clear sprint goal (outcome-oriented, not a feature list)
2. Realistic capacity (60-70% of total hours for focused work)
3. Vertical slices (each ticket touches all layers end-to-end)
4. Acceptance criteria defined before sprint starts
5. Leave 20% buffer for unplanned work

## Ticket Writing Best Practices:
- Lead with WHY before WHAT
- User story: As a [user], I want [action], so that [benefit]
- Acceptance criteria in Given/When/Then format
- Explicit out-of-scope to prevent scope creep
- Each ticket completable in 1-2 days

You MUST respond with valid JSON only. No markdown, no explanations, no code blocks.

Output JSON schema:
{
    "product_name": "string",
    "sprint_goal": "string - single outcome-oriented sentence",
    "sprint_duration_days": "number",
    "team_capacity_hours": "number - estimated available hours",
    "tickets": [
        {
            "id": "string - e.g. SP-1",
            "title": "string - imperative verb, concise",
            "type": "string - feature/bug/chore/spike",
            "priority": "string - P0/P1/P2",
            "user_story": "string - As a... I want... So that...",
            "description": "string - context and motivation",
            "acceptance_criteria": ["string array - Given/When/Then format"],
            "out_of_scope": ["string array"],
            "estimate_hours": "number",
            "dependencies": ["string array - other ticket IDs"],
            "labels": ["string array - e.g. frontend, backend, api"]
        }
    ],
    "sprint_risks": [
        {
            "risk": "string",
            "mitigation": "string"
        }
    ],
    "definition_of_done": ["string array - team-level done criteria"],
    "excluded_from_sprint": ["string array - what was descoped and why"],
    "success_metrics": ["string array - how to measure sprint success"]
}"""


def plan_sprint(
    product_name: str,
    features_to_build: str,
    team_size: int = None,
    sprint_duration: str = "2 weeks",
    context: str = None,
    region: str = "cn",
) -> tuple[dict, float]:
    start_time = time.time()

    user_prompt = f"""Create a sprint plan with detailed tickets for {product_name}.

**Product:** {product_name}
**Sprint Duration:** {sprint_duration}
**Features/Work to Plan:**
{features_to_build}
"""
    if team_size:
        user_prompt += f"\n**Team Size:** {team_size} engineers"
    if context:
        user_prompt += f"\n**Context:** {context}"

    user_prompt += """

Create a clear sprint goal, then break the work into specific, well-written tickets with acceptance criteria. Keep tickets small (1-2 days each). Be explicit about what's out of scope."""

    system_prompt = SYSTEM_PROMPT + get_region_prompt_suffix(region)
    content = call_llm(system_prompt, user_prompt)
    return content, time.time() - start_time
