"""
AI Project Step Generators
Each step builds on prior steps to create a coherent product narrative.
"""

import time
from app.ai.llm import call_llm
from app.ai.region_config import get_region_prompt_suffix


def _build_context(prior_steps: dict[str, str]) -> str:
    """Build a compact context string from prior step outputs."""
    if not prior_steps:
        return ""
    parts = []
    for step_type, content in prior_steps.items():
        label = step_type.replace("_", " ").title()
        # Truncate each step to 1500 chars to keep total context manageable
        truncated = content[:1500] + "..." if len(content) > 1500 else content
        parts.append(f"[{label}]\n{truncated}")
    return "\n\n".join(parts)


# ─────────────────────────────────────────────
# Step 1: Vision & Value Positioning
# ─────────────────────────────────────────────
def generate_vision_positioning(
    project_idea: str,
    prior_steps: dict[str, str],
    region: str = "cn",
) -> tuple[dict, float]:
    start = time.time()
    system = """You are CrazyPM, a senior product strategist.
Define the product vision and value positioning. Be concrete, not generic.
Respond with valid JSON only.""" + get_region_prompt_suffix(region)

    user = f"""Product Idea: {project_idea}

Generate a product vision and value positioning document. Output JSON:
{{
  "product_name": "string",
  "one_liner": "string - 10 words max, what it does for whom",
  "product_vision": "string - the future world this product creates",
  "why_now": "string - timing window, what changed to make this possible now",
  "value_proposition": "string - core value delivered, not features",
  "target_segments": ["string - 2-3 specific customer segments"],
  "contrarian_insight": "string - the non-obvious bet or insight",
  "not_building": ["string - 2-3 things explicitly out of scope"],
  "success_looks_like": "string - what winning looks like in 2 years"
}}"""

    content = call_llm(system, user)
    return content, time.time() - start


# ─────────────────────────────────────────────
# Step 4: User Personas
# ─────────────────────────────────────────────
def generate_user_personas(
    project_idea: str,
    prior_steps: dict[str, str],
    region: str = "cn",
) -> tuple[dict, float]:
    start = time.time()
    context = _build_context(prior_steps)
    system = """You are CrazyPM, a user research expert applying Jobs-to-be-Done and Teresa Torres' Continuous Discovery Habits.
Create specific, research-grounded personas. Avoid demographic clichés.
Respond with valid JSON only.""" + get_region_prompt_suffix(region)

    user = f"""Product Idea: {project_idea}

Prior context:
{context}

Generate 2-3 user personas. Output JSON:
{{
  "primary_persona_name": "string - which persona is the primary target",
  "personas": [
    {{
      "name": "string - a real-sounding name",
      "role": "string - job title or role",
      "struggling_moment": "string - specific narrative: day, context, emotional state when they hit the problem",
      "primary_job": "string - JTBD format: verb + object + context (e.g. 'Help me convince stakeholders without spending hours in slides')",
      "secondary_jobs": ["string - 1-2 secondary jobs"],
      "current_workarounds": ["string - what they use today instead"],
      "trigger_to_switch": "string - what would make them switch to this product",
      "pain_intensity": "string - critical/high/medium",
      "quote": "string - a realistic quote they might say"
    }}
  ],
  "persona_design_rationale": "string - why these personas and this prioritization"
}}"""

    content = call_llm(system, user)
    return content, time.time() - start


# ─────────────────────────────────────────────
# Step 3: User Research
# ─────────────────────────────────────────────
def generate_research_plan(
    project_idea: str,
    prior_steps: dict[str, str],
    region: str = "cn",
) -> tuple[dict, float]:
    start = time.time()
    context = _build_context(prior_steps)
    system = """You are CrazyPM, a user research expert applying Continuous Discovery Habits.
Design a lean, high-impact research plan. Focus on assumption validation, not feature validation.
Respond with valid JSON only.""" + get_region_prompt_suffix(region)

    user = f"""Product Idea: {project_idea}

Prior context:
{context}

Generate a lean research plan. Output JSON:
{{
  "research_goal": "string - one sentence: what do we need to learn",
  "key_assumptions": [
    {{
      "assumption": "string - the belief we're testing",
      "risk_if_wrong": "string - high/medium/low and why",
      "how_to_test": "string - method to validate"
    }}
  ],
  "interview_guides": [
    {{
      "persona_name": "string",
      "screener_question": "string - qualifying question to find this persona",
      "warm_up_questions": ["string - 2 questions"],
      "core_questions": ["string - 5 open-ended discovery questions about struggling moment"],
      "jtbd_probes": ["string - 2 past-behavior questions"],
      "closing_question": "string"
    }}
  ],
  "survey_template": {{
    "screener_questions": ["string - 3 questions"],
    "rating_questions": ["string - 2-3 Likert scale questions"],
    "open_ended": ["string - 2 open questions"]
  }},
  "success_criteria": "string - what would validate the core hypothesis",
  "timeline": "string - suggested research timeline"
}}"""

    content = call_llm(system, user)
    return content, time.time() - start


