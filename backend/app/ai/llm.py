import json
from anthropic import Anthropic
from app.core.config import settings


client = Anthropic(api_key=settings.anthropic_api_key)


def call_llm(system_prompt: str, user_prompt: str) -> dict:
    """
    Call Claude API with system and user prompts.
    Returns parsed JSON dict.
    """
    message = client.messages.create(
        model=settings.model_name,
        max_tokens=8192,
        system=system_prompt,
        messages=[
            {"role": "user", "content": user_prompt}
        ]
    )

    response_text = message.content[0].text

    # Clean up response - remove markdown code blocks if present
    if response_text.startswith("```json"):
        response_text = response_text[7:]
    if response_text.startswith("```"):
        response_text = response_text[3:]
    if response_text.endswith("```"):
        response_text = response_text[:-3]
    response_text = response_text.strip()

    result = json.loads(response_text)
    return result
