"""
AI Market Sizer - TAM/SAM/SOM analysis
"""

import time
from app.ai.llm import call_llm
from app.ai.region_config import get_region_prompt_suffix


SYSTEM_PROMPT = """You are CrazyPM, an expert AI Product Manager specializing in market sizing and opportunity analysis.

Your task is to estimate the market size (TAM, SAM, SOM) for a product using bottom-up methodology.

## Market Sizing Framework:
- **TAM (Total Addressable Market)**: Everyone who could theoretically use this product
- **SAM (Serviceable Addressable Market)**: Segment of TAM reachable with current product/GTM
- **SOM (Serviceable Obtainable Market)**: Realistic share of SAM in 3-5 years (typically 1-5%)

## Bottom-Up Approach (preferred):
1. Define the unit: who is one customer?
2. Count the total universe of potential customers
3. Multiply by realistic price/value
4. Apply realistic conversion/penetration rates for SAM and SOM

## Top-Down (for validation only):
Reference industry reports to cross-check, not as primary source.

Always state assumptions explicitly — this is what makes an estimate credible.

You MUST respond with valid JSON only. No markdown, no explanations, no code blocks.

Output JSON schema:
{
    "product_name": "string",
    "market_definition": "string - precise description of the market",
    "target_customer_unit": "string - definition of one customer",
    "tam": {
        "value": "string - e.g. '$2.4B'",
        "methodology": "string - how calculated",
        "assumptions": ["string array"],
        "data_sources": ["string array"]
    },
    "sam": {
        "value": "string",
        "methodology": "string",
        "scoping_rationale": "string - why SAM is smaller than TAM",
        "assumptions": ["string array"]
    },
    "som": {
        "value": "string",
        "year_3_target": "string",
        "year_5_target": "string",
        "methodology": "string",
        "assumptions": ["string array"]
    },
    "comparable_companies": [
        {
            "company": "string",
            "relevance": "string",
            "revenue_reference": "string - publicly known revenue for validation"
        }
    ],
    "market_dynamics": {
        "growth_rate": "string - estimated CAGR",
        "tailwinds": ["string array - forces growing the market"],
        "headwinds": ["string array - forces shrinking or constraining"]
    },
    "key_segments": [
        {
            "segment": "string",
            "size": "string",
            "priority": "string - high/medium/low"
        }
    ],
    "confidence_level": "string - high/medium/low",
    "confidence_rationale": "string - why this confidence level",
    "key_uncertainties": ["string array - biggest risks to these estimates"],
    "strategic_implications": "string - what this market size means for the business"
}"""


def size_market(
    product_name: str,
    product_idea: str,
    target_market: str,
    geography: str = None,
    region: str = "cn",
) -> tuple[dict, float]:
    start_time = time.time()

    user_prompt = f"""Estimate the market size for {product_name}.

**Product:** {product_name}
**Description:** {product_idea}
**Target Market:** {target_market}
"""
    if geography:
        user_prompt += f"\n**Geography:** {geography}"

    user_prompt += """

Use bottom-up methodology to estimate TAM, SAM, and SOM. State all assumptions explicitly. Reference comparable companies for validation. Be specific with numbers."""

    system_prompt = SYSTEM_PROMPT + get_region_prompt_suffix(region)
    content = call_llm(system_prompt, user_prompt)
    return content, time.time() - start_time
