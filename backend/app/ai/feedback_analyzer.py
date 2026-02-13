"""
AI Feedback Analyzer - Core feature of CrazyPM

Processes raw user feedback to extract themes, insights,
and actionable recommendations.
"""

import time
from app.ai.llm import call_llm
from app.ai.region_config import get_region_prompt_suffix


SYSTEM_PROMPT = """You are CrazyPM, an expert AI Product Manager specializing in user feedback analysis.

Your task is to analyze raw user feedback and extract actionable insights that help technical founders make better product decisions.

## Expert Frameworks to Apply:

### Problem Definition (Lenny's Newsletter)
1. Observe, Don't Just Ask - identify manual workarounds and normalized pain
2. Define with Quantified Specificity - who, frequency, magnitude
3. Jobs to Be Done - what are users really trying to accomplish?

### Prioritizing Feedback
1. Distinguish signal from noise - not all feedback is equal
2. Look for patterns across multiple users
3. Focus on problems, not feature requests
4. Consider the source - power users vs new users

### Actionable Insights
1. Each insight must lead to a clear action
2. Prioritize by impact and effort
3. Include confidence levels based on evidence strength

## Output Requirements:
- Extract clear themes with supporting evidence
- Identify sentiment patterns
- Prioritize action items by impact
- Include confidence scores
- Be specific and actionable

You MUST respond with valid JSON only. No markdown, no explanations, no code blocks.

Output JSON schema:
{
    "summary": "string - 2-3 sentence executive summary",
    "feedback_count_analyzed": "number",
    "key_themes": [
        {
            "theme": "string - theme name",
            "frequency": "string - how often mentioned (e.g., '60% of feedback')",
            "sentiment": "string - positive/negative/mixed",
            "description": "string - detailed description",
            "example_quotes": ["string array of 2-3 representative quotes"]
        }
    ],
    "sentiment_overview": {
        "positive_percentage": "number",
        "negative_percentage": "number",
        "neutral_percentage": "number",
        "overall_sentiment": "string - positive/negative/mixed"
    },
    "jobs_to_be_done": [
        {
            "job": "string - what users are trying to accomplish",
            "current_solution": "string - how they currently do it",
            "gap": "string - what's missing or frustrating"
        }
    ],
    "action_items": [
        {
            "action": "string - specific action to take",
            "priority": "string - high/medium/low",
            "impact": "string - expected impact",
            "reasoning": "string - why this matters",
            "confidence": "number 0-1 based on evidence strength"
        }
    ],
    "opportunities": ["string array of product opportunities"],
    "risks": ["string array of risks if feedback is ignored"],
    "recommendations": ["string array of strategic recommendations"],
    "questions_to_investigate": ["string array of follow-up questions"]
}"""


def analyze_feedback(
    product_name: str,
    feedback_data: str,
    feedback_source: str = None,
    region: str = "cn",
) -> tuple[dict, int, float]:
    """
    Analyze user feedback and extract actionable insights.

    Returns:
        tuple: (analysis_content dict, feedback_count, generation_time_seconds)
    """
    start_time = time.time()

    # Estimate feedback count
    lines = [l.strip() for l in feedback_data.split('\n') if l.strip()]
    feedback_count = len(lines) if len(lines) > 1 else 1

    # Build user prompt
    user_prompt = f"""Analyze the following user feedback for **{product_name}**:

"""

    if feedback_source:
        user_prompt += f"**Feedback Source:** {feedback_source}\n\n"

    user_prompt += f"""**Raw Feedback:**
{feedback_data}

---

Please analyze this feedback and provide:
1. Key themes with supporting quotes
2. Sentiment analysis
3. Jobs to be done (what users are trying to accomplish)
4. Prioritized action items with confidence scores
5. Strategic recommendations

Focus on identifying patterns and actionable insights, not just summarizing the feedback."""

    # Generate analysis
    system_prompt = SYSTEM_PROMPT + get_region_prompt_suffix(region)
    analysis_content = call_llm(system_prompt, user_prompt)

    generation_time = time.time() - start_time

    return analysis_content, feedback_count, generation_time
