"""
Region configuration for AI output localization.

Provides language instructions and market context that are appended
to system prompts so the AI generates region-appropriate content.
"""

REGION_CONFIGS = {
    "cn": {
        "language": "Chinese (Simplified)",
        "language_instruction": "You MUST respond entirely in Simplified Chinese (zh-CN).",
        "market_context": (
            "The target market is China. Consider Chinese consumer behavior, "
            "popular platforms (WeChat, Alipay, Xiaohongshu, Douyin, Taobao), "
            "local regulations, and the Chinese tech ecosystem. "
            "Use examples and references relevant to the Chinese market."
        ),
    },
    "na": {
        "language": "English",
        "language_instruction": "You MUST respond entirely in English.",
        "market_context": (
            "The target market is North America (US & Canada). Consider Western consumer behavior, "
            "popular platforms (Google, Apple, Amazon, Meta, Slack, Stripe), "
            "local regulations (GDPR awareness, CCPA), and the North American tech ecosystem. "
            "Use examples and references relevant to the North American market."
        ),
    },
}


def get_region_prompt_suffix(region: str) -> str:
    """Return a prompt suffix with language and market instructions for the given region."""
    config = REGION_CONFIGS.get(region, REGION_CONFIGS["cn"])
    return (
        f"\n\n## Language & Market Instructions\n"
        f"- {config['language_instruction']}\n"
        f"- Market context: {config['market_context']}\n"
    )