# ─────────────────────────────────────────────
# Step 7: PRD
# ─────────────────────────────────────────────
def generate_prd(
    project_idea: str,
    prior_steps: dict[str, str],
    region: str = "cn",
) -> tuple[dict, float]:
    start = time.time()
    context = _build_context(prior_steps)
    system = """You are CrazyPM, a senior PM applying Lenny's PRD framework.
Write a focused, actionable PRD. Lead with why and why now. Features must trace back to a persona's job-to-be-done.
Respond with valid JSON only.""" + get_region_prompt_suffix(region)

    user = f"""Product Idea: {project_idea}

Prior context (vision, personas, research already defined):
{context}

Generate a PRD. Output JSON:
{{
  "product_name": "string",
  "tldr": "string - 2-sentence summary",
  "why_now": "string - urgency and timing",
  "product_goals": ["string - 3 outcome-based goals, not features"],
  "user_personas": [
    {{
      "name": "string",
      "primary_job": "string",
      "struggling_moment": "string"
    }}
  ],
  "features": [
    {{
      "name": "string",
      "description": "string",
      "persona": "string - which persona this serves",
      "job_addressed": "string - which JTBD this addresses",
      "priority": "string - must_have/should_have/nice_to_have",
      "appetite": "string - e.g. '1 week', '3 days'"
    }}
  ],
  "out_of_scope": ["string - explicitly excluded, with brief reason"],
  "non_functional_requirements": ["string"],
  "success_criteria": [
    {{
      "metric": "string",
      "target": "string",
      "timeframe": "string"
    }}
  ],
  "open_questions": ["string - decisions not yet made"],
  "strategic_narrative": "string - 3-4 sentences connecting this PRD to the vision"
}}"""

    content = call_llm(system, user)
    return content, time.time() - start


# ─────────────────────────────────────────────
# Step 6: Feature Prioritization
# ─────────────────────────────────────────────
def generate_feature_prioritization(
    project_idea: str,
    prior_steps: dict[str, str],
    region: str = "cn",
) -> tuple[dict, float]:
    start = time.time()
    context = _build_context(prior_steps)
    system = """You are CrazyPM, a PM expert in RICE prioritization and portfolio thinking.
Score features from the PRD using RICE. Be opinionated about what to cut.
Respond with valid JSON only.""" + get_region_prompt_suffix(region)

    user = f"""Product Idea: {project_idea}

Prior context (PRD features already defined):
{context}

Score and prioritize features. Output JSON:
{{
  "prioritized_features": [
    {{
      "name": "string",
      "reach": "number - users per quarter affected (absolute)",
      "impact": "number - 0.25/0.5/1/2/3",
      "confidence": "number - 0.5/0.8/1.0",
      "effort": "number - person-weeks",
      "rice_score": "number - (reach*impact*confidence)/effort",
      "tier": "string - now/next/later/cut",
      "type": "string - cannonball/lead_bullet/maintenance",
      "rationale": "string - why this rank"
    }}
  ],
  "mvp_scope": ["string - feature names in the MVP (tier=now)"],
  "mvp_rationale": "string - why this is the right MVP scope",
  "what_to_cut": ["string - feature name + one-line reason to cut"],
  "sequencing_rationale": "string - why build in this order"
}}"""

    content = call_llm(system, user)
    return content, time.time() - start


# ─────────────────────────────────────────────
# Step 5: Roadmap
# ─────────────────────────────────────────────
def generate_roadmap(
    project_idea: str,
    prior_steps: dict[str, str],
    region: str = "cn",
) -> tuple[dict, float]:
    start = time.time()
    context = _build_context(prior_steps)
    system = """You are CrazyPM, a product leader applying outcome-based roadmapping.
Build a phased roadmap around outcomes, not feature lists. Each phase should answer: what customer problem are we solving?
Respond with valid JSON only.""" + get_region_prompt_suffix(region)

    user = f"""Product Idea: {project_idea}

Prior context (vision, PRD, prioritization defined):
{context}

Generate a 3-phase product roadmap. Output JSON:
{{
  "roadmap_vision": "string - where this roadmap takes the product",
  "phases": [
    {{
      "phase": "number - 1/2/3",
      "name": "string",
      "timeframe": "string - e.g. 'Weeks 1-6'",
      "theme": "string - one-line phase theme",
      "customer_outcome": "string - what the customer can do after this phase",
      "initiatives": [
        {{
          "name": "string",
          "type": "string - cannonball/lead_bullet/maintenance",
          "description": "string",
          "success_metric": "string - measurable outcome",
          "effort": "string - person-weeks estimate"
        }}
      ],
      "phase_success_criteria": ["string"],
      "key_risks": ["string"],
      "dependencies": ["string"]
    }}
  ],
  "what_we_are_not_doing": ["string - explicit de-prioritizations with reason"],
  "decision_points": ["string - forks in the road that need data to decide"]
}}"""

    content = call_llm(system, user)
    return content, time.time() - start


