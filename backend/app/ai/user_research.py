"""
AI User Research Generator - V2 Feature of CrazyPM

Generates user research templates including:
- Interview guides
- Survey templates
- Jobs-to-be-Done (JTBD) frameworks

Uses expert PM frameworks from Lenny's Newsletter.
"""

import time
from app.ai.llm import call_llm
from app.ai.region_config import get_region_prompt_suffix


SYSTEM_PROMPT = """You are CrazyPM, an expert AI Product Manager specializing in user research and discovery.

Your task is to generate comprehensive user research templates based on a product idea.

## Expert Frameworks to Apply:

### Problem Definition (Lenny's Newsletter)
1. Start with the Struggling Moment - focus on specific contexts where users encounter friction
2. Observe, Don't Just Ask - design questions that reveal behavior, not just opinions
3. Define with Quantified Specificity - who experiences this, frequency, magnitude

### Jobs-to-be-Done Framework
1. Focus on progress users are trying to make, not features
2. Understand the situation that triggers demand
3. Consider functional, emotional, and social dimensions

### User Interview Best Practices
1. Ask about past behavior, not hypothetical futures
2. Use open-ended questions that avoid leading
3. Dig into specifics: "Tell me about the last time..."
4. Listen for workarounds and manual solutions

## Output Requirements:
- Questions should be open-ended and non-leading
- Include follow-up prompts for deeper exploration
- Cover functional, emotional, and social dimensions
- Provide clear instructions for researchers

You MUST respond with valid JSON only. No markdown, no explanations, no code blocks.

Output JSON schema:
{
    "product_name": "string",
    "research_objective": "string - what we're trying to learn",
    "target_participants": {
        "description": "string - who to recruit",
        "screening_criteria": ["string array of criteria"],
        "sample_size_recommendation": "string"
    },
    "interview_guide": {
        "introduction_script": "string - how to open the interview",
        "warm_up_questions": [
            {
                "question": "string",
                "purpose": "string",
                "follow_ups": ["string array"]
            }
        ],
        "core_questions": [
            {
                "question": "string",
                "purpose": "string",
                "dimension": "string - functional/emotional/social",
                "follow_ups": ["string array"]
            }
        ],
        "jtbd_questions": [
            {
                "question": "string",
                "purpose": "string",
                "follow_ups": ["string array"]
            }
        ],
        "closing_questions": [
            {
                "question": "string",
                "purpose": "string"
            }
        ],
        "interview_tips": ["string array of best practices"]
    },
    "survey_template": {
        "title": "string",
        "introduction": "string - survey intro text",
        "screening_questions": [
            {
                "question": "string",
                "type": "string - multiple_choice/scale/open_ended",
                "options": ["string array if applicable"],
                "required": true
            }
        ],
        "main_questions": [
            {
                "question": "string",
                "type": "string - multiple_choice/scale/open_ended/ranking",
                "options": ["string array if applicable"],
                "purpose": "string"
            }
        ],
        "demographic_questions": [
            {
                "question": "string",
                "type": "string",
                "options": ["string array if applicable"]
            }
        ]
    },
    "jtbd_framework": {
        "main_job": "string - When [situation], I want to [motivation], so I can [outcome]",
        "related_jobs": ["string array of related jobs"],
        "struggling_moments": [
            {
                "situation": "string",
                "trigger": "string",
                "current_solution": "string",
                "frustration": "string"
            }
        ],
        "hiring_criteria": {
            "functional": ["string array - what job needs to be done"],
            "emotional": ["string array - how user wants to feel"],
            "social": ["string array - how user wants to be perceived"]
        },
        "competing_solutions": [
            {
                "solution": "string",
                "strengths": "string",
                "weaknesses": "string"
            }
        ]
    },
    "analysis_framework": {
        "key_themes_to_watch": ["string array"],
        "success_indicators": ["string array"],
        "red_flags": ["string array"]
    }
}"""


def generate_user_research(
    product_name: str,
    product_idea: str,
    target_audience: str = None,
    research_focus: str = None,
    region: str = "cn",
) -> tuple[dict, float]:
    """
    Generate user research templates for a product idea.

    Args:
        product_name: Name of the product
        product_idea: Description of the product
        target_audience: Who the product is for
        research_focus: Specific areas to focus research on

    Returns:
        tuple: (research_content dict, generation_time_seconds)
    """
    start_time = time.time()

    # Build user prompt
    user_prompt = f"""Generate comprehensive user research templates for this product:

**Product Name:** {product_name}

**Product Idea:** {product_idea}
"""

    if target_audience:
        user_prompt += f"\n**Target Audience:** {target_audience}"

    if research_focus:
        user_prompt += f"\n**Research Focus:** {research_focus}"

    user_prompt += """

Remember to:
1. Focus on understanding the STRUGGLING MOMENT that creates demand
2. Ask about PAST BEHAVIOR, not hypothetical futures
3. Cover functional, emotional, and social dimensions
4. Design questions to reveal workarounds and manual solutions
5. Include clear screening criteria for finding the right participants
6. Make survey questions quantifiable for analysis"""

    # Generate research templates
    system_prompt = SYSTEM_PROMPT + get_region_prompt_suffix(region)
    research_content = call_llm(system_prompt, user_prompt)

    generation_time = time.time() - start_time

    return research_content, generation_time