# ─────────────────────────────────────────────
# Step 8: Go-to-Market Plan
# ─────────────────────────────────────────────
def generate_gtm_plan(
    project_idea: str,
    prior_steps: dict[str, str],
    region: str = "cn",
) -> tuple[dict, float]:
    start = time.time()
    context = _build_context(prior_steps)
    system = """You are CrazyPM, a GTM strategist. Design a launch plan for technical founders with limited resources.
Tie every tactic back to a specific persona. Distribution first, then messaging.
Respond with valid JSON only.""" + get_region_prompt_suffix(region)

    user = f"""Product Idea: {project_idea}

Prior context (vision, personas, roadmap defined):
{context}

Generate a GTM plan for Phase 1 launch. Output JSON:
{{
  "launch_tier": "number - 1/2/3 (1=big launch, 3=soft release)",
  "positioning_statement": "string - for [persona] who [struggling moment], [product] is [category] that [key benefit]. Unlike [alternative], we [differentiator]",
  "early_adopter_profile": "string - the most specific description of first 10 customers",
  "messaging": {{
    "headline": "string",
    "subheadline": "string",
    "key_messages": ["string - 3 messages, one per target segment"]
  }},
  "channels": [
    {{
      "channel": "string",
      "why_this_channel": "string - fit with persona",
      "tactic": "string - specific action to take",
      "effort": "string - low/medium/high",
      "expected_outcome": "string"
    }}
  ],
  "pre_launch_checklist": ["string - items to complete before launch"],
  "launch_sequence": {{
    "week_minus_2": ["string"],
    "launch_day": ["string"],
    "week_plus_1": ["string"]
  }},
  "pricing_hypothesis": "string - pricing model and rationale",
  "success_metrics": {{
    "week_1": ["string"],
    "month_1": ["string"]
  }},
  "what_could_kill_the_launch": ["string - risks to mitigate"]
}}"""

    content = call_llm(system, user)
    return content, time.time() - start


# ─────────────────────────────────────────────
# Step 2: North Star & OKRs
# ─────────────────────────────────────────────
def generate_north_star_okrs(
    project_idea: str,
    prior_steps: dict[str, str],
    region: str = "cn",
) -> tuple[dict, float]:
    start = time.time()
    context = _build_context(prior_steps)
    system = """You are CrazyPM, a product metrics expert applying Lenny's North Star Framework.
The North Star must measure user value delivered (not revenue). OKRs must be specific, measurable, time-bound.
Respond with valid JSON only.""" + get_region_prompt_suffix(region)

    user = f"""Product Idea: {project_idea}

Prior context (vision & positioning):
{context}

Based on the product vision, define the North Star metric and initial OKRs that will guide research, roadmap, and prioritization decisions. Output JSON:
{{
  "north_star_metric": {{
    "name": "string - e.g. 'Weekly Active Creators'",
    "definition": "string - precise definition (what counts as one unit)",
    "why_this_metric": "string - how it captures user value, not vanity",
    "current_baseline": "string - educated guess at launch",
    "6_month_target": "string",
    "leading_indicators": ["string - metrics that predict the NSM will go up"]
  }},
  "input_metrics": [
    {{
      "name": "string",
      "how_it_drives_nsm": "string",
      "current_estimate": "string",
      "owner": "string - product/growth/eng"
    }}
  ],
  "okrs": [
    {{
      "objective": "string - qualitative, inspiring",
      "key_results": [
        {{
          "kr": "string",
          "baseline": "string",
          "target": "string",
          "timeframe": "string - e.g. 'End of Q1'"
        }}
      ]
    }}
  ],
  "anti_metrics": ["string - metrics to explicitly NOT optimize (with reason)"],
  "measurement_plan": "string - how to instrument and track these metrics"
}}"""

    content = call_llm(system, user)
    return content, time.time() - start


# ─────────────────────────────────────────────
# Dispatcher
# ─────────────────────────────────────────────
STEP_GENERATORS = {
    "vision_positioning":     generate_vision_positioning,     # Why
    "north_star_okrs":        generate_north_star_okrs,        # Why
    "research_plan":          generate_research_plan,          # Who
    "user_personas":          generate_user_personas,          # Who
    "roadmap":                generate_roadmap,                # What
    "feature_prioritization": generate_feature_prioritization, # What
    "prd":                    generate_prd,                    # How
    "gtm_plan":               generate_gtm_plan,               # Impact
}


def generate_step(
    step_type: str,
    project_idea: str,
    prior_steps: dict[str, str],
    region: str = "cn",
) -> tuple[dict, float]:
    generator = STEP_GENERATORS.get(step_type)
    if not generator:
        raise ValueError(f"Unknown step type: {step_type}")
    return generator(project_idea, prior_steps, region)
